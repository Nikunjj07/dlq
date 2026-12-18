import { BrokerConfig } from "../types/broker";
import { QueueConfig } from "../types/queue";
import { QueueEngine } from "./queue-engine";
class MessageBroker{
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

}