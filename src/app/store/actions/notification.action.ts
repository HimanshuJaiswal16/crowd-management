import { ENTRYEXITPAYLOAD } from "../../config/types";

export class LoadNotification {
    static readonly type = '[Analytics] Load Notification';
    constructor(public payload: ENTRYEXITPAYLOAD) {}
}