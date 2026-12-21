import { error } from "node:console";
import { IncomingMessage } from "node:http";

export function parseJsonBody(req: IncomingMessage){
    return new Promise((resolve, reject)=>{
        let body = "";

        req.setEncoding("utf8");

        req.on("data",(chunk)=>{
            body += chunk;
        })

        req.on("end",()=>{
            try{
                const parsed = JSON.parse(body);
                resolve(parsed);
            }catch{
                reject(new Error("Invalid JSON Body!"));
            }
        })

        req.on("error",()=>{
            reject(error);
        })
    })
}