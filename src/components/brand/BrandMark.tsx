import Image from "next/image";
import { cn } from "@/lib/cn";

interface BrandMarkProps {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

export function BrandMark({
  compact = false,
  className,
}: BrandMarkProps) {
  return (
    <Image
      src="/icon.svg"
      alt="Qubee Electronics"
      width={1200}
      height={900}
      className={cn("h-14 w-auto", compact && "h-9", className)}
    />
  );
}
