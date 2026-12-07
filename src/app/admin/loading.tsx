export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-52 animate-pulse rounded-lg bg-white border border-[#E2E5DF]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-[#E2E5DF] bg-white"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-[#E2E5DF] bg-white" />
    </div>
  );
}
