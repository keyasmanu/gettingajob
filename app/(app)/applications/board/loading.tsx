export default function BoardLoading() {
  return (
    <section aria-busy="true" aria-live="polite">
      <h1 className="text-2xl font-semibold">Board</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Loading your board…</p>
      <div className="mt-6 flex gap-4 overflow-hidden">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-64 w-72 shrink-0 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
          />
        ))}
      </div>
    </section>
  );
}
