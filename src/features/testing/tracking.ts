export const TRACKING_STAGES = [
  ["trf_generated", "TRF generated"],
  ["sample_dispatched_by_customer", "Sample dispatched by customer to our facility"],
  ["received_at_facility", "Received at our facility"],
  ["dispatched_to_lab", "Dispatched to lab"],
  ["testing_started", "Testing started"],
  ["testing_in_progress", "Testing in progress"],
  ["draft_available", "Draft available"],
  ["draft_shared_with_customer", "Draft shared with customer"],
  ["draft_approved_by_customer", "Draft approved by customer"],
  ["report_printed", "Report printed"],
  ["report_uploaded", "Report uploaded"],
] as const;

export type TrackingStage = (typeof TRACKING_STAGES)[number][0];

export function stageLabel(stage: string) {
  return TRACKING_STAGES.find((item) => item[0] === stage)?.[1] ?? stage;
}

export function stageIndex(stage: string) {
  return TRACKING_STAGES.findIndex((item) => item[0] === stage);
}

export function nextStage(stage: string): TrackingStage | null {
  const index = stageIndex(stage);
  if (index < 0 || index >= TRACKING_STAGES.length - 1) return null;
  return TRACKING_STAGES[index + 1][0];
}

export function assertTransition(from: string, to: string, role: "admin" | "operations") {
  const start = stageIndex(from);
  const end = stageIndex(to);
  if (start < 0 || end < 0) throw new Error("Unknown testing stage.");
  const forward = end === start + 1;
  const back = role === "admin" && end === start - 1;
  if (!forward && !back) {
    throw new Error("Move the sample one stage at a time so the trail stays clear.");
  }
}
