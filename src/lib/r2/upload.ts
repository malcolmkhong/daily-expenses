import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.NEXT_PUBLIC_R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'receipts';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: R2_ACCOUNT_ID
    ? `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`
    : undefined,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
});

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export type UploadProgressCallback = (progress: UploadProgress) => void;

export async function generateUploadUrl(
  userId: string,
  fileName: string,
  contentType: string
): Promise<{ uploadUrl: string; fileKey: string; expiresAt: number }> {
  const timestamp = Date.now();
  const fileKey = `receipts/${userId}/${timestamp}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: fileKey,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(r2Client, command, {
    expiresIn: 900,
  });

  const expiresAt = Date.now() + 900 * 1000;

  return { uploadUrl, fileKey, expiresAt };
}

export async function uploadToR2(
  file: File | Blob,
  uploadUrl: string,
  onProgress?: UploadProgressCallback
): Promise<{ success: boolean; fileKey?: string; error?: string }> {
  try {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: `Upload failed: ${errorText}` };
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
}

export async function uploadReceiptImage(
  file: File,
  userId: string,
  onProgress?: UploadProgressCallback
): Promise<{
  success: boolean;
  fileKey?: string;
  imageUrl?: string;
  error?: string;
}> {
  try {
    const { uploadUrl, fileKey, expiresAt } = await generateUploadUrl(
      userId,
      file.name,
      file.type
    );

    const result = await uploadToR2(file, uploadUrl, onProgress);

    if (!result.success) {
      return { success: false, error: result.error };
    }

    const imageUrl = await generatePublicUrl(fileKey, expiresAt);

    return { success: true, fileKey, imageUrl };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
}

export async function generatePublicUrl(
  fileKey: string,
  expiresAt: number
): Promise<string> {
  const bucketUrl = process.env.NEXT_PUBLIC_R2_BUCKET_URL;

  if (!bucketUrl) {
    throw new Error('R2 bucket URL not configured');
  }

  return `${bucketUrl}/${fileKey}?X-Amz-Expires=900&X-Amz-Date=${new Date(
    expiresAt
  )
    .toISOString()
    .replace(/[:-]|\.\d{3}/g, '')}`;
}
