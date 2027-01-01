import { analyzeSentiment } from "../ai/analyzeSentiment";
import { analyzeSpam } from "../ai/analyzeSpam";
import { getVideoTranscription } from "../ai/getVideoTranscription";
import type { Feedback } from "../types";
import { reportError } from "../monitoring";
import { updateFeedback } from "./updateFeedback";

const generateForTextFeedback = (feedback: Feedback) => {
  return `feedback: ${feedback.answer}, name: ${feedback.name}, email: ${feedback.email}`;
};

export const processVideoMessage = async (videoMessage: Feedback) => {
  let isSpam = false;
  let sentiment = "";
  try {
    // if video url is empty
    if (!videoMessage.videoUrl) {
      await updateFeedback({
        feedbackId: videoMessage.id,
        spaceId: videoMessage.spaceId,
        isSpam: videoMessage.isSpamEnabled,
        sentiment: "",
        spamStatus: "COMPLETED",
        sentimentStatus: "COMPLETED",
      });
      return;
    }

    const { videoUrl, spaceId } = videoMessage;

    const transcription = await getVideoTranscription(videoUrl);

    const messageToAnalyze = generateForTextFeedback({
      ...videoMessage,
      answer: transcription,
    });

    if (videoMessage.isSpamEnabled) {
      isSpam = await analyzeSpam(messageToAnalyze);
      console.log(`Spam Analysis: ${isSpam}`);
    }

    if (videoMessage.isSentimentEnabled) {
      sentiment = await analyzeSentiment(transcription as string);
      console.log(`Sentiment Analysis: ${sentiment}`);
    }

    await updateFeedback({
      feedbackId: videoMessage.id,
      spaceId,
      isSpam,
      sentiment,
      spamStatus: "COMPLETED",
      sentimentStatus: "COMPLETED",
    });
  } catch (error) {
    reportError("VIDEO_ANALYSIS_ERROR", error, videoMessage.id);
    // Update status to FAILED on error
    try {
      await updateFeedback({
        feedbackId: videoMessage.id,
        spaceId: videoMessage.spaceId,
        isSpam: false,
        sentiment: "",
        spamStatus: "FAILED",
        sentimentStatus: "FAILED",
      });
    } catch (callbackError) {
      reportError("MARK_FAILED_ERROR", callbackError, videoMessage.id);
    }
  }
};
