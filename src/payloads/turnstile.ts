import z from "zod";
import { Payload } from ".";

export abstract class TurnstilePayload {
  static readonly payload = z.object({
    token: z.string().trim().min(1, Payload.LOCALIZATION.REQUIRED_CAPTCHA),
  });
}

export namespace TurnstilePayload {
  export type Payload = z.output<typeof TurnstilePayload.payload>;
  export type PayloadValidator = typeof TurnstilePayload.payload;
}
