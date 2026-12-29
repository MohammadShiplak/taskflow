// A due DATE is a calendar day, not an instant: always read it in UTC.
export const toInputDate = (iso: string) => iso.slice(0, 10);

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}

// createdAt / updatedAt / completedAt ARE instants: show them in local time.
export const formatDateTime = (iso: string) => new Date(iso).toLocaleString();
