export const DELETED_FILTERS_STORAGE_KEY_PREFIX =
  "unified_agenda_deleted_filters_v1_";
export const RECENT_CHANGES_ACK_STORAGE_KEY_PREFIX =
  "unified_agenda_recent_changes_ack_v1_";

export function getRecentChangesAckAt(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return null;
    const parsed = Number(saved);
    return Number.isFinite(parsed) ? parsed : null;
  } catch (error) {
    console.error("Error reading recent changes ack", error);
    return null;
  }
}

export function getInitialDeletedFilterState(
  storageKey,
  key,
  defaultValue = false,
) {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return defaultValue;
    const parsed = JSON.parse(saved);
    return parsed?.[key] ?? defaultValue;
  } catch (error) {
    console.error("Error reading deleted filters", error);
    return defaultValue;
  }
}
