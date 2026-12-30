import { getGuestbookEntries } from "@/cms/crud/read";
import { omit } from "@/libs/manipulate/object";
import { AuthMiddleware } from "@/middlewares/auth";
import { GuestbookPayload } from "@/payloads/guestbook";
import { GuestbookService } from "@/services/guestbook";
import { GuestbookEntry } from "@/types/payload";
import { ActionFunc } from "nectic/actions";
import { PaginatedDocs } from "payload";
import { ZodTuple } from "zod";

export abstract class GuestbookController {
  static postComment: ActionFunc<ZodTuple<[GuestbookPayload.PostEntryValidator], null>, GuestbookEntry> = async ({
    outcome,
    validated: [{ message }],
    ...ctx
  }) => {
    const user = AuthMiddleware.getPublicUser(ctx);
    const entry = await GuestbookService.postComment({ message, user });
    return outcome.success(entry).ok();
  };

  static getComment: ActionFunc<ZodTuple<[GuestbookPayload.GetEntryValidator], null>, PaginatedDocs<GuestbookEntry>> = async (
    { outcome },
    arg,
  ) => {
    if (arg.page && arg.page < 1) arg.page = 1;
    // make sure limit isnt modified
    const entries = await getGuestbookEntries(omit(arg, ["limit" as any]));
    return outcome.success(entries).ok();
  };

  static updateComment: ActionFunc<ZodTuple<[GuestbookPayload.EditEntryValidator], null>, GuestbookEntry | null> = async ({
    outcome,
    validated: [{ id, message }],
    ...ctx
  }) => {
    const user = AuthMiddleware.getPublicUser(ctx);
    const result = await GuestbookService.updateComment({ id, message, user });
    if (!result.success) return outcome.error(result.error).fail();
    return outcome.success(result.data).ok();
  };

  static deleteComment: ActionFunc<ZodTuple<[GuestbookPayload.DeleteEntryValidator], null>, GuestbookEntry | null> = async ({
    outcome,
    validated: [{ id }],
    ...ctx
  }) => {
    const user = AuthMiddleware.getPublicUser(ctx);
    const result = await GuestbookService.deleteComment({ id, user });
    if (!result.success) return outcome.error(result.error).fail();
    return outcome.success(result.data).ok();
  };
}
