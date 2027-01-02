export default function ApplicationDetailLoading() {
  return (
    <section aria-busy="true" aria-live="polite">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading the application…</p>
      <div className="mt-4 flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-16 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
          />
        ))}
      </div>
    </section>
  );
}
