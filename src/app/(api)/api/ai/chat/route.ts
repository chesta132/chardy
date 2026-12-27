import { isDevEnv } from "@/config";
import { AIController } from "@/controllers/ai";
import { ServerErrorRecover, statusMap } from "@/libs/error/server/recover";
import { ratelimitAI } from "@/libs/redis/ratelimit";
import { AIMiddleware } from "@/middlewares/ai";
import { RateLimitMiddleware } from "@/middlewares/rate-limit";
import { AIPayload } from "@/payloads/ai";
import { createAppRouter } from "nectic/route";

export const { POST } = createAppRouter(
  {
    POST: [RateLimitMiddleware.app({ ratelimit: ratelimitAI, key: "ai" }), AIMiddleware.extractConversationId, AIController.sendMessage],
  },
  { POST: AIPayload.sendMessage, cors: true, debugMode: isDevEnv(), recover: ServerErrorRecover, statusMap },
);
