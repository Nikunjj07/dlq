import { CircularBuffer } from "../structures/circular-buffers";
import { BrokerMessage, DeliveryMessage, Message } from "../types/message";
import { QueueConfig, QueueStats } from "../types/queue";

export class QueueEngine {
    private readonly config: QueueConfig;
    private readonly readyQueue: CircularBuffer<BrokerMessage>;
    private readonly inFlightMessage: Map<string, DeliveryMessage>
    private readonly activeMessage: Set<string>;

    constructor(config: QueueConfig){
        if(!config.name || config.capacity<=0 || config.visibilityTimeout<=0){
            throw new Error("Invalid queue config");
        }

        this.config = { ...config };
        this.readyQueue = new CircularBuffer(config.capacity);
        this.inFlightMessage = new Map();
        this.activeMessage = new Set();
    }

    enqueue(message : Message) :boolean {
        if(!message.id || !message.payload || !message.type){
            throw new Error("Invalid payload from producer.");
        }
        if(this.activeMessage.has(message.id)){
            throw new Error("Message already in queue.");
        }
        if(this.isFull()){
            throw new Error("Queue already full!");
        }

        const brokerMessage : BrokerMessage = {
            ...message,
            createdAt : Date.now(),
            attemptCount : 0
        }

        const result = this.readyQueue.enqueue(brokerMessage);

        if(!result){
            return false;
        }
        this.activeMessage.add(message.id);
        return true;
    }

    claim(workerId: string) : DeliveryMessage | undefined{
        if(!workerId){
            throw new Error("Invalid Worker.");
        }
        const value = this.readyQueue.peek();
        if(!value){
            return undefined;
        }
        const deliveryId = crypto.randomUUID();
        const claimTime = Date.now();
        const deliveryMessage : DeliveryMessage = {
            ...value,
            attemptCount : value.attemptCount + 1,
            deliveryId: deliveryId,
            assignedTo: workerId,
            claimTime: claimTime,
            expiryTime: claimTime + this.config.visibilityTimeout
        }
        this.readyQueue.dequeue();
        this.inFlightMessage.set(deliveryId, deliveryMessage);
        return deliveryMessage;
    }

    ack(workerId: string, deliveryId: string) : boolean{
        const delivery = this.inFlightMessage.get(deliveryId);
        
        if(!delivery || delivery.assignedTo !== workerId){
            return false;
        }
        this.inFlightMessage.delete(deliveryId);
        this.activeMessage.delete(delivery.id);
        
        return true;
    }

    nack(deliveryId: string, workerId: string, reason?: string):boolean{
        const delivery = this.inFlightMessage.get(deliveryId);
        if(!delivery || delivery.assignedTo !== workerId){
            return false;
        }
        this.inFlightMessage.delete(deliveryId);
        this.activeMessage.delete(delivery.id); //update later for DLQ
        return true;

    }

    getStats() : QueueStats{ //update later for more info
        const result = {
            name:this.config.name,
            capacity: this.config.capacity,
            readyCount: this.getReadyCount(),
            inFlightCount: this.getInFlightCount(),
            totalCount: this.getTotalCount(),
            remainingCapacity: this.getRemainingCapacity()
        }
        return result;
    }

    getReadyCount() : number {
        return this.readyQueue.getSize();
    }

    getInFlightCount() : number {
        return this.inFlightMessage.size
    }

    getTotalCount() : number {
        return this.getReadyCount() + this.getInFlightCount()
    }

    getRemainingCapacity() : number {
        return this.config.capacity - this.getTotalCount();
    }

    isEmpty() : boolean {
        return this.getTotalCount() === 0;
    }

    isFull() : boolean {
        return this.getTotalCount() >= this.config.capacity;
    }
}