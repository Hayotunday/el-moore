import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Quiet editorial empty / error state: a label, one serif line, a sentence
 * of guidance and (ideally) one way forward.
 */
export default function EmptyState({
  label,
  title,
  body,
  action,
  className,
}: {
  label: string;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center border-y border-hairline px-6 py-20 text-center",
        className,
      )}
    >
      <p className="label mb-5 text-text-3">({label})</p>
      <p className="font-serif text-[min(clamp(calc(1rem_+_9.6px),3vw,2.25rem),var(--cap,100vw))] leading-tight font-light">{title}</p>
      {body && <p className="body-editorial mt-4 max-w-[44ch]">{body}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
