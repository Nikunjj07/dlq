import type { IncomingMessage, ServerResponse } from "node:http";
import { MessageBroker } from "../../../core/message-broker";
import { parseJsonBody } from "../utils/request";
import { isQueueConfig } from "../utils/validation";
import { sendJson } from "../utils/response";

export async function createQueue(req: IncomingMessage,res: ServerResponse, broker: MessageBroker){
    const body = await parseJsonBody(req);
    if(!isQueueConfig(body)){
        throw new Error("Invalid Queue Config!")
    }
    const result = broker.createQueue(body);
    if(!result){
        throw new Error("Could not create queue!")
    }
    sendJson({
        message:"queue created successfully!",
        queue: broker.getQueueStats(body.name)
    },res,200)

}

export function listQueues(res: ServerResponse, broker: MessageBroker){

}

export function getQueue(res: ServerResponse, broker: MessageBroker, queueName: string){

}

export function deleteQueue(res: ServerResponse, broker: MessageBroker, queueName: string){
    
}