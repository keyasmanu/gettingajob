export default function ApplicationsLoading() {
  return (
    <section aria-busy="true" aria-live="polite">
      <h1 className="text-2xl font-semibold">Applications</h1>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Loading your applications…</p>
      <div className="mt-6 flex flex-col gap-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100/60 dark:border-zinc-800 dark:bg-zinc-900/60"
          />
        ))}
      </div>
    </section>
  );
}
