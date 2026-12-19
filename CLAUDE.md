# Pile Pals

- iPhone-only bugs (audio, motion, update, background return): read `docs/agents/ios-device.md` first.
- Browser check of the built app: `pnpm smoke`.
- The session storage keys `pile-pals:session` and `pile-pals:session-settings` must not change, because devices already hold that data.
- The stored session state and session settings keep stored version 2, because devices already hold that data.
- Spec and tickets: `docs/agents/issue-tracker.md`.
- Lessons from all the kid games: `../kb/index.md`. Read it before you plan a feature or a tech choice. For a bug with no visible cause, grep `../kb/topics/` for the symptom.
