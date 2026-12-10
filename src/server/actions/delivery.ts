"use server";

import { act, done, field, optional, staff } from "@/server/form";
import { saveUpload } from "@/server/files";
import {
  addDriveItem,
  addRequirement,
  addSubmission,
  addWorkLog,
  convertQuoteToProjects,
  createDocumentRequest,
  createLab,
  createOffer,
  createStandard,
  createTestRequest,
  deleteSubmission,
  freezeDocumentRequest,
  setProjectStatus,
  advanceTestRequest,
  updateProductInfo,
} from "@/server/store";
import type { TrackingStage } from "@/features/testing/tracking";

export async function convertQuoteAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    const user = await staff();
    const ids = convertQuoteToProjects(quoteId, user.id, user.name);
    done(`/projects/${ids[0]}`, "Project rooms are open on the customer profile.");
  });
}

export async function saveWork(form: FormData) {
  const projectId = field(form, "projectId");
  await act(`/projects/${projectId}`, async () => {
    const user = await staff();
    addWorkLog(field(form, "roomId"), user.id, user.name, field(form, "body"));
    done(`/projects/${projectId}`, "Work saved in the project room.");
  });
}

export async function saveProjectStatus(form: FormData) {
  const projectId = field(form, "projectId");
  await act(`/projects/${projectId}`, async () => {
    const user = await staff();
    setProjectStatus(projectId, field(form, "status") as "open" | "in_progress" | "completed", user.id, user.name);
    done(`/projects/${projectId}`, "Project status updated.");
  });
}

export async function saveDrive(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    const user = await staff();
    const kind = field(form, "kind") as "file" | "credential" | "document";
    let filePath: string | null = null;
    const file = form.get("file");
    if (file instanceof File && file.size > 0) {
      filePath = (await saveUpload(file, "drive")).stored;
    }
    addDriveItem({
      customerId,
      projectId: optional(form, "projectId"),
      kind,
      name: field(form, "name"),
      notes: optional(form, "notes"),
      secret: optional(form, "secret"),
      filePath,
      renewalOn: optional(form, "renewalOn"),
      actorId: user.id,
      actorLabel: user.name,
    });
    done(`/customers/${customerId}#drive`, "Saved on the customer drive.");
  });
}

export async function saveStandard(form: FormData) {
  await act("/testing", async () => {
    await staff();
    createStandard({ code: field(form, "code"), name: field(form, "name"), body: field(form, "body") });
    done("/testing", "Standard added.");
  });
}

export async function saveLab(form: FormData) {
  await act("/testing", async () => {
    await staff();
    createLab({ name: field(form, "name"), country: field(form, "country"), city: field(form, "city"), contact: field(form, "contact") });
    done("/testing", "Lab added.");
  });
}

export async function saveOffer(form: FormData) {
  await act("/testing", async () => {
    await staff();
    const { numberField } = await import("@/server/form");
    createOffer({
      labId: field(form, "labId"),
      standardId: field(form, "standardId"),
      testName: field(form, "testName"),
      purchasePrice: numberField(form, "purchasePrice"),
      currency: field(form, "currency") || "INR",
      tatDays: numberField(form, "tatDays"),
    });
    done("/testing", "Lab price added. The library will suggest the lower INR price.");
  });
}

export async function allocateTest(form: FormData) {
  await act("/testing/requests/new", async () => {
    const user = await staff();
    const { numberField } = await import("@/server/form");
    const requestId = createTestRequest({
      customerId: field(form, "customerId"),
      projectId: optional(form, "projectId"),
      offerId: field(form, "offerId"),
      soldPrice: numberField(form, "soldPrice"),
      soldCurrency: field(form, "soldCurrency") || "INR",
      productName: optional(form, "productName"),
      productModel: optional(form, "productModel"),
      brand: optional(form, "brand"),
      manufacturer: optional(form, "manufacturer"),
      countryOfOrigin: optional(form, "countryOfOrigin"),
      quantity: optional(form, "quantity"),
      sampleNotes: optional(form, "sampleNotes"),
      actorId: user.id,
      actorLabel: user.name,
    });
    done(`/testing/requests/${requestId}`, "Test request generated.");
  });
}

export async function saveProduct(form: FormData) {
  const requestId = field(form, "requestId");
  await act(`/testing/requests/${requestId}`, async () => {
    const user = await staff();
    updateProductInfo(
      requestId,
      {
        productName: optional(form, "productName"),
        productModel: optional(form, "productModel"),
        brand: optional(form, "brand"),
        manufacturer: optional(form, "manufacturer"),
        countryOfOrigin: optional(form, "countryOfOrigin"),
        quantity: optional(form, "quantity"),
        sampleNotes: optional(form, "sampleNotes"),
      },
      user.name,
    );
    done(`/testing/requests/${requestId}`, "Product details saved.");
  });
}

export async function moveSample(form: FormData) {
  const requestId = field(form, "requestId");
  await act(`/testing/requests/${requestId}`, async () => {
    const user = await staff();
    let reportFile: string | null = null;
    const file = form.get("reportFile");
    if (file instanceof File && file.size > 0) reportFile = (await saveUpload(file, "report")).stored;
    advanceTestRequest({
      requestId,
      to: field(form, "to") as TrackingStage,
      note: optional(form, "note") ?? undefined,
      role: user.role,
      actorId: user.id,
      actorLabel: user.name,
      reportNumber: optional(form, "reportNumber") ?? undefined,
      reportFile,
    });
    done(`/testing/requests/${requestId}`, "Tracking updated.");
  });
}

export async function submitProductLink(form: FormData) {
  const token = field(form, "token");
  await act(`/collect/${token}`, async () => {
    const { getTestRequestByToken } = await import("@/server/store");
    const request = getTestRequestByToken(token);
    if (!request) throw new Error("This link is not valid.");
    updateProductInfo(
      request.id,
      {
        productName: optional(form, "productName"),
        productModel: optional(form, "productModel"),
        brand: optional(form, "brand"),
        manufacturer: optional(form, "manufacturer"),
        countryOfOrigin: optional(form, "countryOfOrigin"),
        quantity: optional(form, "quantity"),
        sampleNotes: optional(form, "sampleNotes"),
      },
      "Customer",
    );
    done(`/collect/${token}`, "Product details received. Pricing stays with Instacertify.");
  });
}

export async function saveRequirement(form: FormData) {
  await act("/documents", async () => {
    await staff();
    addRequirement({
      serviceId: optional(form, "serviceId"),
      name: field(form, "name"),
      description: field(form, "description"),
      required: form.get("required") === "on",
    });
    done("/documents", "Requirement added to the library.");
  });
}

export async function requestDocuments(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    const user = await staff();
    const requestId = createDocumentRequest({
      customerId,
      projectId: optional(form, "projectId"),
      serviceId: optional(form, "serviceId"),
      title: field(form, "title"),
      actorId: user.id,
      actorLabel: user.name,
    });
    const { getDocumentRequest, appUrl } = await loadLink();
    const request = getDocumentRequest(requestId);
    done(`/customers/${customerId}?doc=${encodeURIComponent(`${appUrl()}/docs/${request?.share_token}`)}`, "Customer document link is ready.");
  });
}

async function loadLink() {
  const store = await import("@/server/store");
  const { appUrl } = await import("@/server/env");
  return { getDocumentRequest: store.getDocumentRequest, appUrl };
}

export async function uploadCustomerDocument(form: FormData) {
  const token = field(form, "token");
  await act(`/docs/${token}`, async () => {
    const { getDocumentRequestByToken } = await import("@/server/store");
    const request = getDocumentRequestByToken(token);
    if (!request) throw new Error("This link is not valid.");
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Choose a file to upload.");
    const saved = await saveUpload(file, "doc");
    addSubmission({
      requestId: request.id,
      requirementId: optional(form, "requirementId"),
      label: field(form, "label") || saved.originalName,
      filePath: saved.stored,
      originalName: saved.originalName,
      uploadedBy: "customer",
    });
    done(`/docs/${token}`, "File received.");
  });
}

export async function removeSubmission(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    const user = await staff();
    deleteSubmission(field(form, "submissionId"), user.name);
    done(`/customers/${customerId}#documents`, "Upload removed. Ask the customer to send it again.");
  });
}

export async function freezeDocuments(form: FormData) {
  const customerId = field(form, "customerId");
  await act(`/customers/${customerId}`, async () => {
    const user = await staff();
    freezeDocumentRequest(field(form, "requestId"), user.id, user.name);
    done(`/customers/${customerId}#documents`, "Document set frozen on the customer profile.");
  });
}

export async function raiseInvoiceAction(form: FormData) {
  const quoteId = field(form, "quoteId");
  await act(`/quotations/${quoteId}`, async () => {
    const user = await staff();
    const { raiseInvoice } = await import("@/server/store");
    raiseInvoice(quoteId, user.id, user.name);
    done("/finance", "Invoice recorded in receivables.");
  });
}

export async function recordPaymentAction(form: FormData) {
  await act("/finance", async () => {
    const user = await staff();
    const { numberField } = await import("@/server/form");
    const { recordPayment } = await import("@/server/store");
    recordPayment(field(form, "receivableId"), numberField(form, "amount"), user.id, user.name);
    done("/finance", "Collection recorded.");
  });
}

export async function checkInstacertify() {
  await act("/integrations", async () => {
    await staff();
    const { testInstacertifyConnection } = await import("@/server/store");
    const result = await testInstacertifyConnection();
    done("/integrations", result.message);
  });
}

export async function saveUser(form: FormData) {
  await act("/users", async () => {
    const user = await staff();
    const { assertAdmin } = await import("@/features/auth/permissions");
    const { createUser } = await import("@/server/store");
    assertAdmin(user);
    createUser({
      name: field(form, "name"),
      email: field(form, "email"),
      password: String(form.get("password") ?? ""),
      role: field(form, "role") === "admin" ? "admin" : "operations",
      canDownload: form.get("canDownload") === "on",
    });
    done("/users", "User added. Share the password with them directly.");
  });
}

export async function toggleDownload(form: FormData) {
  await act("/users", async () => {
    const user = await staff();
    const { setUserDownload } = await import("@/server/store");
    setUserDownload(user, field(form, "userId"), form.get("canDownload") === "on");
    done("/users", "Download permission updated.");
  });
}

export async function toggleActive(form: FormData) {
  await act("/users", async () => {
    const user = await staff();
    const { setUserActive } = await import("@/server/store");
    setUserActive(user, field(form, "userId"), form.get("active") === "on");
    done("/users", "User updated.");
  });
}
