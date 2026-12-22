import type { IncomingMessage, ServerResponse } from "node:http";
import { MessageBroker } from "../../../core/message-broker";

export function createQueue(req: IncomingMessage,res: ServerResponse, broker: MessageBroker){

}

export function listQueues(res: ServerResponse, broker: MessageBroker){

}

export function getQueue(){

}

export function deleteQueue(){
    
}