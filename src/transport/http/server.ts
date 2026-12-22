import { createServer, type Server } from "node:http";
import { MessageBroker } from "../../core/message-broker";
import { getStats, healthCheck } from "./handlers/broker.handler";
import { createQueue, deleteQueue, getQueue, listQueues } from "./handlers/queue.handler";
import { parseJsonBody } from "./utils/request";
export function createHttpServer(broker: MessageBroker) : Server{
    
    const server = createServer(async(req, res) => {
        const method = req.method;
        const pathname = new URL(
            req.url ?? "/",
            "http://localhost"
        ).pathname;

        if(method === "GET" && pathname === "/health"){
            healthCheck(res);
            return;
        }

        if(method === "GET" && pathname === "/stats"){
            getStats(broker, res)
            return;
        }
        //queue
        if(method === "POST" && pathname === "/queues"){
            return await createQueue(req , res, broker);
        }

        if(method === "GET" && pathname === "/queues"){
            return await listQueues(res, broker);
        }

        const queueMatch = pathname.match(/^\/queues\/([^/]+)$/);

        if(queueMatch?.[1]){
            let queueName: string;
            try{
                queueName = decodeURIComponent(queueMatch[1]);
            }catch{
                throw new Error("Invalid Queue")
            }

            if(method === "GET"){
                return getQueue()
            }

            if(method === "DELETE"){
                return deleteQueue()
            }
        }

        res.statusCode = 404;
        res.end("Route Not Found!");
    });

    return server;
}