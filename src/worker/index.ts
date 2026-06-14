/// <reference lib="webworker" />
import "./syncConversation";

declare const self: ServiceWorkerGlobalScope;

self.addEventListener("message", (event: ExtendableMessageEvent) => {
  if (event.data?.type === "QUEUE_CONVERSATION") {
    event.waitUntil(queueItem(event.data.payload as { id: string; text: string; timestamp: number }));
  }
});

async function queueItem(item: { id: string; text: string; timestamp: number }): Promise<void> {
  const cache = await caches.open("opensign-sync");
  const response = await cache.match("opensign-sync-queue");
  const queue = response ? ((await response.json()) as unknown[]) : [];
  queue.push(item);
  await cache.put(
    "opensign-sync-queue",
    new Response(JSON.stringify(queue), { headers: { "Content-Type": "application/json" } }),
  );
}

export {};
