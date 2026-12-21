import { BrokerConfig, BrokerStats } from "../types/broker";
import { DeliveryMessage, Message } from "../types/message";
import { QueueConfig, QueueStats } from "../types/queue";
import { QueueEngine } from "./queue-engine";
export class MessageBroker{
    private readonly brokerConfig : BrokerConfig;
    private readonly queues : Map<string, QueueEngine>;

    constructor(config: BrokerConfig){
        if(config.maxMessages<=0 || config.maxQueues<=0){
            throw new Error("Broker Config incorrect!");
        }
        this.brokerConfig = config;
        this.queues = new Map<string, QueueEngine> ();
    }

    createQueue(config:QueueConfig) : boolean{
        if(!config.name || config.capacity<=0 || config.visibilityTimeout<=0){
            return false;
        }
        if(this.queues.has(config.name) || this.queues.size >= this.brokerConfig.maxQueues){
            return false;
        }
        const queueInstance = new QueueEngine(config);
        this.queues.set(config.name, queueInstance);
        return true
    }

    deleteQueue(queueName: string) : boolean {
        const queueInstance = this.queues.get(queueName);
        if(!queueInstance){
            return false;
        }
        if(!queueInstance.isEmpty()){
            return false;
        }
        
        return this.queues.delete(queueName);
    }

    publish(
        queueName: string,
        message: Message
    ): boolean {
        const queueInstance = this.queues.get(queueName);
        if(!queueInstance || !message){
            return false;
        }
        if(this.getTotalMessageCount()>=this.brokerConfig.maxMessages){
            return false;
        }

        const result = queueInstance.enqueue(message);
        return result;
    }

    claim(queueName: string, workerId: string) : DeliveryMessage | undefined{
        const queueInstance = this.queues.get(queueName);
        if(!queueInstance || !workerId){
            return undefined;
        }
        const result = queueInstance.claim(workerId);
        return result;
    }

    ack(
        queueName: string,
        workerId: string,
        deliveryId: string
    ): boolean{
        const queueInstance = this.queues.get(queueName);
        if(!queueInstance || !workerId || !deliveryId){
            return false;
        }
        const result = queueInstance.ack(workerId, deliveryId);
        return result;
    }

    nack(
        queueName: string,
        workerId: string,
        deliveryId: string,
        reason?:string
    ): boolean{
        const queueInstance = this.queues.get(queueName);
        if(!queueInstance || !workerId || !deliveryId){
            return false;
        }
        const result = queueInstance.nack(deliveryId, workerId, reason);
        return result;
    }

    hasQueue(name: string):boolean{
        return this.queues.has(name);
    }

    listQueues():string[]{
        return Array.from(this.queues.keys());
    }

    getQueueCount():number{
        return this.queues.size;
    }

    getQueueStats(name:string): QueueStats | undefined{
        const queueInstance = this.queues.get(name);
        if(!queueInstance){return undefined};
        return queueInstance.getStats();
    }

    getQueue(name:string):QueueEngine|undefined{
        const queueInstance = this.queues.get(name);
        return queueInstance;
    }

    getStats(): BrokerStats{
        let totalReadyMessages = 0;
        let totalInFlightMessages = 0;

        const queues : QueueStats[] = []

        for (const queue of this.queues.values()){
            totalReadyMessages += queue.getReadyCount();
            totalInFlightMessages += queue.getInFlightCount();

            queues.push(queue.getStats());
        }


        const totalActiveMessages = totalInFlightMessages + totalReadyMessages;

        const result = {
            totalQueues: this.queues.size,
            maxQueues: this.brokerConfig.maxQueues,
            totalReadyMessages,
            totalInFlightMessages,
            totalActiveMessages,
            maxMessages: this.brokerConfig.maxMessages,
            remainingCapacity: this.getRemainingCapacity(),
            queues
        }
        return result;
    }

    getRemainingCapacity(): number {
        return this.brokerConfig.maxMessages - this.getTotalMessageCount();
    }

    isFull(): boolean {
        return this.getRemainingCapacity() <= 0
    }

    getTotalMessageCount():number{
        let count = 0;
        for( const queue of this.queues.values()){
            count += queue.getTotalCount();
        }
        return count;
    }
}