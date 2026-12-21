import { ServerResponse } from "node:http";

export function sendJson(
    data: unknown,
    res: ServerResponse,
    statusCode: number
){
    const body = JSON.stringify(data);
    res.statusCode = statusCode;
    res.setHeader("Content-Type", "application/json");
    res.end(body);
}