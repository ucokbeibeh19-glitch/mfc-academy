export const PROGRESS_SCHEMA_VERSION = 2;
export const PROGRESS_SCHEMA_KEY = "mfc-academy-progress-schema";

export function migrateLegacyProgress(ids) {
  const mapped = ids.map((id) => {
    if (id === "bab-15") return "bab-14";
    if (id === "bab-17") return "bab-16";
    return id;
  });
  return [...new Set(mapped)];
}
