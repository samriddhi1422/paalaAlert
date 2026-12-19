
import { Snowflake } from "lucide-react";

const sizes = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

const textSizes = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
};

export default function Logo({ variant = "dark", size = "md" }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-xl ${
          variant === "dark"
            ? "bg-forest-800"
            : "bg-white/15 backdrop-blur"
        }`}
      >
        <Snowflake
          className="h-1/2 w-1/2 text-amber-400"
          strokeWidth={2.2}
        />
      </div>

      <div className="leading-tight">
        <p
          className={`font-display font-bold ${textSizes[size]} ${
            variant === "dark" ? "text-forest-800" : "text-white"
          }`}
        >
          पाला अलर्ट
        </p>

        <p
          className={`text-[11px] font-medium tracking-wide ${
            variant === "dark" ? "text-forest-600" : "text-white/70"
          }`}
        >
          Paala Alert
        </p>
      </div>
    </div>
  );
}
