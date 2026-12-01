import { ArrowRight, ChevronsRight, Clock3, RotateCw, X } from "lucide-react";
import type { Command } from "@/lib/game-engine";
import { COMMANDS } from "@/lib/game-engine";
import { cn } from "@/lib/utils";

const icons = {
  right: ArrowRight,
  jump: ChevronsRight,
  spin: RotateCw,
  wait: Clock3,
};

type CodeBlockProps = {
  command: Command;
  onClick?: () => void;
  onRemove?: () => void;
  index?: number;
  active?: boolean;
  compact?: boolean;
  disabled?: boolean;
};

export function CodeBlock({
  command,
  onClick,
  onRemove,
  index,
  active,
  compact,
  disabled,
}: CodeBlockProps) {
  const Icon = icons[command];
  const details = COMMANDS[command];

  return (
    <div
      className={cn(
        "code-block",
        `code-block--${command}`,
        compact && "code-block--compact",
        active && "code-block--active",
      )}
    >
      {onClick ? (
        <button
          type="button"
          className="code-block__main"
          onClick={onClick}
          disabled={disabled}
          aria-label={`Add ${details.label} block`}
        >
          <span className="code-block__icon"><Icon size={18} strokeWidth={2.8} /></span>
          <span>{compact ? details.shortLabel : details.label}</span>
        </button>
      ) : (
        <div className="code-block__main">
          {typeof index === "number" && <span className="code-block__number">{index + 1}</span>}
          <span className="code-block__icon"><Icon size={18} strokeWidth={2.8} /></span>
          <span>{compact ? details.shortLabel : details.label}</span>
        </div>
      )}
      {onRemove && (
        <button type="button" className="code-block__remove" onClick={onRemove} aria-label={`Remove block ${typeof index === "number" ? index + 1 : ""}`}>
          <X size={15} strokeWidth={3} />
        </button>
      )}
    </div>
  );
}
