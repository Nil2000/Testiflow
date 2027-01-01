import { processTextMessage } from "./utility/processTextMessage";
import { startGettingMessageFromQueue } from "./queue/client";
import type { Feedback } from "./types";
import { processVideoMessage } from "./utility/processVideoMessage";
import { flushReports, reportError, startMonitoring } from "./monitoring";

startMonitoring();

const parseFeedback = (message: string) => {
  try {
    return JSON.parse(message) as Feedback;
  } catch {
    // The original error quotes the message, which holds personal data.
    throw new Error("Queued message is not valid JSON");
  }
};

const processorIp = {
  topic: process.env.REDIS_QUEUE || "testimonial-queue",
  groupId: "testimonial-processor-group",
  processMessage: async (message: string) => {
    const feedback = parseFeedback(message);

    console.log("Processing feedback:", feedback.id);

    if (feedback.isVideo) {
      // Handle video feedback
      processVideoMessage(feedback).catch((error) => {
        reportError("PROCESS_VIDEO_MESSAGE_ERROR", error, feedback.id);
      });
    } else {
      // Handle text feedback
      processTextMessage(feedback).catch((error) => {
        reportError("PROCESS_TEXT_MESSAGE_ERROR", error, feedback.id);
      });
    }
  },
};

startGettingMessageFromQueue(processorIp).catch(async (error) => {
  reportError("START_CONSUMER_ERROR", error);
  await flushReports();
  process.exit(1);
});
