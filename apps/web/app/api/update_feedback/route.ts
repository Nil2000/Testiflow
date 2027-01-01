import { db } from "@repo/db";
import { AnalysisStatus, SentimentType } from "@repo/db/client";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest) {
  const token = req.headers.get("Authorization")?.split(" ")[1];

  if (!token || token.length === 0 || token !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const {
    feedbackId,
    spaceId,
    sentiment,
    spamStatus,
    sentimentStatus,
    isSpam,
  } = body;

  // Prisma ignores undefined filters, so a missing id would match any row.
  if (typeof feedbackId !== "string" || typeof spaceId !== "string") {
    return NextResponse.json(
      { error: "feedbackId and spaceId are required" },
      { status: 400 }
    );
  }

  if (isSpam !== undefined && typeof isSpam !== "boolean") {
    return NextResponse.json({ error: "Invalid isSpam type" }, { status: 400 });
  }

  // The processor sends an empty sentiment when it did not analyze one.
  if (sentiment && !Object.values(SentimentType).includes(sentiment)) {
    return NextResponse.json(
      { error: "Invalid sentiment type" },
      { status: 400 }
    );
  }

  for (const status of [spamStatus, sentimentStatus]) {
    if (
      status !== undefined &&
      !Object.values(AnalysisStatus).includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid analysis status" },
        { status: 400 }
      );
    }
  }

  try {
    const spaceExists = await db.space.findFirst({
      where: {
        id: spaceId,
      },
    });

    if (!spaceExists) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    const feedback = await db.feedback.findFirst({
      where: {
        id: feedbackId,
        spaceId,
      },
    });

    if (!feedback) {
      return NextResponse.json(
        { error: "Feedback not found" },
        { status: 404 }
      );
    }

    const updatedFields: Record<
      string,
      string | boolean | AnalysisStatus | SentimentType | undefined
    > = {};

    if (sentiment) {
      updatedFields.sentiment = sentiment;
    }

    if (isSpam) {
      updatedFields.isSpam = isSpam;
    }

    updatedFields.spamStatus = spamStatus;
    updatedFields.sentimentStatus = sentimentStatus;

    const updatedFeedback = await db.feedback.update({
      where: {
        id: feedbackId,
      },
      data: updatedFields,
    });

    return NextResponse.json(
      { message: "Feedback updated successfully", feedback: updatedFeedback },
      { status: 200 }
    );
  } catch (error) {
    console.error("UPDATE_FEEDBACK_ERROR", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
