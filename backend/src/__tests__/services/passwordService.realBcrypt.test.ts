import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as passwordService from "../../services/passwordService";
import { isAdminPasswordMissingForLogin } from "../../services/settingsValidationService";
import * as storageService from "../../services/storageService";

// Real bcryptjs on purpose: the retired-default checks depend on how bcrypt
// itself compares passwords, which the mocked suite cannot show.
vi.mock("../../services/storageService");
vi.mock("../../services/gestureLoginService", () => ({
  unlockAfterSuccessfulAdminPasswordLogin: vi.fn(),
}));
vi.mock("../../services/userService", () => ({
  hasEnabledLegacySharedUser: vi.fn(() => false),
  hasEnabledVisitorUsers: vi.fn(() => false),
  verifyLegacySharedVisitorPassword: vi.fn(async () => ({
    ok: false,
    notConfigured: true,
  })),
  verifyUserLogin: vi.fn(async () => ({ ok: false })),
}));

const storeAdminPassword = (password: string) => {
  vi.mocked(storageService.getSettings).mockReturnValue({
    loginEnabled: true,
    passwordLoginAllowed: true,
    visitorUserEnabled: true,
    password,
  } as any);
};

// bcrypt cycles the password bytes plus a trailing NUL, so this input hashes
// exactly like "123". JSON request bodies can carry it.
const EQUIVALENT_TO_DEFAULT = "123\u0000123";

describe("passwordService with real bcrypt", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("a stored password that is still the old default", () => {
    it.each(["123", EQUIVALENT_TO_DEFAULT])(
      "refuses %j on every admin password path",
      async (input) => {
        storeAdminPassword(bcrypt.hashSync("123", 4));

        const results = [
          await passwordService.verifyAdminPassword(input),
          await passwordService.verifyPassword(input),
          await passwordService.confirmAdminPassword(input),
        ];

        for (const result of results) {
          expect(result).toEqual(
            expect.objectContaining({
              success: false,
              errorKey: "adminPasswordRetiredDefault",
            })
          );
          expect(result).not.toHaveProperty("token");
        }
      }
    );

    it.each(["123", EQUIVALENT_TO_DEFAULT])(
      "refuses %j stored as legacy plaintext and does not migrate it",
      async (plaintext) => {
        storeAdminPassword(plaintext);

        const results = [
          await passwordService.verifyAdminPassword(plaintext),
          await passwordService.confirmAdminPassword(plaintext),
        ];

        for (const result of results) {
          expect(result).toEqual(
            expect.objectContaining({
              success: false,
              errorKey: "adminPasswordRetiredDefault",
            })
          );
        }
        expect(storageService.saveSettings).not.toHaveBeenCalled();
      }
    );

    it.each([
      ["123", true],
      [EQUIVALENT_TO_DEFAULT, true],
      ["1234", false],
      ["", false],
    ])("treats new password %j as the default: %s", async (candidate, expected) => {
      await expect(
        passwordService.isRetiredDefaultAdminPassword(candidate)
      ).resolves.toBe(expected);
    });

    it("counts as no password when login is switched back on", async () => {
      const loginOff = {
        loginEnabled: false,
        passwordLoginAllowed: true,
      } as any;
      const enable = { loginEnabled: true };

      await expect(
        isAdminPasswordMissingForLogin(
          { ...loginOff, password: bcrypt.hashSync("123", 4) },
          enable,
          passwordService.isRetiredDefaultAdminPasswordStored
        )
      ).resolves.toBe(true);
      await expect(
        isAdminPasswordMissingForLogin(
          { ...loginOff, password: bcrypt.hashSync("correct horse", 4) },
          enable,
          passwordService.isRetiredDefaultAdminPasswordStored
        )
      ).resolves.toBe(false);
    });

    it("recognises a stored hash of any equivalent input", async () => {
      await expect(
        passwordService.isRetiredDefaultAdminPasswordStored(
          bcrypt.hashSync(EQUIVALENT_TO_DEFAULT, 4)
        )
      ).resolves.toBe(true);
      await expect(
        passwordService.isRetiredDefaultAdminPasswordStored(
          bcrypt.hashSync("1234", 4)
        )
      ).resolves.toBe(false);
    });
  });

  it("still logs in with a real admin password", async () => {
    storeAdminPassword(bcrypt.hashSync("correct horse", 4));

    const result = await passwordService.verifyAdminPassword("correct horse");

    expect(result).toEqual(
      expect.objectContaining({ success: true, role: "admin" })
    );
  });

  describe("a password change while a login is being checked", () => {
    it("does not issue a token for the old password", async () => {
      storeAdminPassword(bcrypt.hashSync("old-password", 4));

      const inFlight = passwordService.verifyAdminPassword("old-password");
      storeAdminPassword(bcrypt.hashSync("new-password", 4));

      const result = await inFlight;
      expect(result.success).toBe(false);
      expect(result).not.toHaveProperty("token");
    });

    it("does not confirm the old password", async () => {
      storeAdminPassword(bcrypt.hashSync("old-password", 4));

      const inFlight = passwordService.confirmAdminPassword("old-password");
      storeAdminPassword(bcrypt.hashSync("new-password", 4));

      expect((await inFlight).success).toBe(false);
    });

    it("does not write the old legacy password back over the new one", async () => {
      storeAdminPassword("legacy-password");

      const inFlight = passwordService.verifyAdminPassword("legacy-password");
      storeAdminPassword(bcrypt.hashSync("new-password", 4));

      const result = await inFlight;
      expect(result.success).toBe(false);
      expect(storageService.saveSettings).not.toHaveBeenCalled();
    });
  });
});
