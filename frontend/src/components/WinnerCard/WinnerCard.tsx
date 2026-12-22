import type { WinnerData } from "../../data/winnersData";

export type Winner = WinnerData;

export type WinnerCardProps = {
  winner: Winner;
  width?: string;
  className?: string;
};

const moneyFormatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: "AED",
  maximumFractionDigits: 0,
});

const formatDate = (value: Date | string) => {
  const date = new Date(value);

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export function WinnerCard({
  winner,
  width = "clamp(260px, 30vw, 320px)",
  className = "",
}: WinnerCardProps) {
  return (
    <article
      className={`min-w-0 shrink-0 ${className}`.trim()}
      style={{ width, flexBasis: width }}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-[22px] border border-[#F3D9E4] bg-paper shadow-[0_10px_30px_rgba(255,45,120,0.12)]">
        <div className="border-b-2 border-[#F3D9E4] bg-[#fff0f5] p-3">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex border border-[#F3D9E4] bg-[linear-gradient(135deg,#FF2D78,#FF7AB6)] px-2 py-1 text-[10px] font-black tracking-[0.12em] text-ink">
              Winner
            </span>
            <span className="font-display text-lg text-ink">
              {winner.id}
            </span>
          </div>

          <img
            src={winner.image}
            alt={winner.name}
            className="h-56 w-full rounded-[18px] border border-[#F3D9E4] object-cover select-none"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between space-y-3 bg-paper p-4">
          <div className="flex min-h-[3.75rem] items-center justify-between gap-3 border-b-2 border-[#F3D9E4] pb-2">
            <span className="font-display text-xl leading-none text-ink">
              {winner.name}
            </span>
            <span className="font-display text-xl leading-none text-pink">
              {moneyFormatter.format(winner.cash)}
            </span>
          </div>

          <div className="space-y-1 text-[0.8rem] font-bold text-ink/80">
            <p>Entry no: {winner.entry_no}</p>
            <p>Announced: {formatDate(winner.announced_on)}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default WinnerCard;
