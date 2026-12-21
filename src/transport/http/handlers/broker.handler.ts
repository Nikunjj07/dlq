import { ServerResponse } from "node:http";
import { MessageBroker } from "../../../core/message-broker";
import { sendJson } from "../utils/response";

export function getStats(broker: MessageBroker, res:ServerResponse){
    const stats = broker.getStats();
    sendJson(stats, res, 200);
}

export function healthCheck(res: ServerResponse){
    sendJson("healthy",res,200);
}