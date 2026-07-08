import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QtyStepper({
  value,
  onChange,
  max,
  size = "default",
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  size?: "sm" | "default";
}) {
  const h = size === "sm" ? "h-8" : "h-10";
  return (
    <div className={`inline-flex items-center rounded-md border border-border ${h}`}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${h} w-8 rounded-none`}
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </Button>
      <span className="w-10 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`${h} w-8 rounded-none`}
        onClick={() => onChange(max ? Math.min(max, value + 1) : value + 1)}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
