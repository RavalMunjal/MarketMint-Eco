export default function ProductsLoading() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-56 animate-pulse rounded-lg bg-white border border-[#E2E5DF]" />
      <div className="h-14 w-full animate-pulse rounded-xl bg-white border border-[#E2E5DF]" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-80 animate-pulse rounded-xl border border-[#E2E5DF] bg-white"
          />
        ))}
      </div>
    </div>
  );
}
