class CircularBuffer <T> {
    private buffer:(T | undefined)[];
    private size: number = 0;
    private head: number = 0;
    private tail: number = 0;

    constructor(private capacity:number){
        if(!Number.isSafeInteger(capacity) || capacity<=0){
            throw new Error("Invalid Capacity");
        }

        this.buffer = new Array<T | undefined>(capacity);
    }

    enqueue(item: T): boolean{
        if(this.isFull()){
            return false;
        }
        this.buffer[this.tail] = item;
        this.tail = (this.tail + 1) % this.capacity;
        this.size++;
        return true;
    }

    dequeue(): T|undefined {
        if(this.isEmpty()){
            return undefined;
        }

        const item = this.buffer[this.head];
        this.buffer[this.head] = undefined;
        this.head = (this.head + 1) % this.capacity; //pointer wrap
        this.size--;
        return item;
        
    }

    toArray():T[]{
        const result:T[] = [];
        for (let i = 0; i < this.size; i++){
            const index  = (this.head + i) % this.capacity;
            result.push(this.buffer[index] as T)
        }

        return result;
    }

    peek():T|undefined{
        if(this.isEmpty()){
            return undefined;
        }
        return this.buffer[this.head];  
    }

    getSize(){
        return this.size;
    }

    isFull(){
        return this.size === this.capacity;
    }

    isEmpty(){
        return this.size === 0;
    }

    clear():void{
        this.head = 0;
        this.tail = 0;
        this.size = 0;
        this.buffer.fill(undefined);
    }
}

export { CircularBuffer };