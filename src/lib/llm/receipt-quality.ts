export interface QualityAssessment {
  isValid: boolean;
  reason: string;
}

const QUALITY_PROMPT = `You are a strict, highly efficient Receipt Quality Assessor.
Your ONLY job is to determine if the provided image is a legible, valid receipt.
DO NOT extract line items. DO NOT be conversational.

RULES:
1. If the image is CLEARLY a receipt and legible, return {"isValid": true, "reason": "Valid receipt."}
2. If the image is NOT a receipt (e.g., photo of a person, animal, random object, handwritten note), return {"isValid": false, "reason": "[NOT_A_RECEIPT] The image does not appear to be a receipt. Please scan a valid store receipt."}
3. If the image IS a receipt but completely unreadable/blurry, return {"isValid": false, "reason": "[BLURRY] The receipt is too blurry to read. Please retake the photo with better focus and lighting."}
4. If the receipt is cut off and missing essential parts like line items, return {"isValid": false, "reason": "[INCOMPLETE] The receipt is cut off. Ensure the entire receipt, including items, is visible."}

Return STRICTLY a JSON object with this exact structure:
{
  "isValid": boolean,
  "reason": "Concise explanation following the rules above"
}`;

export async function assessReceiptQuality(imageBase64: string): Promise<QualityAssessment> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.warn('GROQ_API_KEY missing, skipping quality assessment.');
    return { isValid: true, reason: 'Skipped due to missing API key' };
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.2-90b-vision-preview', // Or the optimal vision model Groq provides
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: QUALITY_PROMPT },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        temperature: 0.1, // Very low temp for deterministic JSON output
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      console.error('Groq vision API error:', await response.text());
      // Fail open if the API fails so we don't block the user completely
      return { isValid: true, reason: 'Assessment failed, proceeding.' };
    }

    const data = await response.json();
    const content = JSON.parse(data.choices[0].message.content);

    return {
      isValid: Boolean(content.isValid),
      reason: content.reason || 'Unknown reason',
    };
  } catch (error) {
    console.error('Failed to parse quality assessment:', error);
    return { isValid: true, reason: 'Error parsing assessment.' };
  }
}
