import { Settings } from "../types";

// BrowserRouter cannot block in-app navigation (useBlocker needs a data
// router), so edits still unsaved when the settings page unmounts are kept
// here, in memory only, and offered back on the next visit instead of being
// dropped. A reload starts empty; the page warns before one with beforeunload.
export const editsLeftUnsaved: { current: Partial<Settings> | null } = {
  current: null,
};

// Bumped on every login and logout. Retained edits belong to the session
// that made them: a page that mounted in an earlier one must not write them.
let settingsEditsSession = 0;

export const getSettingsEditsSession = (): number => settingsEditsSession;

export const endSettingsEditsSession = (): void => {
  settingsEditsSession += 1;
  editsLeftUnsaved.current = null;
};
