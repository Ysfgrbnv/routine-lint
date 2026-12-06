export type RoutineStep = { id: string; title: string; start: string; durationMinutes: number; days?: string[]; note?: string };
export type Routine = { name: string; timezone: string; steps: RoutineStep[] };
export type Issue = { code: "INVALID_TIME" | "INVALID_DURATION" | "DUPLICATE_ID" | "OVERLAP" | "MISSING_FIELD"; message: string; stepIds: string[] };
const clockPattern = /^(?:[01]\\d|2[0-3]):[0-5]\\d$/;
function minutesAfterMidnight(value: string): number | undefined {
  if (!clockPattern.test(value)) return undefined;
  const [hours, minutes] = value.split(":").map(Number); return hours * 60 + minutes;
}
function activeOn(step: RoutineStep, day: string): boolean { return step.days === undefined || step.days.length === 0 || step.days.includes(day); }
/** Return deterministic, human-readable issues without changing the supplied routine. */
export function validateRoutine(routine: Routine): Issue[] {
  const issues: Issue[] = []; const seen = new Set<string>();
  const valid = new Map<string, { start: number; end: number; days: string[] }>();
  if (!routine.name?.trim()) issues.push({ code: "MISSING_FIELD", message: "Routine name is required.", stepIds: [] });
  if (!routine.timezone?.trim()) issues.push({ code: "MISSING_FIELD", message: "Timezone is required so times are interpretable.", stepIds: [] });
  if (!Array.isArray(routine.steps)) return [...issues, { code: "MISSING_FIELD", message: "Steps must be an array.", stepIds: [] }];
  for (const [index, step] of routine.steps.entries()) {
    const fallback = `step-${index + 1}`; const id = typeof step?.id === "string" && step.id.trim() ? step.id : fallback;
    if (!step || typeof step !== "object") { issues.push({ code: "MISSING_FIELD", message: `${fallback}: step must be an object.`, stepIds: [fallback] }); continue; }
    if (!step.id?.trim() || !step.title?.trim()) issues.push({ code: "MISSING_FIELD", message: `${id}: id and title are required.`, stepIds: [id] });
    if (seen.has(id)) issues.push({ code: "DUPLICATE_ID", message: `Step id "${id}" is used more than once.`, stepIds: [id] }); seen.add(id);
    const start = minutesAfterMidnight(step.start);
    if (start === undefined) { issues.push({ code: "INVALID_TIME", message: `${id}: start must use 24-hour HH:MM format.`, stepIds: [id] }); continue; }
    if (!Number.isInteger(step.durationMinutes) || step.durationMinutes <= 0 || step.durationMinutes > 1440) { issues.push({ code: "INVALID_DURATION", message: `${id}: durationMinutes must be an integer from 1 to 1440.`, stepIds: [id] }); continue; }
    if (start + step.durationMinutes > 1440) { issues.push({ code: "INVALID_DURATION", message: `${id}: a step cannot extend past midnight; split it across days.`, stepIds: [id] }); continue; }
    const days = step.days?.length ? step.days : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    valid.set(id, { start, end: start + step.durationMinutes, days });
  }
  const entries = routine.steps.map((step, index) => ({ step, id: step?.id?.trim() || `step-${index + 1}`, times: valid.get(step?.id?.trim() || `step-${index + 1}`) }));
  for (let i = 0; i < entries.length; i++) {
    const left = entries[i]; if (!left.times) continue;
    for (let j = i + 1; j < entries.length; j++) {
      const right = entries[j]; if (!right.times) continue;
      const commonDay = left.times.days.find(day => activeOn(left.step, day) && activeOn(right.step, day));
      if (commonDay && left.times.start < right.times.end && right.times.start < left.times.end)
        issues.push({ code: "OVERLAP", message: `"${left.step.title}" overlaps "${right.step.title}" on ${commonDay}.`, stepIds: [left.id, right.id] });
    }
  }
  return issues;
}
