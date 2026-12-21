import { createServer, type Server } from "node:http";
import { MessageBroker } from "../../core/message-broker";
export function createHttpServer(broker: MessageBroker) : Server{
    
    const server = createServer((req, res) => {
        const method = req.method;
        const url = req.url;

        if(method === "GET" && url === "/health"){
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({
                status:"healthy"
            }));
            return;
        }

        if(method === "GET" && url === "/stats"){
            const stats = broker.getStats();
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(stats));
            return;
        }

        res.statusCode = 404;
        res.end("Route Not Found!");
    });

    return server;
}