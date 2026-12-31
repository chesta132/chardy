import z from "zod";
import { Payload } from ".";
import { TurnstilePayload } from "./turnstile";

export abstract class ContactPayload {
  static readonly MAX_MESSAGE = 300;
  static readonly sendMessage = z.object({
    fullName: z.string().trim().min(1, Payload.LOCALIZATION.REQUIRED_FIELD).max(this.MAX_MESSAGE, Payload.LOCALIZATION.MAX_CHAR),
    email: z.email(Payload.LOCALIZATION.INVALID_EMAIL).max(this.MAX_MESSAGE, Payload.LOCALIZATION.MAX_CHAR),
    subject: z.string().trim().min(1, Payload.LOCALIZATION.REQUIRED_FIELD).max(this.MAX_MESSAGE, Payload.LOCALIZATION.MAX_CHAR),
    message: z.string().trim().min(1, Payload.LOCALIZATION.REQUIRED_FIELD).max(this.MAX_MESSAGE, Payload.LOCALIZATION.MAX_CHAR),
    ...TurnstilePayload.payload.shape,
  });

  static readonly actionArgs = z.tuple([ContactPayload.sendMessage, Payload.locale]);
}

export namespace ContactPayload {
  export type SendMessage = z.infer<typeof ContactPayload.sendMessage>;
  export type SendMessageValidator = typeof ContactPayload.sendMessage;

  export type ActionArgs = z.infer<typeof ContactPayload.actionArgs>;
  export type ActionArgsValidator = typeof ContactPayload.actionArgs;
}
