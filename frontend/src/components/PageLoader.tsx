export function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center"
    >
      <div
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"
      />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
