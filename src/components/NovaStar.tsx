import { cn } from "@/lib/utils";

type NovaStarProps = {
  className?: string;
  jumping?: boolean;
  dancing?: boolean;
  rotation?: number;
  small?: boolean;
};

export function NovaStar({ className, jumping, dancing, rotation = 0, small }: NovaStarProps) {
  return (
    <div
      className={cn("nova-wrap", jumping && "is-jumping", dancing && "is-dancing", className)}
      style={{ transform: `rotate(${rotation}deg)` }}
      aria-label="Nova the star"
      role="img"
    >
      <svg
        viewBox="0 0 120 132"
        className={cn("nova-svg", small && "nova-svg--small")}
        aria-hidden="true"
      >
        <g className="nova-arms" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="5">
          <path d="M28 72 10 83" />
          <path d="m91 72 18-12" />
        </g>
        <g className="nova-legs" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="5">
          <path d="m48 108-3 15-10 3" />
          <path d="m72 108 4 15 10 2" />
        </g>
        <path
          className="nova-body"
          d="M60 5c4 0 7 3 9 7l11 24c1 3 4 5 7 5l26 3c9 1 12 12 5 18l-20 18c-2 2-3 5-3 8l6 26c2 9-7 15-15 11l-23-13c-3-2-6-2-9 0l-23 13c-8 4-17-2-15-11l6-26c1-3 0-6-3-8L12 62c-7-6-4-17 5-18l26-3c3 0 6-2 7-5l11-24c2-4 5-7 9-7Z"
          fill="currentColor"
          stroke="var(--ink)"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <g fill="var(--ink)">
          <ellipse cx="46" cy="66" rx="3.5" ry="5" />
          <ellipse cx="75" cy="66" rx="3.5" ry="5" />
        </g>
        <g fill="none" stroke="var(--ink)" strokeLinecap="round" strokeWidth="3">
          <path d="M52 79c5 6 12 6 17 0" />
        </g>
        <g className="nova-cheeks" fill="var(--coral)" opacity=".55">
          <ellipse cx="36" cy="77" rx="6" ry="3" />
          <ellipse cx="85" cy="77" rx="6" ry="3" />
        </g>
        <path d="m50 35 7-15" fill="none" stroke="var(--star-highlight)" strokeLinecap="round" strokeWidth="5" opacity=".8" />
      </svg>
    </div>
  );
}
