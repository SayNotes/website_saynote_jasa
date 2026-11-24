export default function Loading() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 space-y-6 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-3 h-72 rounded-lg bg-zinc-900/70 border border-zinc-800/70" />
          <div className="lg:col-span-9 aspect-video rounded-lg bg-zinc-900/70 border border-zinc-800/70" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-xl bg-zinc-900/60 border border-zinc-800/60"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
