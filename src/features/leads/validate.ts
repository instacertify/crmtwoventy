export function isIndia(country: string) {
  const value = country.trim().toLowerCase();
  return value === "india" || value === "in" || value === "bharat" || value === "republic of india";
}

export type PartyInput = {
  contactName: string;
  phone: string;
  companyName: string;
  country: string;
  city?: string | null;
  email?: string | null;
};

export function validateParty(input: PartyInput) {
  const errors: string[] = [];
  if (!input.contactName.trim()) errors.push("Name is required.");
  if (!input.companyName.trim()) errors.push("Company name is required.");
  if (input.phone.replace(/\D/g, "").length < 8) errors.push("Enter a phone number with at least 8 digits.");
  if (!input.country.trim()) errors.push("Country is required.");
  if (isIndia(input.country) && !input.city?.trim()) errors.push("City is required when the country is India.");
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.push("Email looks invalid.");
  return errors;
}

export function assertParty(input: PartyInput) {
  const errors = validateParty(input);
  if (errors.length) throw new Error(errors[0]);
}
