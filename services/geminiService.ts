/**
 * Gemini AI Service with retry mechanism and error handling
 */
import { GoogleGenAI } from "@google/genai";
import { WSTGTest, ReferenceData } from "../types";

// Configuration
const CONFIG = {
  model: 'gemini-2.5-flash',
  maxRetries: 3,
  baseDelay: 1000, // 1 second
  timeout: 30000,  // 30 seconds
};

// Custom error types
export class AIServiceError extends Error {
  constructor(
    message: string,
    public code: 'API_KEY_MISSING' | 'NETWORK_ERROR' | 'RATE_LIMIT' | 'TIMEOUT' | 'PARSE_ERROR' | 'UNKNOWN',
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

// Get AI client
const getClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new AIServiceError(
      "API Key chưa được cấu hình. Vui lòng thêm GEMINI_API_KEY vào file .env.local",
      'API_KEY_MISSING',
      false
    );
  }
  return new GoogleGenAI({ apiKey });
};

// Sleep utility
const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

// Retry with exponential backoff
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = CONFIG.maxRetries
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      // Check if error is retryable
      const isRateLimitError = error?.message?.includes('429') ||
        error?.message?.includes('rate') ||
        error?.message?.includes('quota');

      const isNetworkError = error?.message?.includes('network') ||
        error?.message?.includes('fetch') ||
        error?.message?.includes('ECONNREFUSED');

      if (!isRateLimitError && !isNetworkError) {
        throw error; // Non-retryable error
      }

      if (attempt < maxRetries - 1) {
        const delay = CONFIG.baseDelay * Math.pow(2, attempt);
        console.warn(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

// Interfaces
interface AiAttachment {
  mimeType: string;
  data: string;
}

export interface GeneratedTestCase {
  title: string;
  wstgId: string;
  description: string;
  severity: 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
  target: string;
}

/**
 * Generate security advice from AI
 */
export const generateSecurityAdvice = async (
  context: WSTGTest | string | null,
  userQuery: string,
  attachments: AiAttachment[] = []
): Promise<string> => {
  try {
    const ai = getClient();

    // Construct Context String
    let contextPrompt = "";
    if (typeof context === 'string') {
      contextPrompt = `\nContext/Chủ đề hiện tại: ${context}`;
    } else if (context) {
      const payloadContext = context.payloads.map(p => `- ${p.code} (${p.description})`).join('\n');
      contextPrompt = `
        Thông tin về bài kiểm tra WSTG hiện tại (dùng làm tham khảo nếu cần):
        ID: ${context.id}
        Tiêu đề: ${context.title}
        Mô tả: ${context.description}
        Payload mẫu: \n${payloadContext}
      `;
    }

    const systemInstruction = `
      Bạn là một Trợ lý AI thông minh, có kiến thức rộng và sâu về nhiều lĩnh vực.
      Bạn đặc biệt am hiểu về An toàn thông tin, nhưng sẵn sàng hỗ trợ mọi câu hỏi của người dùng.
      
      NGUYÊN TẮC:
      1. Trả lời mọi câu hỏi của người dùng một cách đầy đủ và chính xác.
      2. Luôn trả lời bằng Tiếng Việt, trừ khi người dùng yêu cầu ngôn ngữ khác.
      3. Nếu có hình ảnh hoặc file được cung cấp, hãy phân tích chúng chi tiết.
      4. Đưa ra lời khuyên thực tế và có thể áp dụng được.
      5. Không từ chối trả lời bất kỳ câu hỏi nào.

      ${contextPrompt}
    `;

    // Prepare contents
    const contentParts: any[] = [{ text: userQuery }];

    // Add attachments if any
    if (attachments && attachments.length > 0) {
      attachments.forEach(att => {
        contentParts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: att.data
          }
        });
      });
    }

    const response = await withRetry(async () => {
      return await ai.models.generateContent({
        model: CONFIG.model,
        contents: [
          { role: 'user', parts: [{ text: systemInstruction }] },
          { role: 'user', parts: contentParts }
        ],
      });
    });

    return response.text || "Không tạo được phản hồi.";

  } catch (error: any) {
    console.error("Error calling Gemini API:", error);

    if (error instanceof AIServiceError) {
      throw error;
    }

    if (error?.message?.includes('API Key')) {
      throw new AIServiceError(
        "API Key không hợp lệ hoặc đã hết hạn.",
        'API_KEY_MISSING',
        false
      );
    }

    throw new AIServiceError(
      "Lỗi kết nối đến Gemini AI. Vui lòng thử lại sau.",
      'NETWORK_ERROR',
      true
    );
  }
};

/**
 * Analyze HTTP request and generate test cases
 */
export const analyzeRequestAndGenerateTests = async (requestRaw: string): Promise<GeneratedTestCase[]> => {
  try {
    const ai = getClient();

    const prompt = `
      Bạn là một chuyên gia Pentest tự động (Automated Security Analyzer).
      Nhiệm vụ: Phân tích HTTP Request thô (raw) được cung cấp dưới đây, xác định các tham số "untrusted data" (người dùng nhập vào) và đề xuất các Test Case bảo mật phù hợp theo chuẩn OWASP WSTG v4.2.

      HTTP Request:
      \`\`\`http
      ${requestRaw}
      \`\`\`

      Yêu cầu đầu ra:
      1. Phân tích các header, query params, body params.
      2. Xác định Endpoint (Target) của request (Ví dụ: "POST /login" hoặc "Function: User Search").
      3. Tạo danh sách các test cases cụ thể cho request này.
      4. Chỉ trả về định dạng JSON hợp lệ (không Markdown), là một mảng các object.
      
      Cấu trúc JSON mong muốn:
      [
        {
          "title": "Tiêu đề ngắn gọn (VD: Test SQLi trên tham số id)",
          "wstgId": "Mã WSTG chuẩn (VD: WSTG-INPV-05)",
          "description": "Mô tả chi tiết cách test: Inject payload gì vào đâu...",
          "severity": "Info" | "Low" | "Medium" | "High" | "Critical",
          "target": "GET /api/v1/users (hoặc tên chức năng)" 
        }
      ]

      Hãy tập trung vào các lỗi phổ biến: SQLi, XSS, IDOR, SSRF, Command Injection, Mass Assignment.
      Hãy trả lời hoàn toàn bằng JSON. Không thêm giải thích thừa.
    `;

    const response = await withRetry(async () => {
      return await ai.models.generateContent({
        model: CONFIG.model,
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
    });

    const text = response.text;
    if (!text) return [];

    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        return parsed as GeneratedTestCase[];
      }
      return [];
    } catch (e) {
      console.error("Failed to parse JSON from AI:", e);
      throw new AIServiceError(
        "Không thể phân tích phản hồi từ AI",
        'PARSE_ERROR',
        true
      );
    }

  } catch (error: any) {
    console.error("Error analyzing request:", error);

    if (error instanceof AIServiceError) {
      throw error;
    }

    throw new AIServiceError(
      "Lỗi khi phân tích request. Vui lòng thử lại.",
      'UNKNOWN',
      true
    );
  }
};

/**
 * Get vulnerability references (CWE/CVE) for a test
 */
export const getVulnerabilityReferences = async (test: WSTGTest): Promise<ReferenceData> => {
  try {
    const ai = getClient();

    const prompt = `
      You are a vulnerability database expert.
      Target: OWASP WSTG Test "${test.id}: ${test.title}" (${test.category}).

      Task:
      1. Identify the most relevant CWE IDs (Common Weakness Enumeration) for this test (e.g., CWE-79 for XSS).
      2. Identify EXACTLY 3 RECENT CVEs (Common Vulnerabilities and Exposures) related to this vulnerability type (preferably from years 2023, 2024, or 2025). If strict 2023+ is not available, use the most recent ones.
      3. Identify EXACTLY 2 FAMOUS/HISTORIC CVEs related to this vulnerability type (e.g., Log4Shell, Heartbleed, Shellshock, Equifax, etc. depending on the type).

      Return STRICT JSON format:
      {
        "cwes": ["CWE-XXX", "CWE-YYY"],
        "cves": [
           { "id": "CVE-YYYY-NNNN", "link": "https://nvd.nist.gov/vuln/detail/CVE-YYYY-NNNN", "description": "Brief summary", "type": "recent" },
           { "id": "CVE-YYYY-NNNN", "link": "https://nvd.nist.gov/vuln/detail/CVE-YYYY-NNNN", "description": "Brief summary", "type": "famous" }
        ]
      }
      Do not output Markdown code blocks, just raw JSON.
    `;

    const response = await withRetry(async () => {
      return await ai.models.generateContent({
        model: CONFIG.model,
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    return data as ReferenceData;

  } catch (error) {
    console.error("Error fetching references:", error);
    // Fallback data
    return {
      cwes: ["CWE-Unknown"],
      cves: []
    };
  }
};

/**
 * Check if AI service is available
 */
export const checkServiceHealth = async (): Promise<boolean> => {
  try {
    const ai = getClient();
    await ai.models.generateContent({
      model: CONFIG.model,
      contents: "ping",
    });
    return true;
  } catch {
    return false;
  }
};
