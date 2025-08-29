import type { CreateFeedbackInput, JPPost } from "./api";

export function buildCreatePayload(values: {
  name: string;
  email: string;
  rating: number;
  comment: string;
}, countryCode: string): { payload: CreateFeedbackInput; countryCode: string } {
  const title = `[${countryCode}] ${values.name}`;
  const body = `${"★".repeat(values.rating)} - ${values.comment}\n(${values.email})`;
  return { payload: { title, body, userId: 1 }, countryCode };
}

// CAMPOS DESDE UN JPPOST
export function parsePost(p: JPPost) {
  const cc = (p.title.match(/^\[(.+?)\]/)?.[1] ?? "").toUpperCase();
  const name = p.title.replace(/^\[.+?\]\s*/, "");
  const rating = (p.body.match(/★/g) || []).length;
  const comment = p.body.split("\n")[0].split(" - ").slice(1).join(" - ").trim();
  const email = (p.body.match(/\(([^)]+)\)\s*$/)?.[1] ?? "").trim();
  return { id: p.id, countryCode: cc, name, rating, comment, email, raw: p };
}
