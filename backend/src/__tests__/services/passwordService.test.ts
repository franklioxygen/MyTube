import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateToken } from "../../services/authService";
import * as passwordService from "../../services/passwordService";
import * as storageService from "../../services/storageService";
import * as userService from "../../services/userService";
import { logger } from "../../utils/logger";

vi.mock("../../services/storageService");
vi.mock("../../utils/logger", () => ({
  logger: {
    warn: vi.fn(),
    error: vi.fn(),
  },
}));
vi.mock("../../services/authService", () => ({
  generateToken: vi.fn((payload: { role: "admin" | "visitor" }) =>
    `token-${payload.role}`
  ),
}));
vi.mock("../../services/userService", () => ({
  hasEnabledLegacySharedUser: vi.fn(),
  hasEnabledVisitorUsers: vi.fn(),
  verifyLegacySharedVisitorPassword: vi.fn(),
  verifyUserLogin: vi.fn(),
}));
vi.mock("bcryptjs", () => ({
  default: {
    compare: vi.fn(),
    hash: vi.fn(),
    genSalt: vi.fn(),
  },
}));
const BCRYPT_HASH = `$2b$10$${"a".repeat(53)}`;

const buildSettings = (overrides: Record<string, unknown> = {}) => ({
  loginEnabled: true,
  passwordLoginAllowed: true,
  visitorUserEnabled: true,
  password: BCRYPT_HASH,
  visitorPassword: "",
  websiteName: "MyTube",
  ...overrides,
});

// bcrypt accepts only `password`. A blanket `true` would also make the stored
// password look like the retired default, which logins refuse.
const acceptOnly = (password: string) =>
  vi
    .mocked(bcrypt.compare as any)
    .mockImplementation(async (input: string) => input === password);

// Later reads see what was saved, as with the real settings cache.
const persistSavesTo = (settings: Record<string, unknown>) => {
  vi.mocked(storageService.getSettings).mockImplementation(() => settings as any);
  vi.mocked(storageService.saveSettings).mockImplementation((patch: any) => {
    Object.assign(settings, patch);
  });
};

describe("passwordService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(storageService.saveSettings).mockReset();

    vi.mocked(storageService.getSettings).mockReturnValue(buildSettings() as any);
    vi.mocked(userService.hasEnabledLegacySharedUser).mockReturnValue(false);
    vi.mocked(userService.hasEnabledVisitorUsers).mockReturnValue(false);
    vi.mocked(userService.verifyLegacySharedVisitorPassword).mockResolvedValue({
      ok: false,
      notConfigured: true,
    });
    vi.mocked(userService.verifyUserLogin).mockResolvedValue({ ok: false });

    vi.mocked(bcrypt.compare as any).mockResolvedValue(false);
    vi.mocked(bcrypt.genSalt as any).mockResolvedValue("salt-10");
    vi.mocked(bcrypt.hash as any).mockResolvedValue("hashed-password");
  });

  describe("isLoginRequired", () => {
    it("returns true when loginEnabled is true", () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ loginEnabled: true }) as any
      );

      expect(passwordService.isLoginRequired()).toBe(true);
    });

    it("returns false when loginEnabled is false", () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ loginEnabled: false }) as any
      );

      expect(passwordService.isLoginRequired()).toBe(false);
    });
  });

  describe("isPasswordEnabled", () => {
    it("returns rich state fields when enabled", () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ visitorPassword: "visitor-secret" }) as any
      );
      vi.mocked(userService.hasEnabledLegacySharedUser).mockReturnValue(true);
      vi.mocked(userService.hasEnabledVisitorUsers).mockReturnValue(true);

      const result = passwordService.isPasswordEnabled();

      expect(result).toEqual({
        enabled: true,
        loginRequired: true,
        visitorUserEnabled: true,
        isVisitorPasswordSet: true,
        hasVisitorUsers: true,
        passwordLoginAllowed: true,
        websiteName: "MyTube",
      });
    });

    it("returns disabled when password login is not allowed", () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ passwordLoginAllowed: false }) as any
      );

      const result = passwordService.isPasswordEnabled();

      expect(result.enabled).toBe(false);
      expect(result.passwordLoginAllowed).toBe(false);
    });
  });

  describe("verifyPassword", () => {
    it("rejects when password login is disabled", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ passwordLoginAllowed: false }) as any
      );

      const result = await passwordService.verifyPassword("secret");

      expect(result).toEqual({
        success: false,
        message:
          "Password login is not allowed. Please use passkey authentication.",
      });
    });

    it("logs in as admin for bcrypt match", async () => {
      acceptOnly("admin-pass");

      const result = await passwordService.verifyPassword("admin-pass");

      expect(result).toEqual({
        success: true,
        role: "admin",
        token: "token-admin",
      });
      expect(generateToken).toHaveBeenCalledWith({ role: "admin" });
    });

    // GHSA-8g5g-544w-xhgv: "123" used to be accepted as a built-in default.
    it("rejects the old built-in default when admin password is missing", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.verifyPassword("123");

      expect(result).toEqual({
        success: false,
        message: "Incorrect password",
      });
      expect(generateToken).not.toHaveBeenCalled();
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("rejects non-default admin passwords when admin password is missing", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.verifyPassword("anything");

      expect(result).toEqual({
        success: false,
        message: "Incorrect password",
      });
    });

    it("refuses the old default even where it is the stored admin password", async () => {
      vi.mocked(bcrypt.compare as any).mockResolvedValue(true);

      const result = await passwordService.verifyPassword("123");

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
          errorKey: "adminPasswordRetiredDefault",
        })
      );
      expect(generateToken).not.toHaveBeenCalled();
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("logs in as visitor through the migrated legacy account when admin mismatches", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings() as any
      );
      vi.mocked(bcrypt.compare as any).mockResolvedValueOnce(false);
      vi.mocked(userService.verifyLegacySharedVisitorPassword).mockResolvedValue({
        ok: true,
        user: {
          id: "user-1",
          username: "visitor",
          role: "visitor",
          enabled: true,
          isLegacyShared: true,
          sessionVersion: 4,
          createdAt: 1,
          updatedAt: 1,
          lastLoginAt: null,
        },
      });

      const result = await passwordService.verifyPassword("visitor-pass");

      expect(result).toEqual({
        success: true,
        role: "visitor",
        token: "token-visitor",
      });
      expect(generateToken).toHaveBeenCalledWith({
        role: "visitor",
        userId: "user-1",
        username: "visitor",
        sessionVersion: 4,
      });
    });

    it("supports legacy plaintext admin password and migrates hash", async () => {
      persistSavesTo(buildSettings({ password: "legacy-admin" }));

      const result = await passwordService.verifyPassword("legacy-admin");

      expect(result.success).toBe(true);
      expect(storageService.saveSettings).toHaveBeenCalledWith({
        password: "hashed-password",
      });
      expect(logger.warn).toHaveBeenCalledWith(
        "Detected legacy plaintext password. Automatically migrated to bcrypt hash."
      );
    });

    it("continues login when legacy migration fails", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "legacy-admin" }) as any
      );
      vi.mocked(bcrypt.hash as any).mockRejectedValueOnce(new Error("hash failed"));

      const result = await passwordService.verifyPassword("legacy-admin");

      expect(result).toEqual({
        success: true,
        role: "admin",
        token: "token-admin",
      });
      expect(logger.error).toHaveBeenCalledWith(
        "Failed to migrate legacy plaintext password.",
        expect.any(Error)
      );
    });

    it("falls back to plaintext comparison when bcrypt compare throws", async () => {
      persistSavesTo(buildSettings({ password: BCRYPT_HASH }));
      vi.mocked(bcrypt.compare as any).mockRejectedValueOnce(new Error("bad hash"));

      const result = await passwordService.verifyPassword(BCRYPT_HASH);

      expect(result.success).toBe(true);
      expect(storageService.saveSettings).toHaveBeenCalledWith({
        password: "hashed-password",
      });
      expect(logger.warn).toHaveBeenCalledWith(
        "Password hash comparison failed. Falling back to legacy plaintext comparison."
      );
    });

    it("returns failure when no password matches", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ visitorPassword: "visitor-plain" }) as any
      );

      const result = await passwordService.verifyPassword("wrong");

      expect(result).toEqual({
        success: false,
        message: "Incorrect password",
      });
    });

    it("treats invalid stored password type as mismatch", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: { bad: true } }) as any
      );

      const result = await passwordService.verifyPassword("secret");

      expect(result.success).toBe(false);
      expect(result.message).toBe("Incorrect password");
    });
  });

  describe("verifyAdminPassword", () => {
    it("rejects when password login is disabled", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ passwordLoginAllowed: false }) as any
      );

      const result = await passwordService.verifyAdminPassword("admin");

      expect(result.success).toBe(false);
      expect(result.message).toContain("Password login is not allowed");
    });

    it("logs in admin on successful password check", async () => {
      acceptOnly("admin");

      const result = await passwordService.verifyAdminPassword("admin");

      expect(result).toEqual({
        success: true,
        role: "admin",
        token: "token-admin",
      });
    });

    it("rejects the old built-in default when no admin password is set", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.verifyAdminPassword("123");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
      expect(generateToken).not.toHaveBeenCalled();
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("refuses the old default even where it is the stored admin password", async () => {
      vi.mocked(bcrypt.compare as any).mockResolvedValue(true);

      const result = await passwordService.verifyAdminPassword("123");

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
          errorKey: "adminPasswordRetiredDefault",
        })
      );
      expect(generateToken).not.toHaveBeenCalled();
    });

    it("refuses the old default stored as legacy plaintext without migrating it", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "123" }) as any
      );
      // Stored plaintext is also checked with bcrypt.
      acceptOnly("123");

      const result = await passwordService.verifyAdminPassword("123");

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
          errorKey: "adminPasswordRetiredDefault",
        })
      );
      expect(generateToken).not.toHaveBeenCalled();
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("rejects non-default passwords when no admin password is set", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.verifyAdminPassword("admin");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
    });

    it("returns incorrect admin password on mismatch", async () => {
      vi.mocked(bcrypt.compare as any).mockResolvedValue(false);

      const result = await passwordService.verifyAdminPassword("wrong");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
    });
  });

  describe("confirmAdminPassword", () => {
    it("rejects the old built-in default when no admin password is configured", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.confirmAdminPassword("123");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("rejects non-default passwords when no admin password is configured", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ password: "" }) as any
      );

      const result = await passwordService.confirmAdminPassword("anything");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
    });

    it("refuses the old default even where it is the stored admin password", async () => {
      vi.mocked(bcrypt.compare as any).mockResolvedValue(true);

      const result = await passwordService.confirmAdminPassword("123");

      expect(result).toEqual(
        expect.objectContaining({
          success: false,
          errorKey: "adminPasswordRetiredDefault",
        })
      );
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });

    it("confirms admin password even when password login is disabled", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ passwordLoginAllowed: false }) as any
      );
      acceptOnly("admin");

      const result = await passwordService.confirmAdminPassword("admin");

      expect(result).toEqual({ success: true });
    });

    it("returns incorrect admin password on mismatch", async () => {
      const result = await passwordService.confirmAdminPassword("wrong");

      expect(result).toEqual({
        success: false,
        message: "Incorrect admin password",
      });
    });
  });

  describe("verifyVisitorPassword", () => {
    it("rejects when visitor mode is disabled", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ visitorUserEnabled: false }) as any
      );

      const result = await passwordService.verifyVisitorPassword("visitor");

      expect(result).toEqual({
        success: false,
        message: "Visitor user is not enabled.",
      });
    });

    it("rejects when password login is disabled", async () => {
      vi.mocked(storageService.getSettings).mockReturnValue(
        buildSettings({ passwordLoginAllowed: false }) as any
      );

      const result = await passwordService.verifyVisitorPassword("visitor");

      expect(result.success).toBe(false);
      expect(result.message).toContain("Password login is not allowed");
    });

    it("returns config error when visitor password is missing", async () => {
      vi.mocked(userService.verifyLegacySharedVisitorPassword).mockResolvedValue({
        ok: false,
        notConfigured: true,
      });

      const result = await passwordService.verifyVisitorPassword("visitor");

      expect(result).toEqual({
        success: false,
        message: "Visitor password is not configured.",
      });
    });

    it("logs in visitor on bcrypt match", async () => {
      vi.mocked(userService.verifyLegacySharedVisitorPassword).mockResolvedValue({
        ok: true,
        user: {
          id: "legacy-user",
          username: "visitor",
          role: "visitor",
          enabled: true,
          isLegacyShared: true,
          sessionVersion: 2,
          createdAt: 1,
          updatedAt: 1,
          lastLoginAt: null,
        },
      });

      const result = await passwordService.verifyVisitorPassword("visitor");

      expect(result).toEqual({
        success: true,
        role: "visitor",
        token: "token-visitor",
      });
      expect(generateToken).toHaveBeenCalledWith({
        role: "visitor",
        userId: "legacy-user",
        username: "visitor",
        sessionVersion: 2,
      });
    });

    it("returns failure on visitor mismatch", async () => {
      vi.mocked(userService.verifyLegacySharedVisitorPassword).mockResolvedValue({
        ok: false,
        notConfigured: false,
      });

      const result = await passwordService.verifyVisitorPassword("wrong");

      expect(result).toEqual({
        success: false,
        message: "Incorrect visitor password",
      });
    });
  });

  describe("verifyVisitorUserLogin", () => {
    it("rejects disabled visitor mode and password-login disabled state", async () => {
      vi.mocked(storageService.getSettings).mockReturnValueOnce(
        buildSettings({ visitorUserEnabled: false }) as any
      );
      await expect(
        passwordService.verifyVisitorUserLogin("alice", "secret")
      ).resolves.toEqual({
        success: false,
        message: "Visitor user is not enabled.",
      });

      vi.mocked(storageService.getSettings).mockReturnValueOnce(
        buildSettings({ passwordLoginAllowed: false }) as any
      );
      await expect(
        passwordService.verifyVisitorUserLogin("alice", "secret")
      ).resolves.toEqual({
        success: false,
        message:
          "Password login is not allowed. Please use passkey authentication.",
      });
    });

    it("returns generic failure for invalid named visitor credentials", async () => {
      vi.mocked(userService.verifyUserLogin).mockResolvedValue({ ok: false });

      await expect(
        passwordService.verifyVisitorUserLogin("alice", "wrong")
      ).resolves.toEqual({
        success: false,
        message: "Incorrect username or password",
      });
    });

    it("issues a user-backed visitor token on named visitor login", async () => {
      vi.mocked(userService.verifyUserLogin).mockResolvedValue({
        ok: true,
        user: {
          id: "user-1",
          username: "Alice",
          role: "visitor",
          enabled: true,
          isLegacyShared: false,
          sessionVersion: 3,
          createdAt: 1,
          updatedAt: 1,
          lastLoginAt: null,
        },
      });

      const result = await passwordService.verifyVisitorUserLogin(
        "alice",
        "secret"
      );

      expect(result).toEqual({
        success: true,
        role: "visitor",
        token: "token-visitor",
        username: "Alice",
      });
      expect(generateToken).toHaveBeenCalledWith({
        role: "visitor",
        userId: "user-1",
        username: "Alice",
        sessionVersion: 3,
      });
    });
  });

  describe("hashPassword", () => {
    it("hashes using bcrypt salt", async () => {
      vi.mocked(bcrypt.genSalt as any).mockResolvedValue("salt-x");
      vi.mocked(bcrypt.hash as any).mockResolvedValue("hashed-x");

      const result = await passwordService.hashPassword("abc123");

      expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
      expect(bcrypt.hash).toHaveBeenCalledWith("abc123", "salt-x");
      expect(result).toBe("hashed-x");
    });
  });

});
