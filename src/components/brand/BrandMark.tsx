import { cn } from "@/lib/cn";

interface BrandMarkProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

/**
 * Distinctive temporary typographic & geometric monogram for Qubee Electronics.
 * Designed to be replaced seamlessly once an official brand logo asset is supplied.
 */
export function BrandMark({
  variant = "dark",
  compact = false,
  className,
}: BrandMarkProps) {
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300",
          isLight
            ? "border-slate-200 bg-[#0B0F19] text-white shadow-sm"
            : "border-white/15 bg-white/[0.06] text-white backdrop-blur-md"
        )}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z"
            stroke="#38BDF8"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M12 2.5V12M12 12L20.5 7.4M12 12L3.5 7.4"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M15.4 15.2L19.4 19.2"
            stroke="#38BDF8"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-[17px] font-semibold tracking-[-0.03em]",
              isLight ? "text-[#0B0F19]" : "text-white"
            )}
          >
            Qubee
          </span>
          <span
            className={cn(
              "text-[9.5px] font-medium uppercase tracking-[0.22em] mt-[2px]",
              isLight ? "text-slate-500" : "text-slate-400"
            )}
          >
            Electronics
          </span>
        </span>
      )}
    </span>
  );
}
