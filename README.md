# TalkTogether AAC

The app has focused entry URLs that load the same stylesheet and runtime:

- `index.html` — user selection and main menu
- `choices.html` — My Choices boards
- `daily.html` — Working Towards, Schedule, Lunch, and First/If–Then
- `talk.html` — Talk

Navigation between screens stays in the current app runtime, so it does not reload the app or depend on another entry page having been opened first. Each entry URL remains available as a direct shortcut; `daily.html` without a screen hash opens the main menu. The selected user is stored in `tt_active_user`; shared app data and preferences continue to use `tt_state` and `tt_prefs` in browser storage. Firebase sync uses the existing Firestore document configuration in `app-core.js`.

Visible icons can discover ASL videos from the WLASL dataset when the selected user has sign videos enabled. Found video URLs and no-match results are stored in `tt_state.signs`. The index is cached in Cache Storage when the browser supports it. WLASL is credited in the UI; its dataset is licensed for academic and computational use only, so verify that the intended deployment is permitted.

The Choices board includes a board selector and a distinct People view. Working Towards supports an optional If–Then prompt and adult approval of student-selected goals. Schedule and lunch recommendations include compact recent items. Visual prompting boards are stored in shared app state, can be opened by any user, and can be printed or saved as PDF from the browser's print dialog.