// UI-side knobs. Server-side config lives in /.env.
export const settings = {
  /** Locale for dates and times. Try 'uk-UA'. */
  locale: 'en-GB',
  /** Dim the whole screen between these hours (local). */
  nightFromHour: 23,
  nightToHour: 7,
  /** Meetings starting within this many minutes get highlighted. */
  meetingSoonMinutes: 10,
  /** Warn before an outage starts within this many minutes. */
  outageSoonMinutes: 60,
};
