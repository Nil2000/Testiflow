import * as Sentry from "@sentry/bun";

const EMAIL = /[^\s"'<>()=,;:]+@[^\s"'<>()=,;:]+\.[a-z]{2,}/gi;

/** Shared with the tests. */
export const monitoringOptions = {
  // Everything here is on by default in the SDK. `satisfies` makes the
  // typecheck fail if an update adds something new to decide on.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    hostName: false,
    stackFrameVariables: false,
    frameContextLines: 5,
  } satisfies Sentry.ExhaustiveDataCollection,
  // Breadcrumbs record console output and requested URLs.
  maxBreadcrumbs: 0,
  // It drops an error that looks like the previous one, which would hide that
  // a second testimonial failed for the same reason.
  integrations: (defaults: { name: string }[]) =>
    defaults.filter(
      ({ name }) =>
        name !== "Dedupe" &&
        // Session records are usage statistics, sent even when nothing fails.
        !name.endsWith("Session"),
    ),
  beforeSend(event: Sentry.ErrorEvent) {
    delete event.extra;
    delete event.user;
    delete event.request;
    delete event.breadcrumbs;
    for (const exception of event.exception?.values ?? []) {
      exception.value = exception.value?.replace(EMAIL, "[email]");
    }
    return event;
  },
};

/** Does nothing when SENTRY_DSN is not set. */
export const startMonitoring = () => {
  const dsn = process.env.SENTRY_DSN;
  if (dsn) Sentry.init({ ...monitoringOptions, dsn });
};

/** Logs an error and reports it. Never put personal data in the label. */
export const reportError = (
  label: string,
  error: unknown,
  feedbackId?: string,
) => {
  console.error(label, ...(feedbackId ? [feedbackId] : []), error);
  Sentry.captureException(error, { tags: { log: label, feedbackId } });
};

/** Waits for reports to be sent. Call it before the process exits. */
export const flushReports = () => Sentry.flush(2000);
