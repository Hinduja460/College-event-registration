export function formatEventDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string }> = {
  Academic: { bg: "#e0f2fe", text: "#075985" },
  Social: { bg: "#fef3c7", text: "#92400e" },
  Sports: { bg: "#dcfce7", text: "#166534" },
  Music: { bg: "#fce7f3", text: "#9d174d" },
  Workshop: { bg: "#ede9e8", text: "#44403c" },
  Arts: { bg: "#f3e8ff", text: "#6b21a8" },
};

export function categoryStyle(category: string): { bg: string; text: string } {
  return (
    CATEGORY_STYLES[category] ?? { bg: "#e7e5e4", text: "#44403c" }
  );
}
