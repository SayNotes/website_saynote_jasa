export default function Loading() {
  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-0.5 bg-zinc-900 overflow-hidden">
      <div className="h-full w-1/2 bg-blue-500 animate-pulse" />
    </div>
  );
}
