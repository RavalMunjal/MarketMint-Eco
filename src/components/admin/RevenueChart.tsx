import { formatINR } from "@/lib/shipping";

interface SevenDayPoint {
  label: string;
  key: string;
  amount: number;
}

export function RevenueChart({ data }: { data: SevenDayPoint[] }) {
  const maxAbs = Math.max(
    1,
    ...data.map((point) => Math.abs(point.amount))
  );

  const hasAnyMovement = data.some((d) => d.amount !== 0);

  return (
    <div className="rounded-xl border border-[#E2E5DF] bg-white p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#183C32]">
            7-Day Net Revenue (IST)
          </h2>
          <p className="text-xs text-[#525e58]">
            Calculated from SALE and REFUND ledger entries
          </p>
        </div>
      </div>

      {!hasAnyMovement ? (
        <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-[#E2E5DF] bg-[#F6F4EE] p-4 text-center">
          <p className="text-xs text-[#525e58]">
            No revenue ledger entries recorded in the last 7 days.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-7 items-end gap-2 pt-4 h-48">
          {data.map((point) => {
            const heightPercent = Math.max(
              6,
              Math.round((Math.abs(point.amount) / maxAbs) * 100)
            );
            const isNegative = point.amount < 0;

            return (
              <div
                key={point.key}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[10px] font-medium text-[#525e58]">
                  {point.amount === 0 ? "₹0" : formatINR(point.amount)}
                </span>
                <div className="flex h-28 w-full items-end justify-center rounded-md bg-[#F6F4EE] p-1">
                  <div
                    style={{ height: `${point.amount === 0 ? 4 : heightPercent}%` }}
                    className={`w-full max-w-8 rounded-sm transition-all ${
                      point.amount === 0
                        ? "bg-[#E2E5DF]"
                        : isNegative
                          ? "bg-[#B42318]"
                          : "bg-[#183C32]"
                    }`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#202824]">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
