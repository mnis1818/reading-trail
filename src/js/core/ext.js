/* ---------------- extension points (home-screen app) ----------------
   New features register here instead of editing the big shared files:
   ACTIONS[data-a](button, event) for taps, CHANGE_HANDLERS[data-ext](element) for inputs,
   SETTINGS_PANELS / PROGRESS_PANELS / HOME_NOTES: functions returning HTML for those screens,
   CARD_RENDERERS[type](item, round) -> {body, foot} and CARD_ENTER[type](item, queued) for new card types,
   APP_START: functions run once after the first render. */
const ACTIONS = {}, CHANGE_HANDLERS = {}, CARD_RENDERERS = {}, CARD_ENTER = {};
const SETTINGS_PANELS = [], PROGRESS_PANELS = [], HOME_NOTES = [], APP_START = [];
const EXTRA_PHRASES = [];   // [text, pack, voice] spoken by new features (added to allPhrases)
const FINISH_HOOKS = [];    // (session, tonight's sessions[] entry) at the end of a night, before saving
