export default function ErrorAlert({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card border border-red-200 bg-red-50">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-red-700">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn btn-ghost">
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
}
