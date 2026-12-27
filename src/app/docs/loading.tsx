export default function DocsLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[1480px] flex-1 animate-pulse">
      <div className="hidden lg:block w-64 shrink-0 border-r border-slate-900/10 dark:border-white/10 p-6 space-y-4">
        <div className="h-10 rounded-lg bg-slate-900/8 dark:bg-white/10" />
        <div className="space-y-2 pt-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-7 rounded-md bg-slate-900/6 dark:bg-white/8" />
          ))}
        </div>
      </div>
      <div className="flex-1 px-6 sm:px-10 py-10">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="h-10 w-2/3 rounded-lg bg-slate-900/10 dark:bg-white/10" />
          <div className="h-5 w-full rounded bg-slate-900/8 dark:bg-white/8" />
          <div className="h-5 w-5/6 rounded bg-slate-900/8 dark:bg-white/8" />
          <div className="h-44 rounded-2xl bg-slate-900/6 dark:bg-white/6" />
        </div>
      </div>
    </div>
  );
}
