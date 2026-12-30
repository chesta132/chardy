import { APP_URL, isDevEnv } from "@/config";
import { AIController } from "@/controllers/ai";
import { serverErrorRecover, statusMap } from "@/libs/error/server/recover";
import { ratelimitAI } from "@/libs/redis/ratelimit";
import { AIMiddleware } from "@/middlewares/ai";
import { RateLimitMiddleware } from "@/middlewares/rate-limit";
import { AIPayload } from "@/payloads/ai";
import { createAppRouter } from "nectic/route";

const router = createAppRouter({ cors: APP_URL, debugMode: isDevEnv(), recover: serverErrorRecover, statusMap });
export const OPTIONS = router.options((_req, res) => res.noContent());

export const POST = router
  .validate(AIPayload.sendMessage)
  .post(RateLimitMiddleware.app({ ratelimit: ratelimitAI, key: "ai" }), AIMiddleware.extractConversationId, AIController.sendMessage);
