import { QueueStats } from "./queue";

export interface BrokerConfig{
	maxMessages: number;
	maxQueues: number;
}

export interface BrokerStats{
	totalQueues: number;
	maxQueues: number;
	totalReadyMessages: number;
	totalInFlightMessages: number;
	totalActiveMessages: number;
	maxMessages: number;
	remainingCapacity: number;
	queues: QueueStats[];
}