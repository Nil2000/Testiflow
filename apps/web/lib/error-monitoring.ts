import {
  type addIntegration,
  captureConsoleIntegration,
  type ErrorEvent,
  type ExhaustiveDataCollection,
} from "@sentry/nextjs";

type Integration = Parameters<typeof addIntegration>[0];

/** Any Sentry-compatible service. Reporting is off when this is empty. */
export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

const EMAIL = /[^\s"'<>()=,;:]+@[^\s"'<>()=,;:]+\.[a-z]{2,}/gi;

const ANSI_COLOR = /\u001b\[\d+m/g;

const redact = (text: string) =>
  text.replace(ANSI_COLOR, "").replace(EMAIL, "[email]");

/** Prisma prints the whole query, including the values, in these errors. */
const withoutQuery = (message: string) => {
  if (!/Invalid `.*` invocation/.test(message)) return message;
  const parts = message.trim().split(/\n\s*\n/);
  return parts.length > 1 ? `${parts[0]}\n${parts.at(-1)}` : parts[0];
};

/** Removes names, emails and testimonial text from a report. */
export function scrubEvent(event: ErrorEvent): ErrorEvent | null {
  // Auth.js logs the stack on its own, after the error it belongs to.
  if (event.message && /^\s+at /.test(event.message)) return null;

  const logged = event.extra?.arguments;
  const label =
    Array.isArray(logged) && typeof logged[0] === "string"
      ? redact(logged[0]).slice(0, 200)
      : undefined;

  // Logged values can hold anything, so only the leading label is kept.
  delete event.extra;
  delete event.user;
  delete event.breadcrumbs;
  if (event.request) {
    event.request = {
      method: event.request.method,
      url: event.request.url?.split(/[?#]/)[0],
    };
  }
  if (event.message !== undefined) {
    event.message = logged
      ? (label ?? "console.error without a message")
      : redact(event.message);
  } else if (label) {
    event.tags = { ...event.tags, log: label };
  }
  for (const exception of event.exception?.values ?? []) {
    if (event.message !== undefined) {
      // The stack of a plain log repeats the whole message.
      exception.value = event.message;
    } else if (exception.value) {
      exception.value = redact(withoutQuery(exception.value));
    }
  }
  return event;
}

/** Shared by the browser, server and edge runtimes. */
export const errorMonitoringOptions = {
  dsn: SENTRY_DSN,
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
  } satisfies ExhaustiveDataCollection,
  // Breadcrumbs record console output, clicks and visited URLs.
  maxBreadcrumbs: 0,
  // Most actions catch their errors and log them, so logs are the source.
  integrations: (defaults: Integration[]) => [
    // Session records are usage statistics, sent even when nothing fails.
    ...defaults.filter(({ name }) => !name.endsWith("Session")),
    captureConsoleIntegration({ levels: ["error"] }),
  ],
  beforeSend: scrubEvent,
};
