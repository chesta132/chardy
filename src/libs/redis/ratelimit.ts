import { Ratelimit } from "@upstash/ratelimit";
import { redis } from ".";
import { AIService } from "@/services/ai";
import { ContactService } from "@/services/contact";

export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "10 s"),
  analytics: true,
});

export const ratelimitAI = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(AIService.MAX_MESSAGE, "1 h"),
});

export const ratelimitContact = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(ContactService.MAX_SEND_MESSAGE, "1 h"),
});