/** Placeholder shown for a moment while a Bible or passage page streams in. */
export function ReaderSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-4 pt-10 sm:px-6 sm:pt-14" aria-hidden>
      <div className="bg-muted mb-6 h-4 w-40 rounded" />
      <div className="bg-muted h-10 w-64 rounded" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="bg-muted h-5 rounded" />
        ))}
      </div>
    </div>
  );
}
