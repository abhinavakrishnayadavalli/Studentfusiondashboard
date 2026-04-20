import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

function parseS3Url(s) {
  // supports: s3://bucket/key
  if (!s?.startsWith("s3://")) return null;
  const withoutScheme = s.slice("s3://".length);
  const idx = withoutScheme.indexOf("/");
  if (idx <= 0) return null;
  return {
    bucket: withoutScheme.slice(0, idx),
    key: withoutScheme.slice(idx + 1),
  };
}

export function makeS3ClientFromEnv(env) {
  const region = env.AWS_REGION;
  if (!region) return null;
  return new S3Client({
    region,
    credentials:
      env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
        ? {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
          }
        : undefined,
  });
}

export async function resolveImageUrl({ image_url, s3Client }) {
  const parsed = parseS3Url(image_url);
  if (!parsed) return image_url;
  if (!s3Client) return image_url;
  const cmd = new GetObjectCommand({ Bucket: parsed.bucket, Key: parsed.key });
  return await getSignedUrl(s3Client, cmd, { expiresIn: 60 * 10 });
}

