import { TURNSTILE_SECRET } from "@/config";
import { Payload } from "@/payloads";
import { TurnstilePayload } from "@/payloads/turnstile";
import { ActionMiddlewareFunc } from "nectic/actions";
import { getTranslations } from "next-intl/server";
import { validateTurnstileToken } from "next-turnstile";
import { ZodTuple } from "zod";

export abstract class TurnstileMiddleware {
  static action: ActionMiddlewareFunc<ZodTuple<[TurnstilePayload.PayloadValidator]>> = async ({ next, outcome }, { token }, ..._rest) => {
    if (token) {
      const result = await validateTurnstileToken({
        token,
        secretKey: TURNSTILE_SECRET!,
      });
      if (result.success) return next();
    }
    const t = await getTranslations("Form.error");
    return outcome.error({ code: "UNAUTHORIZED", message: t(Payload.LOCALIZATION.REQUIRED_CAPTCHA) }).fail();
  };
}
