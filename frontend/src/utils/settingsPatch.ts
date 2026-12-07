import { Settings } from "../types";

// Shared by the Save mutation (to send only what changed) and the settings
// page (to tell whether anything is still unsaved), so both agree on what
// counts as a change.

type SettingsPatchInput = Settings & {
  authenticatedRole?: string;
};

const areSettingValuesEqual = (a: unknown, b: unknown): boolean => {
  if (a === b) {
    return true;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  if (
    typeof a === "object" &&
    a !== null &&
    typeof b === "object" &&
    b !== null
  ) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  return false;
};

const normalizeSettingsPatchInput = (
  newSettings: SettingsPatchInput,
): Partial<Settings> => {
  const {
    password,
    visitorPassword,
    isPasswordSet: _isPasswordSet,
    isVisitorPasswordSet: _isVisitorPasswordSet,
    deploymentSecurity: _deploymentSecurity,
    authenticatedRole: _authenticatedRole,
    ...rest
  } = newSettings;
  const normalized: Partial<Settings> = { ...rest };

  // Empty password means unchanged in current UI behavior.
  if (password) {
    normalized.password = password;
  }
  if (visitorPassword) {
    normalized.visitorPassword = visitorPassword;
  }

  const normalizedEntries = Object.entries(normalized) as Array<
    [keyof Settings, Settings[keyof Settings] | undefined]
  >;

  return Object.fromEntries(
    normalizedEntries.flatMap(([key, value]) =>
      typeof value === "undefined" ? [] : ([[key, value]] as const),
    ),
  ) as Partial<Settings>;
};

export const buildSettingsPatchPayload = (
  newSettings: SettingsPatchInput,
  currentSettings?: Settings,
): Partial<Settings> => {
  if (!currentSettings) {
    return {};
  }

  const normalized = normalizeSettingsPatchInput(newSettings);
  const currentValues = new Map(
    Object.entries(currentSettings) as Array<[string, unknown]>,
  );

  return Object.fromEntries(
    (Object.entries(normalized) as Array<[string, unknown]>).filter(
      ([key, value]) => !areSettingValuesEqual(value, currentValues.get(key)),
    ),
  ) as Partial<Settings>;
};
