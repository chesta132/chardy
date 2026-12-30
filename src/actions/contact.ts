"use server";

import { ratelimitContact } from "@/libs/redis/ratelimit";
import { RateLimitMiddleware } from "@/middlewares/rate-limit";
import { TurnstileMiddleware } from "@/middlewares/turnstile";
import { ContactPayload } from "@/payloads/contact";
import { ContactService } from "@/services/contact";
import { createNectAction } from "nectic/actions";

export const sendMessageAction = createNectAction()
  .validate(ContactPayload.actionArgs)
  .use(RateLimitMiddleware.action({ ratelimit: ratelimitContact, key: "contact" }))
  .use(RateLimitMiddleware.action({ ratelimit: ratelimitContact, key: "contact-email", limitBy: (_, { email }, __) => email }))
  .use(TurnstileMiddleware.action)
  .handle(ContactService.sendMessage);
