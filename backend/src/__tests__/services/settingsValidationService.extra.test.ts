/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../services/storageService", () => ({
  getVideos: vi.fn(),
  updateVideo: vi.fn(),
}));

vi.mock("../../utils/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { logger } from "../../utils/logger";
import * as settingsValidationService from "../../services/settingsValidationService";
import * as storageService from "../../services/storageService";

describe("settingsValidationService extra coverage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("validateSettings normalizes unsupported sort values", () => {
    const settings: any = { defaultSort: "not-supported" };

    settingsValidationService.validateSettings(settings);

    expect(settings.defaultSort).toBe("dateDesc");
  });

  it("prepareSettingsForSave rejects password updates when password login is disabled", async () => {
    const existing = {
      password: "old-hash",
      visitorPassword: "old-visitor-hash",
      passwordLoginAllowed: true,
      tags: ["a"],
      cloudflaredTunnelEnabled: true,
      cloudflaredToken: "cf-token",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);

    const prepared = await settingsValidationService.prepareSettingsForSave(
      existing,
      {
        passwordLoginAllowed: false,
        password: "new-password",
      } as any,
      hashPassword
    );

    expect(hashPassword).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      "Password update rejected: password login is not allowed"
    );
    expect(prepared.password).toBeUndefined();
    expect(prepared.visitorPassword).toBeUndefined();
  });

  it("prepareSettingsForSave preserves existing password when an empty password is explicitly sent", async () => {
    const existing = {
      password: "old-hash",
      visitorPassword: "old-visitor-hash",
      tags: ["a"],
      cloudflaredTunnelEnabled: false,
      cloudflaredToken: "",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);

    const prepared = await settingsValidationService.prepareSettingsForSave(
      existing,
      { password: "" } as any,
      hashPassword
    );

    expect(prepared.password).toBe("old-hash");
    expect(hashPassword).not.toHaveBeenCalled();
  });

  // GHSA-8g5g-544w-xhgv: enabling login used to store a hash of "123".
  it("prepareSettingsForSave never invents an admin password when login is enabled without one", async () => {
    const existing = {
      loginEnabled: false,
      password: "",
      visitorPassword: "old-visitor-hash",
      passwordLoginAllowed: true,
      tags: ["a"],
      cloudflaredTunnelEnabled: false,
      cloudflaredToken: "",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);

    const prepared = await settingsValidationService.prepareSettingsForSave(
      existing,
      { loginEnabled: true } as any,
      hashPassword,
      { preserveUnsetFields: false }
    );

    expect(hashPassword).not.toHaveBeenCalled();
    expect(prepared.password).toBeUndefined();
  });

  describe("isAdminPasswordMissingForLogin", () => {
    const noPassword = {
      loginEnabled: false,
      password: "",
      passwordLoginAllowed: true,
    } as any;
    const notRetired = async () => false;

    it("flags enabling login without a password", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(noPassword, {
          loginEnabled: true,
        }, notRetired)
      ).toBe(true);
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(noPassword, {
          loginEnabled: true,
          password: "",
        }, notRetired)
      ).toBe(true);
    });

    it("flags turning password login back on without a password", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(
          { ...noPassword, loginEnabled: true, passwordLoginAllowed: false },
          { passwordLoginAllowed: true },
          notRetired
        )
      ).toBe(true);
    });

    it("does not block unrelated saves once login is already on", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(
          { ...noPassword, loginEnabled: true },
          { maxConcurrentDownloads: 2 },
          notRetired
        )
      ).toBe(false);
    });

    it("allows enabling login together with a new password", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(noPassword, {
          loginEnabled: true,
          password: "chosen-by-operator",
        }, notRetired)
      ).toBe(false);
    });

    it("allows saves once a password is stored", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(
          { ...noPassword, loginEnabled: true, password: "stored-hash" },
          { loginEnabled: true, password: "" },
          notRetired
        )
      ).toBe(false);
    });

    it("ignores login being off or password login being disallowed", async () => {
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(noPassword, {
          maxConcurrentDownloads: 2,
        }, notRetired)
      ).toBe(false);
      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(noPassword, {
          loginEnabled: true,
          passwordLoginAllowed: false,
        }, notRetired)
      ).toBe(false);
    });

    it("treats a stored copy of the old default as no password", async () => {
      const isRetiredDefaultStored = vi.fn(async () => true);

      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(
          { ...noPassword, password: "hash-of-123" },
          { loginEnabled: true },
          isRetiredDefaultStored
        )
      ).toBe(true);
      expect(isRetiredDefaultStored).toHaveBeenCalledWith("hash-of-123");
    });

    it("skips the bcrypt check unless password login is being switched on", async () => {
      const isRetiredDefaultStored = vi.fn(async () => true);

      expect(
        await settingsValidationService.isAdminPasswordMissingForLogin(
          { ...noPassword, loginEnabled: true, password: "hash-of-123" },
          { maxConcurrentDownloads: 2 },
          isRetiredDefaultStored
        )
      ).toBe(false);
      expect(isRetiredDefaultStored).not.toHaveBeenCalled();
    });
  });

  it("prepareSettingsForSave ignores deprecated visitor password updates", async () => {
    const existing = {
      password: "old-hash",
      visitorPassword: "old-visitor-hash",
      tags: ["a"],
      cloudflaredTunnelEnabled: false,
      cloudflaredToken: "",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);

    const hashed = await settingsValidationService.prepareSettingsForSave(
      existing,
      { visitorPassword: "visitor-new" } as any,
      hashPassword
    );
    const preserved = await settingsValidationService.prepareSettingsForSave(
      existing,
      { visitorPassword: "" } as any,
      hashPassword
    );

    expect(hashed.visitorPassword).toBeUndefined();
    expect(preserved.visitorPassword).toBeUndefined();
    expect(hashPassword).not.toHaveBeenCalledWith("visitor-new");
  });

  it("prepareSettingsForSave preserves tags on empty payload in preserve mode", async () => {
    const existing = {
      password: "p",
      visitorPassword: "vp",
      tags: ["x", "y"],
      cloudflaredTunnelEnabled: true,
      cloudflaredToken: "t",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);

    const prepared = await settingsValidationService.prepareSettingsForSave(
      existing,
      { tags: [] } as any,
      hashPassword
    );

    expect(prepared.tags).toEqual(["x", "y"]);
  });

  it("prepareSettingsForSave applies explicit tag changes without touching videos", async () => {
    const existing = {
      password: "p",
      visitorPassword: "vp",
      tags: ["a", "b"],
      cloudflaredTunnelEnabled: false,
      cloudflaredToken: "",
      allowedHosts: ["localhost"],
    } as any;
    const hashPassword = vi.fn(async (p: string) => `hash:${p}`);
    vi.mocked(storageService.getVideos).mockReturnValue([
      { id: "v1", tags: ["a", "b"] },
    ] as any);

    const prepared = await settingsValidationService.prepareSettingsForSave(
      existing,
      { tags: ["a"] } as any,
      hashPassword,
      { preserveUnsetFields: false }
    );

    // Removing "b" from videos waits until the save has succeeded.
    expect(storageService.updateVideo).not.toHaveBeenCalled();
    expect(prepared.tags).toEqual(["a"]);
    expect(prepared.password).toBeUndefined();
    expect(prepared.visitorPassword).toBeUndefined();
  });
});
