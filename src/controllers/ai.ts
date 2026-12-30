import { AIMiddleware } from "@/middlewares/ai";
import { AIPayload, Messages } from "@/payloads/ai";
import { AIService } from "@/services/ai";
import { ActionFunc } from "nectic/actions";
import { AppHandler } from "nectic/route";
import z, { ZodTuple } from "zod";

export abstract class AIController {
  static sendMessage: AppHandler<{ body: AIPayload.SendMessageBodyValidator; query: AIPayload.SendMessageQueryValidator }> = async (
    req,
    res,
    { reply, ...ctx },
  ) => {
    const conversationId = AIMiddleware.getConversationId(req)!;
    const { message } = ctx.validated.body;
    const { lang } = ctx.validated.query;
    const { stream } = await AIService.sendMessage({ message, conversationId, lang });
    return reply.stream(stream, { contentType: "text/event-stream" });
  };

  static s = z.tuple([]);

  static getMessages: ActionFunc<ZodTuple<[], null>, Messages> = async ({ outcome, ...ctx }) => {
    const id = AIMiddleware.getConversationId(ctx)!;
    const messages = await AIService.getMessages(id);
    return outcome.success(messages).ok();
  };
}
