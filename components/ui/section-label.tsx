import { cn } from "@/lib/utils";

/**
 * Editorial section label — "(ABOUT)" / "(01)". Small Fraunces italic caps
 * in parentheses; marks a section without a heavy eyebrow rule.
 */
export default function SectionLabel({
  children,
  className,
  as: Tag = "p",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "p" | "span" | "h2";
}) {
  return <Tag className={cn("label", className)}>({children})</Tag>;
}
