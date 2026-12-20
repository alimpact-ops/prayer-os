interface Props {
  progress: number;
  liveTime: string;
  nextLabel: string;
  countdown: string;
  subuhTime: string;
  maghribTime: string;
  isDark: boolean;
}

export function RadialDial({
  progress,
  liveTime,
  nextLabel,
  countdown,
  subuhTime,
  maghribTime,
  isDark,
}: Props) {
  const cx = 150;
  const cy = 148;
  const innerR = 96;
  const totalTicks = 56;
  const clamped = Math.max(0, Math.min(1, progress));
  const activeTicks = Math.round(clamped * totalTicks);
  const pRad = ((180 - clamped * 180) * Math.PI) / 180;
  const nx1 = cx + (innerR - 6) * Math.cos(pRad);
  const ny1 = cy - (innerR - 6) * Math.sin(pRad);
  const nx2 = cx + (innerR + 28) * Math.cos(pRad);
  const ny2 = cy - (innerR + 28) * Math.sin(pRad);

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[300px] h-[168px]">
        <svg viewBox="0 0 300 165" className="w-full h-full">
          {Array.from({ length: totalTicks + 1 }).map((_, i) => {
            const deg = 180 - (i / totalTicks) * 180;
            const rad = (deg * Math.PI) / 180;
            const outerR = innerR + (i % 7 === 0 ? 22 : 14);
            const x1 = cx + innerR * Math.cos(rad);
            const y1 = cy - innerR * Math.sin(rad);
            const x2 = cx + outerR * Math.cos(rad);
            const y2 = cy - outerR * Math.sin(rad);
            const stroke =
              i <= activeTicks
                ? isDark ? '#F4A97E' : '#0C213D'
                : isDark ? 'rgba(255,255,255,0.18)' : 'rgba(12,33,61,0.16)';
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={stroke}
                strokeWidth={i % 7 === 0 ? 2.4 : 1.6}
                strokeLinecap="round"
              />
            );
          })}
          <line
            x1={nx1} y1={ny1} x2={nx2} y2={ny2}
            stroke={isDark ? '#F4A97E' : '#0C213D'}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle
            cx={nx2} cy={ny2} r={5}
            fill={isDark ? '#F4A97E' : '#0C213D'}
            stroke={isDark ? '#0C213D' : '#FFFFFF'}
            strokeWidth={2}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-3 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-75">{nextLabel}</div>
          <div className="text-4xl font-extrabold font-mono tracking-tight leading-tight">{liveTime}</div>
          <div className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/70 dark:bg-white/10">
            {countdown}
          </div>
        </div>
      </div>

      <div className="w-full max-w-[300px] flex items-center justify-between text-xs mt-2 px-2">
        <div className="text-left">
          <div className="opacity-65 text-[10px] uppercase tracking-wider">Subuh</div>
          <div className="font-mono font-bold">{subuhTime}</div>
        </div>
        <div className="text-right">
          <div className="opacity-65 text-[10px] uppercase tracking-wider">Maghrib</div>
          <div className="font-mono font-bold">{maghribTime}</div>
        </div>
      </div>
    </div>
  );
}
