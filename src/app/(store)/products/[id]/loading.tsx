export default function ProductDetailLoading() {
  return (
    <div className="space-y-8">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-white border border-[#E2E5DF]" />
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#E2E5DF] bg-white p-6 lg:grid-cols-12">
        <div className="aspect-square animate-pulse rounded-xl bg-[#F6F4EE] lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <div className="h-6 w-40 animate-pulse rounded bg-[#F6F4EE]" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-[#F6F4EE]" />
          <div className="h-24 w-full animate-pulse rounded bg-[#F6F4EE]" />
          <div className="h-12 w-full animate-pulse rounded bg-[#F6F4EE]" />
        </div>
      </div>
    </div>
  );
}
