import * as Sentry from "@sentry/nextjs";
import { errorMonitoringOptions, SENTRY_DSN } from "@/lib/error-monitoring";

if (SENTRY_DSN) {
  Sentry.init(errorMonitoringOptions);
}
