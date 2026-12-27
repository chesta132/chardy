"use server";

import { ratelimitContact } from "@/libs/redis/ratelimit";
import { RateLimitMiddleware } from "@/middlewares/rate-limit";
import { TurnstileMiddleware } from "@/middlewares/turnstile";
import { Payload } from "@/payloads";
import { ContactPayload } from "@/payloads/contact";
import { TurnstilePayload } from "@/payloads/turnstile";
import { ContactService } from "@/services/contact";
import { createNectAction } from "nectic/actions";

export const sendMessageAction = createNectAction()
  .validate([TurnstilePayload.validator, ContactPayload.sendMessage, Payload.locale])
  .use(RateLimitMiddleware.action({ ratelimit: ratelimitContact, key: "contact" }))
  .use(RateLimitMiddleware.action({ ratelimit: ratelimitContact, key: "contact-email", limitBy: (_, __, { email }, ___) => email }))
  .use(TurnstileMiddleware.action)
  .handle(ContactService.sendMessage);
