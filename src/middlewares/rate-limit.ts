import { ActionMiddlewareFunc } from "nectic/actions";
import { headers } from "next/headers";
import { type Ratelimit } from "@upstash/ratelimit";
import { ratelimit as redisRatelimit } from "@/libs/redis/ratelimit";
import { ServerError } from "@/libs/error/server";
import { getLocale } from "next-intl/server";
import { Locale } from "@/i18n/types";
import * as Sentry from "@sentry/nextjs";
import { ZodTuple, input as ZodInput } from "zod";
import { NectRequest } from "nectic/server";
import { AppMiddleware } from "nectic/route";

type GetIdentifier<Args extends any[] = any[]> = (header: Awaited<ReturnType<typeof headers>>, ...args: Args) => string;
type DefaultArg<Args extends any[] = any[]> = {
  /**
   * @default ratelimit from "/src/libs/redis/ratelimit"
   */
  ratelimit?: Ratelimit;
  /**
   * @default ip
   */
  limitBy?: GetIdentifier<Args>;
  /**
   * @default "global"
   */
  key?: string;
};

export abstract class RateLimitMiddleware {
  private static DEFAULT_KEY = "global";
  private static defaultLimitBy: GetIdentifier = (header) =>
    header.get("x-real-ip") || header.get("cf-connecting-ip") || header.get("x-forwarded-for") || "127.0.0.1";
  private static defaultArg: Required<DefaultArg> = {
    limitBy: this.defaultLimitBy,
    ratelimit: redisRatelimit,
    key: this.DEFAULT_KEY,
  };

  static action<T extends ZodTuple>(
    { limitBy = this.defaultLimitBy, ratelimit = redisRatelimit, key = this.DEFAULT_KEY }: DefaultArg<ZodInput<T>> = this.defaultArg,
  ): ActionMiddlewareFunc<T> {
    return async ({ next, outcome }, ...args) => {
      try {
        const header = await headers();
        const locale = (await getLocale()) as Locale;
        const id = `${key}-${limitBy(header, ...args)}`;

        const { success, deniedValue } = await ratelimit.limit(id);
        if (!success) {
          const err = new ServerError("TOO_MUCH_REQ").withLocale(locale);
          return outcome
            .error(await err.flatten())
            .debug(deniedValue)
            .fail();
        }

        return next();
      } catch (err) {
        Sentry.captureException(err);
        return next();
      }
    };
  }

  static app(
    { limitBy = this.defaultLimitBy, ratelimit = redisRatelimit, key = this.DEFAULT_KEY }: DefaultArg<[req: NectRequest]> = this.defaultArg,
  ): AppMiddleware<any> {
    return async (req, _res, { next, reply }) => {
      try {
        const header = await headers();
        const locale = (await getLocale()) as Locale;
        const id = `${key}-${limitBy(header, req)}`;

        const { success, deniedValue } = await ratelimit.limit(id);
        if (!success) {
          const err = new ServerError("TOO_MUCH_REQ").withLocale(locale);
          return reply
            .error(await err.flatten())
            .debug(deniedValue)
            .fail(429);
        }

        return next();
      } catch (err) {
        Sentry.captureException(err);
        return next();
      }
    };
  }
}
