"use server";

import { GuestbookController } from "@/controllers/guestbook";
import { AuthMiddleware } from "@/middlewares/auth";
import { GuestbookPayload } from "@/payloads/guestbook";
import { createNectAction } from "nectic/actions";
import z from "zod";

export const postGuestbookEntryAction = createNectAction()
  .validate(z.tuple([GuestbookPayload.postEntry]))
  .use(AuthMiddleware.protectPublicUser)
  .handle(GuestbookController.postComment);

export const getGuestbookEntriesAction = createNectAction()
  .validate(z.tuple([GuestbookPayload.getEntry]))
  .handle(GuestbookController.getComment);

export const updateGuestbookEntryAction = createNectAction()
  .validate(z.tuple([GuestbookPayload.editEntry]))
  .use(AuthMiddleware.protectPublicUser)
  .handle(GuestbookController.updateComment);

export const deleteGuestbookEntryAction = createNectAction()
  .validate(z.tuple([GuestbookPayload.deleteEntry]))
  .use(AuthMiddleware.protectPublicUser)
  .handle(GuestbookController.deleteComment);
