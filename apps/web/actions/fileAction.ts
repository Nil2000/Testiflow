"use server";

import { createId } from "@paralleldrive/cuid2";
import { CollectionType } from "@repo/db/enums";
import {
  assertPublishedSpace,
  assertPublishedSpaceByName,
  assertSpaceOwnership,
  assertSpaceOwnershipByName,
  requireAuth,
} from "@/lib/auth-guards";
import { UPLOAD_VIDEO_MAX_SIZE } from "@/lib/constants";
import { isRateLimited } from "@/lib/rate-limit";
import { withRetry } from "@/lib/retry";
import { initClient } from "@/lib/storage/initClient";
import { parseS3PublicBaseUrl } from "@/lib/storage/parseS3publicBaseUrl";
import { createPendingVideoUpload } from "@/lib/storage/videoStorage";
import { normalizeVideoType } from "@/lib/video-upload";

type UploadValidation =
  | { type: "auth-only" }
  | { type: "space-owner"; spaceId: string }
  | { type: "space-owner-by-name"; spaceName: string }
  | { type: "public-space"; spaceName: string };

type UploadFileToBucketProps = {
  file: File;
  spaceName: string;
  folder: "profilePicUrl" | "space-logo";
  validation?: UploadValidation;
};

async function assertUploadAllowed(validation: UploadValidation) {
  switch (validation.type) {
    case "auth-only": {
      const authResult = await requireAuth();
      if ("error" in authResult) {
        return authResult;
      }
      return authResult;
    }
    case "space-owner": {
      const authResult = await requireAuth();
      if ("error" in authResult) {
        return authResult;
      }
      return assertSpaceOwnership(authResult.userId, validation.spaceId);
    }
    case "space-owner-by-name": {
      const authResult = await requireAuth();
      if ("error" in authResult) {
        return authResult;
      }
      return assertSpaceOwnershipByName(
        authResult.userId,
        validation.spaceName,
      );
    }
    case "public-space": {
      return assertPublishedSpaceByName(validation.spaceName);
    }
  }
}

export const uploadFileToBucket = async ({
  file,
  spaceName,
  folder,
  validation = { type: "auth-only" },
}: UploadFileToBucketProps) => {
  const access = await assertUploadAllowed(validation);
  if ("error" in access) {
    return { error: access.error };
  }

  const imageType = /^image\/([a-z0-9.+-]+)$/.exec(file.type)?.[1];
  if (!imageType || !["profilePicUrl", "space-logo"].includes(folder)) {
    return { error: "Only image files can be uploaded" };
  }
  // Generated here so a caller can't choose a key and overwrite another file.
  const key = `space/${encodeURIComponent(spaceName)}/${folder}/${createId()}${createId()}.${imageType}`;

  const s3client = initClient();

  if (!process.env.S3_BUCKET) {
    throw new Error("S3_BUCKET is not defined");
  }
  const filebuffer = Buffer.from((await file.arrayBuffer()) as ArrayBuffer);
  try {
    await withRetry(
      () =>
        s3client.putObject(
          process.env.S3_BUCKET!,
          "public/" + key,
          filebuffer,
          filebuffer.length,
          {
            "Content-Type": file.type,
            "Cache-Control": "public, max-age=86400",
          },
        ),
      { label: "upload file to S3" },
    );

    return {
      key,
      url: `${parseS3PublicBaseUrl()}/public/${key}`,
    };
  } catch (error) {
    return {
      error,
    };
  }
};

const VIDEO_UPLOADS_PER_HOUR = 20;

export const createVideoUploadUrl = async (
  spaceId: string,
  mimeType: string,
  size: number,
) => {
  const contentType = normalizeVideoType(String(mimeType));
  if (!contentType) {
    return { error: "Please use an MP4, MOV or WebM video" };
  }
  if (!Number.isInteger(size) || size <= 0) {
    return { error: "This video is empty" };
  }
  if (size > UPLOAD_VIDEO_MAX_SIZE) {
    return {
      error: `Videos can be up to ${UPLOAD_VIDEO_MAX_SIZE / (1024 * 1024)} MB`,
    };
  }

  const spaceCheck = await assertPublishedSpace(spaceId);
  if ("error" in spaceCheck) {
    return { error: spaceCheck.error };
  }
  if (spaceCheck.space.collectionType === CollectionType.TEXT) {
    return { error: "This space doesn't accept video testimonials" };
  }

  if (await isRateLimited("video-upload", VIDEO_UPLOADS_PER_HOUR, 60 * 60)) {
    return { error: "Too many uploads. Please try again in an hour." };
  }

  try {
    const { key, uploadUrl } = await createPendingVideoUpload(
      spaceCheck.space.id,
      contentType,
      size,
    );
    return { key, uploadUrl, contentType };
  } catch (error) {
    console.error("CREATE_VIDEO_UPLOAD_URL_ERROR", error);
    return { error: "Failed to start the video upload" };
  }
};

type GetFileTempUrlProps = {
  key: string;
  expires?: number;
};

export const getFileTempUrl = async ({ key, expires }: GetFileTempUrlProps) => {
  const authResult = await requireAuth();
  if ("error" in authResult) {
    throw new Error(authResult.error);
  }

  const s3client = initClient();
  return s3client.presignedGetObject(
    process.env.S3_BUCKET!,
    key,
    expires ?? 24 * 3600,
  );
};
