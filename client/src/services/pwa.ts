import { registerSW } from "virtual:pwa-register";

export function registerPharmaOSServiceWorker(onNeedRefresh?: () => void, onOfflineReady?: () => void) {
  return registerSW({
    immediate: true,
    onNeedRefresh,
    onOfflineReady,
    onRegisteredSW(_url, registration) {
      if (registration) {
        window.setInterval(
          () => {
            registration.update().catch(() => undefined);
          },
          60 * 60 * 1000
        );
      }
    }
  });
}

export interface SyncQueueItem {
  id: string;
  type: "sale" | "inventory" | "prescription" | "customer";
  payload: unknown;
  createdAt: string;
}

const syncKey = "pharmaos-sync-queue";

export function queueOfflineMutation(item: Omit<SyncQueueItem, "id" | "createdAt">) {
  const existing = readSyncQueue();
  const next = [
    ...existing,
    {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...item
    }
  ];
  localStorage.setItem(syncKey, JSON.stringify(next));
  return next;
}

export function readSyncQueue(): SyncQueueItem[] {
  try {
    return JSON.parse(localStorage.getItem(syncKey) || "[]") as SyncQueueItem[];
  } catch {
    return [];
  }
}

export function clearSyncQueue() {
  localStorage.removeItem(syncKey);
}
