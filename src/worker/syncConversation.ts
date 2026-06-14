/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope;

const QUEUE_KEY = "opensign-sync-queue";

interface SyncQueueItem {
  id: string;
  text: string;
  timestamp: number;
}

/**
 * Background sync worker: queues conversation writes offline and flushes to localStorage.
 */
self.addEventListener("sync", (event: Event) => {
  const syncEvent = event as Event & { tag?: string; waitUntil: (p: Promise<void>) => void };
  if (syncEvent.tag === "conversation-sync") {
    syncEvent.waitUntil(flushQueue());
  }
});

async function flushQueue(): Promise<void> {
  const cache = await caches.open("opensign-sync");
  const response = await cache.match(QUEUE_KEY);
  if (!response) {
    return;
  }
  const queue = (await response.json()) as SyncQueueItem[];
  // Service worker cannot access localStorage directly; post to clients
  const clients = await self.clients.matchAll({ type: "window" });
  for (const client of clients) {
    client.postMessage({ type: "FLUSH_CONVERSATION", queue });
  }
  await cache.delete(QUEUE_KEY);
}

export {};
