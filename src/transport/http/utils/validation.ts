import { QueueConfig } from "../../../types/queue";

export function isQueueConfig(data: unknown): data is QueueConfig {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return false;
    }

    const { name, capacity, visibilityTimeout } =
        data as Record<string, unknown>;

    return (
        typeof name === "string" &&
        name.trim().length > 0 &&
        typeof capacity === "number" &&
        Number.isSafeInteger(capacity) &&
        capacity > 0 &&
        typeof visibilityTimeout === "number" &&
        Number.isFinite(visibilityTimeout) &&
        visibilityTimeout > 0
    );
}