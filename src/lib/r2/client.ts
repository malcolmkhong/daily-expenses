import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.NEXT_PUBLIC_R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'receipts';

export const r2Client = new S3Client({
  region: 'auto',
  endpoint: R2_ACCOUNT_ID
    ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
    : undefined,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
});

export function getR2BucketName(): string {
  return R2_BUCKET_NAME;
}

export async function getSignedDownloadUrl(
  fileKey: string,
  expiresIn: number = 900
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: fileKey,
  });

  return getSignedUrl(r2Client, command, { expiresIn });
}

export function getPublicUrl(fileKey: string): string {
  const bucketUrl = process.env.NEXT_PUBLIC_R2_BUCKET_URL;

  if (!bucketUrl) {
    throw new Error('R2 bucket URL not configured');
  }

  return `${bucketUrl}/${fileKey}`;
}
