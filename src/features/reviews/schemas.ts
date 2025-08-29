import { z } from "zod";

/** Nombre: letras*/
const NAME_RE = /^[A-Za-zÀ-ÿ' -]+$/;

/** Title Case simple*/
function toTitleCase(s: string) {
  return s
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** Validador base
 */
const baseFeedback = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Mínimo 2 caracteres" })
    .max(60, { message: "Máximo 60 caracteres" })
    .regex(NAME_RE, { message: "Solo letras, espacios, apóstrofes y guiones" })
    .transform(toTitleCase),

  email: z
    .string()
    .trim()
    .email({ message: "Email inválido" })
    .transform((s) => s.toLowerCase()),

  rating: z
    .coerce.number() // <- sin opciones aquí
    .refine((n) => Number.isFinite(n), { message: "Calificación inválida" })
    .int({ message: "Debe ser un entero" })
    .min(1, { message: "Mínimo 1" })
    .max(5, { message: "Máximo 5" }),

  comment: z
    .string()
    .trim()
    .min(10, { message: "Mínimo 10 caracteres" })
    .max(500, { message: "Máximo 500 caracteres" })
    .refine((s) => /[A-Za-zÀ-ÿ]/.test(s), {
      message: "Escribe un comentario con texto",
    }),
});

/** Regla cruzada: si rating ≤ 2, exigir comentario más detallado (≥ 30) */
export const feedbackSchema = baseFeedback.superRefine((val, ctx) => {
  if (val.rating <= 2 && val.comment.length < 30) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["comment"],
      message:
        "Si puntúas con 1 o 2 estrellas, explica el problema (≥ 30 caracteres).",
    });
  }
});

export type FeedbackValues = z.infer<typeof feedbackSchema>;
