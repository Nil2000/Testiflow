import * as Sentry from "@sentry/nextjs";
import { after } from "next/server";
import {
  errorMonitoringOptions,
  scrubEvent,
  SENTRY_DSN,
} from "@/lib/error-monitoring";

export function register() {
  if (!SENTRY_DSN) return;

  Sentry.init({
    ...errorMonitoringOptions,
    beforeSend(event) {
      try {
        // Vercel can freeze the function once it has responded, which would
        // lose the report of an error that an action caught.
        after(async () => {
          await Sentry.flush(2000);
        });
      } catch {
        // Not in a request, so there is no response to outlive.
      }
      return scrubEvent(event);
    },
  });
}

export const onRequestError = Sentry.captureRequestError;
