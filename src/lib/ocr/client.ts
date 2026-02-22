export interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  categoryIdOverride?: string | null;
}

export interface StoreInfo {
  name: string;
  address?: string;
  phone?: string;
  receiptNumber?: string;
}

export interface ParsedReceipt {
  store: StoreInfo;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  purchaseDate: string;
  confidence: number;
  rawText: string;
}

const OCR_PROMPT = `Analyze this receipt image and extract all information as a JSON object with this exact structure:

{
  "store": {
    "name": "Store name or 'Unknown'",
    "address": "Store address if visible",
    "phone": "Phone number if visible",
    "receiptNumber": "Receipt/transaction number"
  },
  "purchaseDate": "Date in ISO format (YYYY-MM-DD) or 'Unknown'",
  "currency": "Currency code (USD, EUR, etc.) or 'USD'",
  "items": [
    {
      "name": "Item name",
      "quantity": 1,
      "unitPrice": 10.00,
      "totalPrice": 10.00
    }
  ],
  "subtotal": 0.00,
  "tax": 0.00,
  "discount": 0.00,
  "total": 0.00,
  "confidence": 0.95,
  "rawText": "Full extracted text from receipt"
}

Extract ALL visible items with their prices. Sum up individual items to verify totals.`;

export async function processReceiptWithGroq(
  imageBase64: string
): Promise<ParsedReceipt> {
  const groqApiKey = process.env.GROQ_API_KEY;

  if (!groqApiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: OCR_PROMPT },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`,
                },
              },
            ],
          },
        ],
        max_completion_tokens: 4096,
        temperature: 0.1,
        response_format: { type: 'json_object' },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Groq API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  try {
    const parsed = JSON.parse(content);
    return {
      store: {
        name: parsed.store?.name || 'Unknown',
        address: parsed.store?.address,
        phone: parsed.store?.phone,
        receiptNumber: parsed.store?.receiptNumber,
      },
      items: parsed.items || [],
      subtotal: parsed.subtotal || 0,
      tax: parsed.tax || 0,
      discount: parsed.discount || 0,
      total: parsed.total || 0,
      currency: parsed.currency || 'USD',
      purchaseDate: parsed.purchaseDate || new Date().toISOString().split('T')[0],
      confidence: parsed.confidence || 0.5,
      rawText: parsed.rawText || '',
    };
  } catch {
    return {
      store: { name: 'Unknown' },
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
      currency: 'USD',
      purchaseDate: new Date().toISOString().split('T')[0],
      confidence: 0,
      rawText: content,
    };
  }
}

export async function processReceiptWithGemini(
  imageBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<ParsedReceipt> {
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: OCR_PROMPT },
              {
                inlineData: {
                  mimeType,
                  data: imageBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

  try {
    const parsed = JSON.parse(content);
    return {
      store: {
        name: parsed.store?.name || 'Unknown',
        address: parsed.store?.address,
        phone: parsed.store?.phone,
        receiptNumber: parsed.store?.receiptNumber,
      },
      items: parsed.items || [],
      subtotal: parsed.subtotal || 0,
      tax: parsed.tax || 0,
      discount: parsed.discount || 0,
      total: parsed.total || 0,
      currency: parsed.currency || 'USD',
      purchaseDate: parsed.purchaseDate || new Date().toISOString().split('T')[0],
      confidence: parsed.confidence || 0.5,
      rawText: parsed.rawText || '',
    };
  } catch {
    return {
      store: { name: 'Unknown' },
      items: [],
      subtotal: 0,
      tax: 0,
      discount: 0,
      total: 0,
      currency: 'USD',
      purchaseDate: new Date().toISOString().split('T')[0],
      confidence: 0,
      rawText: content,
    };
  }
}

export async function processReceiptFromUrl(
  imageUrl: string
): Promise<ParsedReceipt> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  const base64DataUrl = await blobToBase64(blob);

  // Extract pure base64 without data URI prefix
  const cleanBase64 = base64DataUrl.includes(',') ? base64DataUrl.split(',')[1] : base64DataUrl;

  if (process.env.GEMINI_API_KEY) {
    return processReceiptWithGemini(cleanBase64, mimeType);
  }
  return processReceiptWithGroq(cleanBase64);
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
