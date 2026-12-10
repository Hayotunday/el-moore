import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Label + control + inline message. Pass the control as a render prop so it
 * receives the generated id and the aria wiring:
 *   <Field label="Email">{(p) => <input {...p} className="field" />}</Field>
 */
export default function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  className?: string;
  children: (props: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const msgId = `${id}-msg`;
  const message = error || hint;
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={id} className="ui-caps text-text-3">
        {label}
      </label>
      {children({
        id,
        ...(error ? { "aria-invalid": true as const } : {}),
        ...(message ? { "aria-describedby": msgId } : {}),
      })}
      {message && (
        <p
          id={msgId}
          className={cn("mt-1.5 text-caption", error ? "text-destructive" : "text-text-3")}
          {...(error ? { role: "alert" } : {})}
        >
          {message}
        </p>
      )}
    </div>
  );
}
