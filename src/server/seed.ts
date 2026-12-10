import fs from "fs";
import path from "path";
import { appEnv, databasePath } from "@/server/env";
import { get } from "@/server/db";
import { addDays, todayKolkata } from "@/server/format";
import {
  addDriveItem,
  addRequirement,
  addTemplateLine,
  addWorkLog,
  advanceTestRequest,
  convertQuoteToProjects,
  createApiKey,
  createCustomer,
  createLab,
  createLead,
  createOffer,
  createQuote,
  createService,
  createSource,
  createStandard,
  createTestRequest,
  createUser,
  decideQuote,
  ensureCurrencies,
  fetchWeeklyRates,
  findSourceBySlug,
  findUserByEmail,
  getProject,
  getQuote,
  listServices,
  raiseInvoice,
  roomForProject,
  saveRate,
  saveTemplate,
  shareQuote,
  suggestLabs,
} from "@/server/store";

export async function seed() {
  if (appEnv() === "production") throw new Error("Refusing to seed production.");
  if (appEnv() === "staging" && process.env.SEED_CONFIRM !== "yes") {
    throw new Error("Set SEED_CONFIRM=yes to seed staging.");
  }
  if (get("SELECT id FROM users LIMIT 1")) {
    console.log("Database already has users. Seed left it unchanged.");
    return;
  }
  const adminId = createUser({
    name: "Aditi Shah",
    email: "admin@instacertify.test",
    password: "Instacertify-Admin-1",
    role: "admin",
    canDownload: true,
  });
  const opsId = createUser({
    name: "Rohan Mehta",
    email: "ops@instacertify.test",
    password: "Instacertify-Ops-1",
    role: "operations",
    canDownload: false,
  });
  ensureCurrencies();
  try {
    await fetchWeeklyRates();
  } catch {
    const fallback: Record<string, number> = { USD: 84, EUR: 92, GBP: 108, AED: 23, SGD: 63, CNY: 12 };
    for (const [currency, rate] of Object.entries(fallback)) saveRate(currency, rate, "seed-fallback");
  }
  const sources = [
    ["Website", "website"],
    ["IndiaMART", "indiamart"],
    ["Google Ads", "google_ads"],
    ["Google search", "google_search"],
    ["Phone call", "phone_call"],
    ["Consultant", "consultant"],
  ] as const;
  for (const [name, kind] of sources) createSource(name, kind);
  const serviceNames: { name: string; category: "certification" | "testing" | "consulting" | "registration" }[] = [
    { name: "BIS CRS Registration", category: "certification" },
    { name: "BIS ISI Mark", category: "certification" },
    { name: "BIS FMCS", category: "certification" },
    { name: "WPC ETA Approval", category: "certification" },
    { name: "TEC MTCTE", category: "certification" },
    { name: "BEE Star Labelling", category: "certification" },
    { name: "CDSCO Cosmetics", category: "certification" },
    { name: "CE Marking", category: "certification" },
    { name: "Product testing", category: "testing" },
    { name: "Authorised Indian Representative", category: "consulting" },
    { name: "EPR E-waste", category: "registration" },
  ];
  for (const service of serviceNames) createService(service);
  const bis = listServices().find((service) => service.name === "BIS CRS Registration");
  for (const item of [
    ["Product technical specification", "Model list, ratings and a short product description."],
    ["Circuit diagram", "Schematic for the model under test."],
    ["Bill of materials", "Critical components with ratings."],
    ["Business registration", "Certificate of incorporation or the equivalent."],
    ["Label artwork", "The marking you intend to print on the product."],
  ]) {
    addRequirement({ serviceId: bis?.id ?? null, name: item[0], description: item[1], required: true });
  }
  const standardId = createStandard({
    code: "IS 13252 (Part 1)",
    name: "Information technology equipment safety",
    body: "BIS",
  });
  createStandard({ code: "CISPR 32", name: "Electromagnetic emissions", body: "IEC" });
  const bharat = createLab({ name: "Bharat Test House", country: "India", city: "Gurugram", contact: "samples@example.test" });
  const surya = createLab({ name: "Surya Compliance Lab", country: "India", city: "Bengaluru", contact: "desk@example.test" });
  const harbour = createLab({ name: "Harbour Test Lab", country: "China", city: "Shenzhen", contact: "lab@example.test" });
  createOffer({ labId: surya, standardId, testName: "Safety", purchasePrice: 28000, currency: "INR", tatDays: 12 });
  createOffer({ labId: bharat, standardId, testName: "Safety", purchasePrice: 24500, currency: "INR", tatDays: 15 });
  createOffer({ labId: harbour, standardId, testName: "Safety", purchasePrice: 420, currency: "USD", tatDays: 10 });
  const templateId = saveTemplate({
    name: "BIS CRS — electronics",
    category: "certification",
    intro: "Thank you for asking Instacertify to handle BIS CRS registration. Professional fees, government fees and laboratory testing are quoted separately, and nothing starts until you approve this quotation.",
    terms: "Valid for 15 days.\nWork starts only after you approve.\nGovernment fees follow the current BIS schedule.\nThe laboratory is booked after the sample details are confirmed.\nGST applies as shown on each line.",
    bankDetails: "Account name: Instacertify\nReplace the bank, account number and IFSC in the quotation library before sharing.\nThis block is a sample, not a live account.",
    validityDays: 15,
    defaultTaxPercent: 18,
  });
  addTemplateLine(templateId, {
    feeType: "professional",
    serviceId: bis?.id ?? null,
    description: "BIS CRS application handling, including the authorised Indian representative",
    standardCode: "IS 13252 (Part 1)",
    sac: "9983",
    quantity: 1,
    rate: 35000,
    currency: "INR",
    taxPercent: 18,
  });
  addTemplateLine(templateId, {
    feeType: "government",
    serviceId: bis?.id ?? null,
    description: "BIS application, annual and processing fees",
    standardCode: null,
    sac: null,
    quantity: 1,
    rate: 27000,
    currency: "INR",
    taxPercent: 0,
  });
  addTemplateLine(templateId, {
    feeType: "testing",
    serviceId: null,
    description: "Safety test at the allocated lab",
    standardCode: "IS 13252 (Part 1)",
    sac: "9983",
    quantity: 1,
    rate: 420,
    currency: "USD",
    taxPercent: 18,
  });
  const indiaMart = findSourceBySlug("indiamart");
  const website = findSourceBySlug("website");
  if (!indiaMart || !website) throw new Error("Sources were not created.");
  const admin = findUserByEmail("admin@instacertify.test");
  const leadId = createLead({
    source: indiaMart,
    service: bis,
    contactName: "Meera Iyer",
    phone: "+91 98100 11223",
    email: "meera@aurora.example",
    companyName: "Aurora Electronics Pvt Ltd",
    country: "India",
    city: "Gurugram",
    message: "Bluetooth speaker, BIS CRS for India.",
    ownerId: opsId,
  });
  const customerId = createCustomer({
    companyName: "Aurora Electronics Pvt Ltd",
    contactName: "Meera Iyer",
    phone: "+91 98100 11223",
    email: "meera@aurora.example",
    country: "India",
    city: "Gurugram",
    gstin: "06AAAAA0000A1Z5",
    billingAddress: "Plot 12, Udyog Vihar, Gurugram, Haryana",
    leadId,
    actorId: adminId,
    actorLabel: admin?.name ?? "Admin",
  });
  createLead({
    source: website,
    contactName: "Arjun Das",
    phone: "+91 99000 22110",
    companyName: "Nova Lighting",
    country: "India",
    city: "Noida",
    message: "Street light, need the standard confirmed.",
    ownerId: opsId,
  });
  const quoteId = createQuote({
    customerId,
    templateId,
    title: "BIS CRS for the Aurora speaker",
    presentationCurrency: "INR",
    actorId: adminId,
    actorLabel: admin?.name ?? "Admin",
  });
  shareQuote(quoteId, adminId, admin?.name ?? "Admin");
  const shared = getQuote(quoteId);
  if (!shared?.share_token) throw new Error("Share token missing.");
  decideQuote(shared.share_token, "approved", "Approved. Please start the testing.");
  const projectIds = convertQuoteToProjects(quoteId, adminId, admin?.name ?? "Admin");
  const consulting = projectIds.map((projectId) => getProject(projectId)).find((project) => project?.category === "consulting");
  if (consulting) {
    const room = roomForProject(consulting.id);
    if (room) addWorkLog(room.id, opsId, "Rohan Mehta", "Checked the label artwork and listed the documents still missing.");
  }
  addDriveItem({
    customerId,
    kind: "credential",
    name: "WPC portal login",
    notes: "Sample credential for the renewal reminder.",
    secret: "portal-sample-not-a-real-password",
    renewalOn: addDays(todayKolkata(), 20),
    actorId: opsId,
    actorLabel: "Rohan Mehta",
  });
  const ranked = suggestLabs(standardId, "Safety");
  const best = ranked.find((offer) => offer.best);
  if (!best) throw new Error("No lab suggestion.");
  const testingProject = projectIds.map((projectId) => getProject(projectId)).find((project) => project?.category === "testing");
  const requestId = createTestRequest({
    customerId,
    projectId: testingProject?.id,
    offerId: best.id,
    soldPrice: 40000,
    soldCurrency: "INR",
    productName: "Aurora Mini Speaker",
    productModel: "AM-210",
    brand: "Aurora",
    manufacturer: "Aurora Electronics",
    countryOfOrigin: "China",
    quantity: "2 samples",
    actorId: opsId,
    actorLabel: "Rohan Mehta",
  });
  advanceTestRequest({
    requestId,
    to: "sample_dispatched_by_customer",
    note: "Customer handed the sample to the Gurugram desk.",
    role: "operations",
    actorId: opsId,
    actorLabel: "Rohan Mehta",
  });
  raiseInvoice(quoteId, adminId, admin?.name ?? "Admin");
  const rawKey = createApiKey("Instacertify website", website.id);
  const folder = path.dirname(databasePath());
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "inbound-api-key.txt"), `${rawKey}\n`, { mode: 0o600 });
  console.log(`Seeded ${appEnv()}. API key file: ${path.join(folder, "inbound-api-key.txt")}`);
  console.log("Admin: admin@instacertify.test / Instacertify-Admin-1");
  console.log("Operations: ops@instacertify.test / Instacertify-Ops-1");
}
