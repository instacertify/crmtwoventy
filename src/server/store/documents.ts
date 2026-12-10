import { assertCanDeleteSubmission, assertCanUpload } from "@/features/documents/freeze";
import { publicDocumentRequest } from "@/features/portal/public-view";
import { all, get, run } from "@/server/db";
import { id, nowIso } from "@/server/format";
import { newToken } from "@/server/secrets";
import { removeUpload } from "@/server/files";
import { logActivity, nextSequence } from "./common";

export type RequirementRow = {
  id: string;
  service_id: string | null;
  name: string;
  description: string;
  required: number;
  created_at: string;
  service_name?: string | null;
};

export function listRequirements() {
  return all<RequirementRow>(
    `SELECT document_requirements.*, services.name AS service_name
     FROM document_requirements
     LEFT JOIN services ON services.id = document_requirements.service_id
     ORDER BY services.name, document_requirements.name`,
  );
}

export function addRequirement(input: { serviceId: string | null; name: string; description: string; required: boolean }) {
  if (!input.name.trim()) throw new Error("Document name is required.");
  const requirementId = id();
  run(
    "INSERT INTO document_requirements (id, service_id, name, description, required, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    [requirementId, input.serviceId, input.name.trim(), input.description.trim(), input.required ? 1 : 0, nowIso()],
  );
  return requirementId;
}

export type DocumentRequestRow = {
  id: string;
  number: string;
  customer_id: string;
  project_id: string | null;
  service_id: string | null;
  title: string;
  share_token: string;
  status: "open" | "frozen";
  frozen_at: string | null;
  frozen_by: string | null;
  created_at: string;
  company_name?: string;
};

export function createDocumentRequest(input: { customerId: string; projectId?: string | null; serviceId?: string | null; title: string; actorId: string; actorLabel: string }) {
  if (!input.title.trim()) throw new Error("Title is required.");
  const requestId = id();
  const number = nextSequence("document", "DOC");
  run(
    `INSERT INTO document_requests (
      id, number, customer_id, project_id, service_id, title, share_token, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', ?)`,
    [requestId, number, input.customerId, input.projectId ?? null, input.serviceId ?? null, input.title.trim(), newToken(), nowIso()],
  );
  logActivity({
    customerId: input.customerId,
    actorId: input.actorId,
    actorLabel: input.actorLabel,
    action: "documents.requested",
    entityType: "document_request",
    entityId: requestId,
    summary: `Asked the customer for documents on ${number}.`,
  });
  return requestId;
}

export function documentRequestsForCustomer(customerId: string) {
  return all<DocumentRequestRow>("SELECT * FROM document_requests WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export function getDocumentRequest(requestId: string) {
  return get<DocumentRequestRow>(
    `SELECT document_requests.*, customers.company_name
     FROM document_requests JOIN customers ON customers.id = document_requests.customer_id
     WHERE document_requests.id = ?`,
    [requestId],
  );
}

export function getDocumentRequestByToken(token: string) {
  return get<DocumentRequestRow>(
    `SELECT document_requests.*, customers.company_name
     FROM document_requests JOIN customers ON customers.id = document_requests.customer_id
     WHERE document_requests.share_token = ?`,
    [token],
  );
}

export type SubmissionRow = {
  id: string;
  request_id: string;
  requirement_id: string | null;
  label: string;
  file_path: string | null;
  original_name: string | null;
  uploaded_by: string;
  created_at: string;
};

export function submissions(requestId: string) {
  return all<SubmissionRow>("SELECT * FROM document_submissions WHERE request_id = ? ORDER BY created_at DESC", [requestId]);
}

export function addSubmission(input: { requestId: string; requirementId?: string | null; label: string; filePath: string; originalName: string; uploadedBy: string }) {
  const request = getDocumentRequest(input.requestId);
  if (!request) throw new Error("Document request not found.");
  assertCanUpload(request.status);
  run(
    `INSERT INTO document_submissions (id, request_id, requirement_id, label, file_path, original_name, uploaded_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id(), request.id, input.requirementId ?? null, input.label, input.filePath, input.originalName, input.uploadedBy, nowIso()],
  );
  logActivity({
    customerId: request.customer_id,
    actorLabel: input.uploadedBy === "customer" ? "Customer" : input.uploadedBy,
    action: "documents.uploaded",
    entityType: "document_request",
    entityId: request.id,
    summary: `Uploaded ${input.label} on ${request.number}.`,
  });
}

export function deleteSubmission(submissionId: string, actorLabel: string) {
  const submission = get<SubmissionRow>("SELECT * FROM document_submissions WHERE id = ?", [submissionId]);
  if (!submission) throw new Error("Upload not found.");
  const request = getDocumentRequest(submission.request_id);
  if (!request) throw new Error("Document request not found.");
  assertCanDeleteSubmission(request.status);
  removeUpload(submission.file_path);
  run("DELETE FROM document_submissions WHERE id = ?", [submissionId]);
  logActivity({
    customerId: request.customer_id,
    actorLabel,
    action: "documents.deleted",
    entityType: "document_request",
    entityId: request.id,
    summary: `Removed ${submission.label} so it can be uploaded again.`,
  });
}

export function freezeDocumentRequest(requestId: string, actorId: string, actorLabel: string) {
  const request = getDocumentRequest(requestId);
  if (!request) throw new Error("Document request not found.");
  if (request.status === "frozen") return;
  run("UPDATE document_requests SET status = 'frozen', frozen_at = ?, frozen_by = ? WHERE id = ?", [nowIso(), actorId, requestId]);
  logActivity({
    customerId: request.customer_id,
    actorId,
    actorLabel,
    action: "documents.frozen",
    entityType: "document_request",
    entityId: requestId,
    summary: `Froze ${request.number} on the customer profile.`,
  });
}

export function documentPortal(request: DocumentRequestRow) {
  const requirements = request.service_id
    ? all<RequirementRow>("SELECT * FROM document_requirements WHERE service_id = ? OR service_id IS NULL ORDER BY name", [request.service_id])
    : all<RequirementRow>("SELECT * FROM document_requirements ORDER BY name");
  const files = submissions(request.id);
  const items = requirements.map((requirement) => {
    const file = files.find((item) => item.requirement_id === requirement.id);
    return {
      id: requirement.id,
      requirementId: requirement.id,
      label: requirement.name,
      description: requirement.description,
      required: requirement.required === 1,
      fileName: file?.original_name ?? null,
    };
  });
  const extras = files.filter((file) => !file.requirement_id).map((file) => ({
    id: file.id,
    requirementId: null,
    label: file.label,
    description: "",
    required: false,
    fileName: file.original_name,
  }));
  return publicDocumentRequest({
    number: request.number,
    title: request.title,
    companyName: request.company_name ?? "",
    status: request.status,
    items: [...items, ...extras],
  });
}

export function getSubmission(submissionId: string) {
  return get<SubmissionRow>("SELECT * FROM document_submissions WHERE id = ?", [submissionId]);
}
