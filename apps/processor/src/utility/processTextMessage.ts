import { analyzeSentiment } from "../ai/analyzeSentiment";
import { analyzeSpam } from "../ai/analyzeSpam";
import type { Feedback } from "../types";
import { reportError } from "../monitoring";
import { updateFeedback } from "./updateFeedback";

const generateForTextFeedback = (feedback: Feedback) => {
  return `feedback: ${feedback.answer}, name: ${feedback.name}, email: ${feedback.email}`;
};

export const processTextMessage = async (feedback: Feedback) => {
  let isSpam = false;
  let sentiment = "";
  try {
    // if feedback is empty
    if (!feedback.answer) {
      await updateFeedback({
        feedbackId: feedback.id,
        spaceId: feedback.spaceId,
        isSpam: feedback.isSpamEnabled,
        sentiment: "",
        spamStatus: "COMPLETED",
        sentimentStatus: "COMPLETED",
      });
      return;
    }

    console.log(feedback.isSentimentEnabled, feedback.isSpamEnabled);

    const messageToAnalyze = generateForTextFeedback(feedback);

    if (feedback.isSpamEnabled) {
      isSpam = await analyzeSpam(messageToAnalyze);
      console.log("Spam analysis result:", isSpam);
    }

    if (feedback.isSentimentEnabled) {
      sentiment = await analyzeSentiment(messageToAnalyze);
      console.log("Sentiment analysis result:", sentiment);
    }

    await updateFeedback({
      feedbackId: feedback.id,
      spaceId: feedback.spaceId,
      sentiment,
      isSpam,
      spamStatus: "COMPLETED",
      sentimentStatus: "COMPLETED",
    });
  } catch (error) {
    reportError("TEXT_ANALYSIS_ERROR", error, feedback.id);
    // Update status to FAILED on error
    try {
      await updateFeedback({
        feedbackId: feedback.id,
        spaceId: feedback.spaceId,
        isSpam: false,
        sentiment: "",
        spamStatus: "FAILED",
        sentimentStatus: "FAILED",
      });
    } catch (callbackError) {
      reportError("MARK_FAILED_ERROR", callbackError, feedback.id);
    }
  }
};
