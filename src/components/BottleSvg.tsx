import { useId } from "react";

type Props = {
  level?: number; // 0–1 water fill
  color?: string; // body colour
  screen?: string; // text on the lid touchscreen
  className?: string;
};

// Placeholder product illustration until real renders/photos exist.
export function BottleSvg({ level = 0.7, color = "var(--color-fg)", screen, className }: Props) {
  const clip = useId();
  const top = 70;
  const height = 230;
  const waterY = top + height * (1 - Math.max(0, Math.min(1, level)));

  return (
    <svg viewBox="0 0 120 320" className={className} role="img" aria-label={`Bottle ${Math.round(level * 100)}% full`}>
      <defs>
        <clipPath id={clip}>
          <rect x="14" y={top} width="92" height={height} rx="22" />
        </clipPath>
      </defs>
      {/* lid with touchscreen */}
      <rect x="22" y="8" width="76" height="54" rx="14" fill={color} />
      <rect x="32" y="18" width="56" height="34" rx="8" fill="#0b1220" />
      {screen && (
        <text x="60" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-water)">
          {screen}
        </text>
      )}
      {/* body */}
      <rect x="14" y={top} width="92" height={height} rx="22" fill={color} opacity="0.18" />
      <g clipPath={`url(#${clip})`}>
        <rect
          x="0"
          y={waterY}
          width="120"
          height={top + height - waterY}
          fill="var(--color-water)"
          style={{ transition: "y 0.6s ease, height 0.6s ease" }}
        />
      </g>
      <rect x="14" y={top} width="92" height={height} rx="22" fill="none" stroke={color} strokeWidth="3" />
    </svg>
  );
}
