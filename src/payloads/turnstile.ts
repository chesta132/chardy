import z from "zod";

export abstract class TurnstilePayload {
  static readonly payload = z.object({
    token: z.string(),
  });
}

export namespace TurnstilePayload {
  export type Payload = z.output<typeof TurnstilePayload.payload>;
  export type PayloadValidator = typeof TurnstilePayload.payload;
}
