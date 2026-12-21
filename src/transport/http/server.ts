import { createServer, type Server } from "node:http";
import { MessageBroker } from "../../core/message-broker";
import { getStats, healthCheck } from "./handlers/broker.handler";
export function createHttpServer(broker: MessageBroker) : Server{
    
    const server = createServer((req, res) => {
        const method = req.method;
        const url = req.url;

        if(method === "GET" && url === "/health"){
            healthCheck(res);
            return;
        }

        if(method === "GET" && url === "/stats"){
            getStats(broker, res)
            return;
        }

        res.statusCode = 404;
        res.end("Route Not Found!");
    });

    return server;
}