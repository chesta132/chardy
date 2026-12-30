import { TURNSTILE_SECRET } from "@/config";
import { TurnstilePayload } from "@/payloads/turnstile";
import { ActionMiddlewareFunc } from "nectic/actions";
import { validateTurnstileToken } from "next-turnstile";
import { ZodTuple } from "zod";

export abstract class TurnstileMiddleware {
  static action: ActionMiddlewareFunc<ZodTuple<[TurnstilePayload.PayloadValidator]>> = async ({ next, outcome, ...ctx }, { token }, ..._rest) => {
    if (token) {
      const result = await validateTurnstileToken({
        token,
        secretKey: TURNSTILE_SECRET!,
      });
      if (result.success) return next();
    }
    return outcome.error({ code: "UNAUTHORIZED", message: "Invalid captcha" }).fail();
  };
}
