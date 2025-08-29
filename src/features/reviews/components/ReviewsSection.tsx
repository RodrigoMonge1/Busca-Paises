import { useState } from "react";
import {
  useListReviewsByCountryQuery,
  useDeleteReviewMutation,
  useUpdateReviewMutation,
} from "../api";
import { parsePost } from "../utils";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { feedbackSchema, type FeedbackValues as FormValues } from "../schemas";
import ErrorAlert from "../../../common/ui/ErrorAlert";

export default function ReviewsSection({
  countryCode,
  countryName,
}: { countryCode: string; countryName: string }) {
  const { data, isLoading, isError, refetch } = useListReviewsByCountryQuery(countryCode);
  const [del, { isLoading: deleting }] = useDeleteReviewMutation();
  const [update, { isLoading: updating }] = useUpdateReviewMutation();

  const [editing, setEditing] = useState<null | ReturnType<typeof parsePost>>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openEdit = (p: ReturnType<typeof parsePost>) => setEditing(p);
  const closeEdit = () => setEditing(null);

  const onDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta reseña?")) return;
    try {
      await del({ id, countryCode }).unwrap();
      setToast("Reseña eliminada");
    } catch {
      setToast("No se pudo eliminar");
    }
  };

  return (
    <section className="mt-6 card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Reseñas de {countryName}</h2>
      </div>

      {isLoading && <div className="h-24 animate-pulse rounded-xl bg-slate-100" />}

      {isError && (
        <ErrorAlert message="No se pudieron cargar las reseñas." onRetry={() => refetch()} />
      )}

      {!isLoading && !isError && data && data.length > 0 ? (
        <ul className="space-y-3">
          {data.map((p) => {
            const r = parsePost(p);
            return (
              <li key={p.id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{r.name}</span>
                      <span className="text-xs text-slate-500">({r.email || "s/e"})</span>
                      <span className="chip">{`★`.repeat(r.rating) || "—"}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">{r.comment || "—"}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button className="btn btn-ghost" onClick={() => openEdit(r)} disabled={updating}>
                      Editar
                    </button>
                    <button className="btn btn-ghost" onClick={() => onDelete(r.id)} disabled={deleting}>
                      Eliminar
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {!isLoading && !isError && (!data || data.length === 0) && (
        <p className="text-sm text-slate-600">Aún no hay reseñas para este país.</p>
      )}

      {editing && (
        <EditModal
          initial={editing}
          onClose={closeEdit}
          onSave={async (v) => {
            const title = `[${countryCode}] ${v.name}`;
            const body = `${"★".repeat(v.rating)} - ${v.comment}\n(${v.email})`;
            try {
              await update({ id: editing.id, data: { title, body, userId: 1 }, countryCode }).unwrap();
              setToast("Reseña actualizada");
              closeEdit();
            } catch (e) {
              setToast("No se pudo actualizar");
              // Propaga para que el modal muestre el error raíz
              throw e;
            }
          }}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 rounded-xl bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
          <button className="ml-3 text-slate-300" onClick={() => setToast(null)}>✕</button>
        </div>
      )}
    </section>
  );
}

function EditModal({
  initial,
  onClose,
  onSave,
}: {
  initial: ReturnType<typeof parsePost>;
  onClose: () => void;
  onSave: (v: FormValues) => Promise<void>;
}) {
  const resolver = zodResolver(feedbackSchema) as unknown as Resolver<FormValues>;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver,
    defaultValues: {
      name: initial.name,
      email: initial.email || "",
      rating: initial.rating || 5,
      comment: initial.comment || "",
    },
  });

  const submit = handleSubmit(async (v) => {
    try {
      await onSave(v);
    } catch (e: any) {
      const msg = e?.data?.message || e?.error || "No se pudo guardar la reseña.";
      setError("root", { type: "server", message: msg });
    }
  });

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
        <h3 className="text-lg font-semibold">Editar reseña</h3>
        <form onSubmit={submit} className="mt-3 space-y-3">
          <div>
            <label className="block text-sm font-medium">Nombre</label>
            <input className="input mt-1" {...register("name")} maxLength={60} />
            {errors.name?.message && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input className="input mt-1" {...register("email")} inputMode="email" maxLength={120} />
            {errors.email?.message && <p className="text-sm text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium">Calificación (1–5)</label>
            <input type="number" min={1} max={5} className="input mt-1" {...register("rating", { valueAsNumber: true })} />
            {errors.rating?.message && <p className="text-sm text-red-600">{errors.rating.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium">Comentario</label>
            <textarea className="input mt-1 h-28" {...register("comment")} maxLength={500} />
            {errors.comment?.message && <p className="text-sm text-red-600">{errors.comment.message}</p>}
          </div>

          {errors.root?.message && (
            <p className="text-sm text-red-600">{errors.root.message}</p>
          )}

          <div className="mt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="btn btn-ghost">Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
