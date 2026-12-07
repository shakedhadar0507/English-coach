export default function Loading() {
  return (
    <div className="flex flex-col gap-4 pt-2" aria-busy="true" aria-live="polite">
      <div className="skeleton h-8 w-1/2" />
      <div className="grid grid-cols-3 gap-3"><div className="skeleton h-20" /><div className="skeleton h-20" /><div className="skeleton h-20" /></div>
      <div className="skeleton h-40" />
      <div className="skeleton h-24" />
      <div className="skeleton h-24" />
    </div>
  );
}
