export interface Message{
    id: string,
    type: string,
    payload: Record<string, unknown>
}

export interface BrokerMessage extends Message{
    createdAt: number,
    attemptCount: number,
}

export interface DeliveryMessage extends BrokerMessage{
    deliveryId: number,
    assignedTo: string,
    claimTime: number,
    expiryTime: number
}
