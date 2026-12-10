export function assertCanUpload(status: string) {
  if (status === "frozen") throw new Error("This document set is frozen on the customer profile.");
}

export function assertCanDeleteSubmission(status: string) {
  if (status === "frozen") throw new Error("Frozen records stay on the customer profile. They cannot be deleted.");
}
