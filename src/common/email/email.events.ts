import {EventEmitter} from "node:events"
import { EmailEvent } from "../enum/email.enum"

export const emailEventEmitter = new EventEmitter()

emailEventEmitter.on(EmailEvent.CONFIRM_EMAIL, async(fn) => {
    await fn()
})