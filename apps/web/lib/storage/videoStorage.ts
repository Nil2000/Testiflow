import {
  CopyObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createId } from "@paralleldrive/cuid2";
import { UPLOAD_VIDEO_MAX_SIZE } from "@/lib/constants";
import { VIDEO_EXTENSIONS, type VideoContentType } from "@/lib/video-upload";
import { parseS3PublicBaseUrl } from "./parseS3publicBaseUrl";

const UPLOAD_URL_TTL_SECONDS = 10 * 60;

let s3Client: S3Client | null = null;

// The minio client can't sign Content-Length or Content-Type into a PUT URL,
// so video uploads go through the AWS SDK.
function getS3Client() {
  if (s3Client) return s3Client;

  const { S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_ACCESS_KEY || !S3_SECRET_KEY) {
    throw new Error("S3 not properly configured");
  }

  const protocol = process.env.S3_USE_SSL === "true" ? "https" : "http";
  const endpoint = new URL(
    `${protocol}://${S3_ENDPOINT}:${process.env.S3_PORT || "9000"}`,
  );

  s3Client = new S3Client({
    endpoint: endpoint.origin,
    // R2 treats us-east-1 as an alias of "auto"; MinIO uses it by default.
    region: "us-east-1",
    forcePathStyle: true,
    credentials: { accessKeyId: S3_ACCESS_KEY, secretAccessKey: S3_SECRET_KEY },
    // Otherwise the SDK signs a checksum of an empty body into upload URLs.
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  return s3Client;
}

function getBucket() {
  if (!process.env.S3_BUCKET) {
    throw new Error("S3_BUCKET is not defined");
  }
  return process.env.S3_BUCKET;
}

export async function createPendingVideoUpload(
  spaceId: string,
  contentType: VideoContentType,
  size: number,
) {
  const key = `pending/${spaceId}/${createId()}${createId()}.${VIDEO_EXTENSIONS[contentType]}`;
  const uploadUrl = await getSignedUrl(
    getS3Client(),
    new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    }),
    {
      expiresIn: UPLOAD_URL_TTL_SECONDS,
      signableHeaders: new Set(["content-type", "content-length"]),
    },
  );
  return { key, uploadUrl };
}

/**
 * Checks an uploaded video and copies it to its public location. The copy means
 * an upload URL that is still valid can't replace a video after submission.
 */
export async function publishPendingVideo(
  spaceId: string,
  pendingKey: string,
): Promise<{ key: string; url: string } | { error: string }> {
  const [prefix, keySpaceId, fileName, ...rest] = pendingKey.split("/");
  if (
    prefix !== "pending" ||
    keySpaceId !== spaceId ||
    rest.length > 0 ||
    !/^[a-z0-9]+\.(mp4|webm)$/.test(fileName ?? "")
  ) {
    return { error: "Invalid video upload" };
  }

  const client = getS3Client();
  const bucket = getBucket();

  let video;
  try {
    video = await client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: pendingKey }),
    );
  } catch (error) {
    if (error instanceof Error && error.name === "NotFound") {
      return { error: "Your video upload wasn't found. Please try again." };
    }
    throw error;
  }

  const size = video.ContentLength ?? 0;
  const contentType = video.ContentType ?? "";
  if (
    size <= 0 ||
    size > UPLOAD_VIDEO_MAX_SIZE ||
    !Object.hasOwn(VIDEO_EXTENSIONS, contentType)
  ) {
    await deleteStoredVideo(pendingKey);
    return { error: "This video's size or format isn't supported" };
  }

  const key = `public/space/${spaceId}/feedbackVideo/${fileName}`;
  await client.send(
    new CopyObjectCommand({
      Bucket: bucket,
      Key: key,
      CopySource: `${bucket}/${pendingKey}`,
      // Copy exactly what was checked above, not a later re-upload.
      CopySourceIfMatch: video.ETag,
      MetadataDirective: "REPLACE",
      ContentType: contentType,
      CacheControl: "public, max-age=86400",
    }),
  );

  return { key, url: `${parseS3PublicBaseUrl()}/${key}` };
}

/** Best effort: a leftover file must not fail the visitor's submission. */
export async function deleteStoredVideo(key: string) {
  try {
    await getS3Client().send(
      new DeleteObjectCommand({ Bucket: getBucket(), Key: key }),
    );
  } catch (error) {
    console.error("DELETE_STORED_VIDEO_ERROR", error);
  }
}
