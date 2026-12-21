export const sessionTypes = [
  ["practice1", "FP1", "1. szabadedzés", "practice"],
  ["practice2", "FP2", "2. szabadedzés", "practice"],
  ["practice3", "FP3", "3. szabadedzés", "practice"],
  ["sprintQualifying", "SQ", "Sprintidőmérő", "sprint"],
  ["sprint", "SPRINT", "Sprintfutam", "sprint"],
  ["qualifying", "Q", "Időmérő", "qualifying"],
  ["race", "GP", "Nagydíj · futam", "race"],
];
export function weekendSessions(schedule, practice1) {
  return sessionTypes
    .flatMap(([key, code, name, kind]) => {
      const start =
        key === "practice1" ? (practice1 ?? schedule?.[key]) : schedule?.[key];
      if (!start || !Number.isFinite(Date.parse(start))) return [];
      // A manually corrected FP1 must not retain the old source's end time.
      const end =
        key === "practice1" && start !== schedule?.practice1
          ? null
          : schedule?.ends?.[key];
      return [
        {
          key,
          code,
          name,
          kind,
          start,
          end: end && Date.parse(end) > Date.parse(start) ? end : null,
        },
      ];
    })
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
export function sessionState(session, now) {
  if (now < Date.parse(session.start)) return "upcoming";
  if (session.end && now < Date.parse(session.end)) return "scheduled";
  return session.end ? "past" : "started";
}
export function dayKey(value, timeZone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}
