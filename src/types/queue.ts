export interface QueueConfig{
    name: string;
    capacity: number;
    visibilityTimeout: number;
}

export interface QueueStats{
    name: string;
    capacity: number;
    readyCount: number;
    inFlightCount: number;
    totalCount: number;
    remainingCapacity: number;
}