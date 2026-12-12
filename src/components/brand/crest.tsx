import { cn } from "@/lib/utils";

export function Crest({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Majhi Institution crest"
      className={cn("size-12", className)}
    >
      <circle
        cx="60"
        cy="60"
        r="55"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.55"
      />
      <circle
        cx="60"
        cy="60"
        r="49"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.35"
      />
      <path
        d="M60 18 L92 38 L92 74 Q92 96 60 104 Q28 96 28 74 L28 38 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        opacity="0.8"
      />
      <text
        x="60"
        y="64"
        textAnchor="middle"
        fontSize="30"
        fontFamily="Georgia, 'Times New Roman', serif"
        fill="currentColor"
        letterSpacing="1"
      >
        M
      </text>
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fontSize="16"
        fontFamily="Georgia, 'Times New Roman', serif"
        fill="currentColor"
        letterSpacing="2"
      >
        I
      </text>
      <path
        d="M42 94 L78 94"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.6"
      />
    </svg>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-primary/35 font-display text-base tracking-[0.18em] text-primary",
        className,
      )}
      aria-hidden="true"
    >
      MI
    </span>
  );
}
