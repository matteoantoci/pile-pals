// The localStorage keys of the session data (src/shell/session.ts). This file imports nothing, so the smoke run
// (scripts/) can read the keys with no resolve hook for the game model.

export const SESSION_KEYS = {
  /** The session state (play-sessions spec, "Storage"). */
  session: 'pile-pals:session',
  /** The session settings of the parent area (session-schedule spec, "Settings"). */
  sessionSettings: 'pile-pals:session-settings',
} as const;
