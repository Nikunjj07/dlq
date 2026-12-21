import { MessageBroker } from "./core/message-broker";
import { createHttpServer } from "./transport/http/server";

const brokerConfig = {
    
}

const broker = new MessageBroker(brokerConfig)

const server = createHttpServer(broker)
server.listen(8080)