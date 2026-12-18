const BAR_WIDTHS = [3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 3, 1, 2];

export default function PromoCodeBarcode({ code, compact = false }) {
  return (
    <div className={`flex items-center justify-center ${compact ? 'gap-1 px-1 py-1' : 'gap-1.5 px-2.5 py-3'}`}>
      <span className={`font-mono font-bold tracking-widest text-slate-400 uppercase [writing-mode:vertical-rl] rotate-180 ${compact ? 'text-[7px]' : 'text-[8px]'}`}>
        {code}
      </span>
      <div className={`flex flex-col items-center ${compact ? 'w-5 gap-[1px]' : 'w-8 gap-[1.5px]'}`} aria-hidden="true">
        {BAR_WIDTHS.map((width, index) => (
          <div
            key={`${code}-bar-${index}`}
            className="bg-black w-full"
            style={{ height: `${(width * (compact ? 1 : 1.5)).toFixed(1)}px` }}
          />
        ))}
      </div>
    </div>
  );
}