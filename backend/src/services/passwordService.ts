import bcrypt from "bcryptjs";
import { defaultSettings, RETIRED_DEFAULT_ADMIN_PASSWORD } from "../types/settings";
import { logger } from "../utils/logger";
import * as storageService from "./storageService";
import { generateToken } from "./authService";
import { unlockAfterSuccessfulAdminPasswordLogin } from "./gestureLoginService";
import * as userService from "./userService";

const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

type PasswordMatchResult =
  | "match"
  | "legacy_plaintext_match"
  | "mismatch";

async function compareStoredPassword(
  inputPassword: string,
  storedPassword: unknown,
): Promise<PasswordMatchResult> {
  if (typeof inputPassword !== "string") {
    return "mismatch";
  }
  if (typeof storedPassword !== "string" || storedPassword.length === 0) {
    return "mismatch";
  }

  // Backward compatibility: support legacy plaintext passwords.
  if (!BCRYPT_HASH_PATTERN.test(storedPassword)) {
    return inputPassword === storedPassword
      ? "legacy_plaintext_match"
      : "mismatch";
  }

  try {
    const matched = await bcrypt.compare(inputPassword, storedPassword);
    return matched ? "match" : "mismatch";
  } catch (error) {
    logger.warn(
      "Password hash comparison failed. Falling back to legacy plaintext comparison.",
    );
    return inputPassword === storedPassword
      ? "legacy_plaintext_match"
      : "mismatch";
  }
}

function isHashPersistenceMatch(
  matchResult: PasswordMatchResult
): matchResult is "legacy_plaintext_match" {
  return matchResult === "legacy_plaintext_match";
}

function getHashPersistenceMessages(
  key: "password" | "visitorPassword",
  matchResult: "legacy_plaintext_match"
): { success: string; failure: string } {
  return {
    success: `Detected legacy plaintext ${key}. Automatically migrated to bcrypt hash.`,
    failure: `Failed to migrate legacy plaintext ${key}.`,
  };
}

/**
 * Re-save a legacy plaintext match as a bcrypt hash and return the value
 * stored afterwards. The save is skipped if the stored value changed while
 * hashing, so a concurrent password change is never overwritten.
 */
async function persistHashForCompatibleMatch(
  key: "password" | "visitorPassword",
  rawPassword: string,
  matchResult: PasswordMatchResult,
  storedPassword: string,
): Promise<string> {
  if (!isHashPersistenceMatch(matchResult)) {
    return storedPassword;
  }

  const messages = getHashPersistenceMessages(key, matchResult);

  try {
    const hashedPassword = await hashPassword(rawPassword);
    if (storageService.getSettings()[key] !== storedPassword) {
      return storedPassword;
    }
    storageService.saveSettings({ [key]: hashedPassword });
    logger.warn(messages.success);
    return hashedPassword;
  } catch (error) {
    logger.error(
      messages.failure,
      error instanceof Error ? error : new Error(String(error)),
    );
    return storedPassword;
  }
}

/**
 * Check if login is required (loginEnabled is true)
 */
/**
 * Every successful admin password login funnels through here so the Gesture
 * Login recovery hook cannot be forgotten at one of the four success sites.
 *
 * Deliberately not called from confirmAdminPassword: re-authenticating for a
 * sensitive action is not a login, and must not restore a locked gesture.
 * Visitor logins and passkey logins are likewise excluded.
 */
function adminLoginSuccess(): {
  success: true;
  role: "admin";
  token: string;
} {
  unlockAfterSuccessfulAdminPasswordLogin();
  return { success: true, role: "admin", token: generateToken({ role: "admin" }) };
}

/**
 * The retired default admin password still matches where older versions
 * stored it, but it must not sign anyone in: anyone can guess it
 * (GHSA-8g5g-544w-xhgv). The operator has to set a new one.
 */
function refuseRetiredDefaultAdminPassword(): {
  success: false;
  errorKey: string;
  message: string;
} {
  logger.warn(
    "Refused the old default admin password. Set a new admin password in Settings or with the reset-password script."
  );
  return {
    success: false,
    errorKey: "adminPasswordRetiredDefault",
    message:
      "The old default admin password 123 no longer works. Set a new admin password in Settings, or with the reset-password script if you cannot sign in.",
  };
}

/**
 * True when the stored admin password accepts the retired default. bcrypt
 * treats some other inputs (such as "123\u0000123") as the same password,
 * so the stored credential is checked rather than the typed input. Legacy
 * plaintext is compared with bcrypt too, so an equivalent is caught before it
 * is migrated to a hash.
 */
export async function isRetiredDefaultAdminPasswordStored(
  storedPassword: unknown
): Promise<boolean> {
  if (
    typeof storedPassword === "string" &&
    !BCRYPT_HASH_PATTERN.test(storedPassword)
  ) {
    return isRetiredDefaultAdminPassword(storedPassword);
  }
  return (
    (await compareStoredPassword(RETIRED_DEFAULT_ADMIN_PASSWORD, storedPassword)) !==
    "mismatch"
  );
}

let retiredDefaultHash: Promise<string> | undefined;

/**
 * True when `candidate` is the retired default or an input bcrypt treats as
 * the same password. Compared against a hash of the default, so a new
 * password can be refused before anything is hashed or written.
 */
export async function isRetiredDefaultAdminPassword(
  candidate: unknown
): Promise<boolean> {
  if (typeof candidate !== "string" || candidate.length === 0) {
    return false;
  }
  retiredDefaultHash ??= bcrypt.hash(RETIRED_DEFAULT_ADMIN_PASSWORD, 4);
  return bcrypt.compare(candidate, await retiredDefaultHash);
}

/**
 * Finish an admin password login whose check matched `storedPassword`.
 */
async function finishAdminPasswordLogin(
  password: string,
  storedPassword: string,
  matchResult: PasswordMatchResult,
  failureMessage: string,
): Promise<
  | { success: true; role: "admin"; token: string }
  | { success: false; message: string; errorKey?: string }
> {
  if (await isRetiredDefaultAdminPasswordStored(storedPassword)) {
    return refuseRetiredDefaultAdminPassword();
  }

  const checkedPassword = await persistHashForCompatibleMatch(
    "password",
    password,
    matchResult,
    storedPassword,
  );

  // Saving a new password and signing out admin sessions happen in one
  // synchronous step. A login whose checks straddled that step must not open
  // a session afterwards, so the token is only minted while the stored
  // password is still the one checked. Callers create the session without
  // awaiting anything in between.
  if (storageService.getSettings().password !== checkedPassword) {
    return { success: false, message: failureMessage };
  }

  return adminLoginSuccess();
}

export function isLoginRequired(): boolean {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };
  return mergedSettings.loginEnabled === true;
}

/**
 * Check if password authentication is enabled
 */
export function isPasswordEnabled(): {
  enabled: boolean;
  loginRequired?: boolean;
  visitorUserEnabled?: boolean;
  isVisitorPasswordSet?: boolean;
  hasVisitorUsers?: boolean;
  passwordLoginAllowed?: boolean;
  websiteName?: string;
} {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  // Check if password login is allowed (defaults to true for backward compatibility)
  const passwordLoginAllowed = mergedSettings.passwordLoginAllowed !== false;

  // Return true only if login is enabled AND a password is set AND password login is allowed
  const isEnabled = mergedSettings.loginEnabled && !!mergedSettings.password && passwordLoginAllowed;

  return {
    enabled: isEnabled,
    loginRequired: mergedSettings.loginEnabled === true,
    visitorUserEnabled: mergedSettings.visitorUserEnabled !== false,
    isVisitorPasswordSet: userService.hasEnabledLegacySharedUser(),
    hasVisitorUsers: userService.hasEnabledVisitorUsers(),
    passwordLoginAllowed,
    websiteName: mergedSettings.websiteName,
  };
}

/**
 * Verify password for authentication
 * @deprecated Use verifyAdminPassword or verifyVisitorUserLogin. The visitor
 * branch is kept only for legacy shared-password compatibility.
 */

export async function verifyPassword(
  password: string
): Promise<{
  success: boolean;
  role?: "admin" | "visitor";
  token?: string;
  message?: string;
  errorKey?: string;
}> {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  // Check if password login is allowed (defaults to true for backward compatibility)
  const passwordLoginAllowed = mergedSettings.passwordLoginAllowed !== false;

  // If password login is explicitly disabled, ONLY allow Admin to login via password (if they have one set)?
  // Or just block everyone? The frontend says "When disabled, password login is not available."
  // But typically Admin should always be able to login?
  // For now, let's respect the flag, but maybe we should allow it if we are matching the Admin password?
  // Let's stick to current logic: if blocked, blocked.
  if (!passwordLoginAllowed) {
    return {
      success: false,
      message: "Password login is not allowed. Please use passkey authentication.",
    };
  }

  // 1. Check Admin Password
  if (mergedSettings.password) {
    const adminMatchResult = await compareStoredPassword(
      password,
      mergedSettings.password,
    );
    if (adminMatchResult !== "mismatch") {
      return finishAdminPasswordLogin(
        password,
        mergedSettings.password,
        adminMatchResult,
        "Incorrect password",
      );
    }
  }

  // 2. Check the migrated legacy visitor account for the deprecated combined endpoint.
  const visitorUserEnabled = mergedSettings.visitorUserEnabled !== false;
  if (visitorUserEnabled) {
    const visitorResult = await userService.verifyLegacySharedVisitorPassword(password);
    if (visitorResult.ok) {
      const token = generateToken({
        role: "visitor",
        userId: visitorResult.user.id,
        username: visitorResult.user.username,
        sessionVersion: visitorResult.user.sessionVersion,
      });
      return { success: true, role: "visitor", token };
    }
  }

  return {
    success: false,
    message: "Incorrect password",
  };
}

/**
 * Verify admin password for authentication
 * Only checks admin password, not visitor password
 */
export async function verifyAdminPassword(
  password: string
): Promise<{
  success: boolean;
  role?: "admin";
  token?: string;
  message?: string;
  errorKey?: string;
}> {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  // Check if password login is allowed (defaults to true for backward compatibility)
  const passwordLoginAllowed = mergedSettings.passwordLoginAllowed !== false;

  if (!passwordLoginAllowed) {
    return {
      success: false,
      message: "Password login is not allowed. Please use passkey authentication.",
    };
  }

  // Check Admin Password only
  if (mergedSettings.password) {
    const adminMatchResult = await compareStoredPassword(
      password,
      mergedSettings.password,
    );
    if (adminMatchResult !== "mismatch") {
      return finishAdminPasswordLogin(
        password,
        mergedSettings.password,
        adminMatchResult,
        "Incorrect admin password",
      );
    }
  } else {
    return {
      success: false,
      message:
        mergedSettings.loginEnabled === true
          ? "Incorrect admin password"
          : "Admin password is not configured.",
    };
  }

  return {
    success: false,
    message: "Incorrect admin password",
  };
}

export async function verifyVisitorUserLogin(
  username: string,
  password: string
): Promise<{
  success: boolean;
  role?: "visitor";
  token?: string;
  username?: string;
  message?: string;
}> {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  const visitorUserEnabled = mergedSettings.visitorUserEnabled !== false;
  if (!visitorUserEnabled) {
    return {
      success: false,
      message: "Visitor user is not enabled.",
    };
  }

  const passwordLoginAllowed = mergedSettings.passwordLoginAllowed !== false;
  if (!passwordLoginAllowed) {
    return {
      success: false,
      message: "Password login is not allowed. Please use passkey authentication.",
    };
  }

  const result = await userService.verifyUserLogin(username, password);
  if (!result.ok) {
    return {
      success: false,
      message: "Incorrect username or password",
    };
  }

  const token = generateToken({
    role: "visitor",
    userId: result.user.id,
    username: result.user.username,
    sessionVersion: result.user.sessionVersion,
  });

  return {
    success: true,
    role: "visitor",
    token,
    username: result.user.username,
  };
}

/**
 * Verify visitor password for authentication
 * @deprecated Shared visitor-password compatibility endpoint. Use
 * verifyVisitorUserLogin for named visitor accounts.
 */
export async function verifyVisitorPassword(
  password: string
): Promise<{
  success: boolean;
  role?: "visitor";
  token?: string;
  message?: string;
}> {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  // Check if visitor user is enabled (defaults to true for backward compatibility)
  const visitorUserEnabled = mergedSettings.visitorUserEnabled !== false;

  if (!visitorUserEnabled) {
    return {
      success: false,
      message: "Visitor user is not enabled.",
    };
  }

  // Check if password login is allowed (defaults to true for backward compatibility)
  const passwordLoginAllowed = mergedSettings.passwordLoginAllowed !== false;

  if (!passwordLoginAllowed) {
    return {
      success: false,
      message: "Password login is not allowed. Please use passkey authentication.",
    };
  }

  const visitorResult = await userService.verifyLegacySharedVisitorPassword(password);
  if (!visitorResult.ok && visitorResult.notConfigured) {
    return {
      success: false,
      message: "Visitor password is not configured.",
    };
  }

  if (visitorResult.ok) {
    const token = generateToken({
      role: "visitor",
      userId: visitorResult.user.id,
      username: visitorResult.user.username,
      sessionVersion: visitorResult.user.sessionVersion,
    });
    return { success: true, role: "visitor", token };
  }

  return {
    success: false,
    message: "Incorrect visitor password",
  };
}

/**
 * Confirm the admin password for an already-authenticated admin session.
 * This is intentionally independent from public password-login settings.
 */
export async function confirmAdminPassword(
  password: string
): Promise<{
  success: boolean;
  message?: string;
  errorKey?: string;
}> {
  const settings = storageService.getSettings();
  const mergedSettings = { ...defaultSettings, ...settings };

  if (!mergedSettings.password) {
    return {
      success: false,
      message:
        mergedSettings.loginEnabled === true
          ? "Incorrect admin password"
          : "Admin password is not configured.",
    };
  }

  const adminMatchResult = await compareStoredPassword(
    password,
    mergedSettings.password
  );

  if (adminMatchResult === "mismatch") {
    return {
      success: false,
      message: "Incorrect admin password",
    };
  }

  if (await isRetiredDefaultAdminPasswordStored(mergedSettings.password)) {
    return refuseRetiredDefaultAdminPassword();
  }

  const checkedPassword = await persistHashForCompatibleMatch(
    "password",
    password,
    adminMatchResult,
    mergedSettings.password,
  );

  // As with logins: a password changed during this check must not confirm
  // the old one.
  if (storageService.getSettings().password !== checkedPassword) {
    return { success: false, message: "Incorrect admin password" };
  }

  return { success: true };
}

/**
 * Hash a password
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
}
