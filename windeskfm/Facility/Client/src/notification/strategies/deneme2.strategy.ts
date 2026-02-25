import { Strategy } from "..";

export default class Deneme1 implements Strategy {
    name: string = "deneme1";
    execute(payload:any): void {
        console.log(payload);
    }
}