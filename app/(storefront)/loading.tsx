// The new page's placeholder while its content is on the way. The progress
// hairline itself lives in components/navigation-progress.tsx (it starts on
// the click, before this boundary can arrive) and stays up while this marker
// is on screen.
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      data-route-loading
      className="min-h-[70svh]"
    >
      <span className="sr-only">Loading page…</span>
    </div>
  );
}
