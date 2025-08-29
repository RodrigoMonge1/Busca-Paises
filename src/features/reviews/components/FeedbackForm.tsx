import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { feedbackSchema, type FeedbackValues } from "../schemas";
import { useCreateFeedbackMutation } from "../api";
import { buildCreatePayload } from "../utils";

export default function FeedbackForm({
  countryCode,
  countryName,
}: {
  countryCode: string;
  countryName: string;
}) {
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [createFeedback, { isLoading }] = useCreateFeedbackMutation();

  const resolver = zodResolver(feedbackSchema) as unknown as Resolver<FeedbackValues>;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackValues>({
    resolver,
    defaultValues: { rating: 5 },
  });

  const onSubmit = async (values: FeedbackValues) => {
    const { payload, countryCode: cc } = buildCreatePayload(values, countryCode);
    try {
      const res = await createFeedback({ ...payload, countryCode: cc }).unwrap();
      setCreatedId(res.id);
      reset({ name: "", email: "", rating: 5, comment: "" });
    } catch (e: any) {
      // Mensaje legible desde RTK Query
      const msg =
        e?.data?.message ||
        e?.error ||
        "No se pudo enviar la reseña. Inténtalo nuevamente.";
      setError("root", { type: "server", message: msg });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <label className="block text-sm font-medium">Nombre</label>
        <input className="input mt-1" {...register("name")} placeholder="Tu nombre" maxLength={60} />
        {errors.name?.message && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Email</label>
        <input className="input mt-1" {...register("email")} placeholder="correo@ejemplo.com" maxLength={120} inputMode="email" />
        {errors.email?.message && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">Calificación (1–5)</label>
        <input type="number" min={1} max={5} className="input mt-1" {...register("rating", { valueAsNumber: true })} />
        {errors.rating?.message && <p className="mt-1 text-sm text-red-600">{errors.rating.message}</p>}
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium">Comentario</label>
        <textarea className="input mt-1 h-28" {...register("comment")} placeholder={`¿Qué te parece ${countryName}?`} maxLength={500} />
        {errors.comment?.message && <p className="mt-1 text-sm text-red-600">{errors.comment.message}</p>}
      </div>

      {/* Error raíz de envío */}
      {errors.root?.message && (
        <div className="md:col-span-2">
          <p className="text-sm text-red-600">{errors.root.message}</p>
        </div>
      )}

      <div className="md:col-span-2 flex items-center gap-3">
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="btn btn-primary disabled:opacity-50"
        >
          {isLoading || isSubmitting ? "Enviando…" : "Enviar reseña"}
        </button>
        {createdId && (
          <span className="text-sm text-slate-600">Enviado (id: {createdId})</span>
        )}
      </div>
    </form>
  );
}