import { NextRequest, NextResponse } from 'next/server';
import { processReceiptWithGroq, processReceiptWithGemini } from '@/lib/ocr/client';
import { assessReceiptQuality } from '@/lib/llm/receipt-quality';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, base64Image, forceCloudOcr } = await request.json();

    if (!imageUrl && !base64Image) {
      return NextResponse.json(
        { error: 'Image URL or base64Image is required' },
        { status: 400 }
      );
    }

    let result;
    if (base64Image) {
      // Strip data:image/... prefix if present
      const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, '');
      
      const assessment = await assessReceiptQuality(cleanBase64);
      if (!assessment.isValid) {
        throw new Error(assessment.reason);
      }

      if (process.env.GEMINI_API_KEY && !forceCloudOcr) {
        result = await processReceiptWithGemini(cleanBase64, 'image/jpeg');
      } else {
        result = await processReceiptWithGroq(cleanBase64);
      }
    } else {
      result = await processReceiptFromUrl(imageUrl);
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('OCR processing error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'OCR processing failed',
      },
      { status: 500 }
    );
  }
}

async function processReceiptFromUrl(imageUrl: string) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error('Failed to fetch image');
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!contentType.startsWith('image/')) {
    throw new Error('URL must point to an image');
  }

  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');

  // Perform a pre-flight quality check using a vision LLM
  const assessment = await assessReceiptQuality(base64);
  if (!assessment.isValid) {
    throw new Error(assessment.reason); // e.g. [NOT_A_RECEIPT] ...
  }

  if (process.env.GEMINI_API_KEY) {
    return processReceiptWithGemini(base64, contentType);
  }
  return processReceiptWithGroq(base64);
}
