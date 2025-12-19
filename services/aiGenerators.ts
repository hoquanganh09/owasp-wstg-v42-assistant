/**
 * AI-powered auto-generators for PoC, reports, and vulnerability scanning
 */
import { GoogleGenAI } from "@google/genai";

const CONFIG = {
    model: 'gemini-2.5-flash',
};

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing");
    return new GoogleGenAI({ apiKey });
};

/**
 * Generate Proof of Concept code for a vulnerability
 */
export async function generatePoCCode(
    vulnType: string,
    target: string,
    description: string
): Promise<string> {
    try {
        const ai = getClient();

        const prompt = `
      Bạn là chuyên gia bảo mật. Tạo Proof of Concept (PoC) code cho vulnerability sau:
      
      Loại lỗ hổng: ${vulnType}
      Target: ${target}
      Mô tả: ${description}
      
      Yêu cầu:
      1. Tạo PoC code có thể chạy được (Python, cURL, hoặc HTTP request)
      2. Thêm comments giải thích
      3. An toàn cho môi trường test
      4. Không gây damage thực sự
      
      Trả về chỉ code, không giải thích thêm.
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
        });

        return response.text || '# Không thể tạo PoC';
    } catch (error) {
        console.error("Error generating PoC:", error);
        throw error;
    }
}

/**
 * Generate vulnerability report from findings
 */
export async function generateVulnReport(
    title: string,
    wstgId: string,
    description: string,
    target: string,
    poc: string
): Promise<{
    vulnDescription: string;
    impact: string;
    recommendation: string;
    references: string;
}> {
    try {
        const ai = getClient();

        const prompt = `
      Bạn là chuyên gia bảo mật viết báo cáo. Tạo báo cáo chi tiết cho vulnerability sau:
      
      Title: ${title}
      WSTG ID: ${wstgId}
      Target: ${target}
      Description: ${description}
      PoC: ${poc}
      
      Trả về JSON với format:
      {
        "vulnDescription": "Mô tả chi tiết về lỗ hổng (2-3 đoạn)",
        "impact": "Tác động của lỗ hổng (business impact, technical impact)",
        "recommendation": "Các bước khắc phục cụ thể",
        "references": "Links tham khảo (OWASP, CWE, etc.)"
      }
      
      Viết bằng tiếng Việt. Chỉ trả về JSON, không Markdown.
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if (!text) throw new Error("No response");

        return JSON.parse(text);
    } catch (error) {
        console.error("Error generating report:", error);
        throw error;
    }
}

/**
 * Analyze URL and suggest security tests
 */
export async function analyzeURLForTests(
    url: string
): Promise<{ tests: string[]; reasoning: string }> {
    try {
        const ai = getClient();

        const prompt = `
      Phân tích URL sau và đề xuất các bài test bảo mật phù hợp theo OWASP WSTG:
      
      URL: ${url}
      
      Dựa trên URL path, params, và pattern:
      1. Xác định loại chức năng (login, search, upload, API, etc.)
      2. Đề xuất 5-10 WSTG test IDs phù hợp nhất
      3. Giải thích ngắn gọn tại sao
      
      Trả về JSON:
      {
        "tests": ["WSTG-INPV-01", "WSTG-INPV-05", ...],
        "reasoning": "Giải thích..."
      }
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if (!text) throw new Error("No response");

        return JSON.parse(text);
    } catch (error) {
        console.error("Error analyzing URL:", error);
        throw error;
    }
}

export async function generateRemediationCode(
    vulnType: string,
    language: string = 'javascript'
): Promise<string> {
    try {
        const ai = getClient();

        const prompt = `
      Tạo code snippet để khắc phục lỗ hổng "${vulnType}" bằng ${language}.
      
      Yêu cầu:
      1. Code thực tế có thể sử dụng được
      2. Best practices
      3. Comments giải thích
      
      Trả về chỉ code.
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
        });

        return response.text || '// Không thể tạo code';
    } catch (error) {
        console.error("Error generating remediation:", error);
        throw error;
    }
}

/**
 * Scan target URL for technology stack and suggest tests
 */
export async function scanTargetURL(url: string): Promise<{
    techStack: string[];
    suggestedTests: { wstgId: string; title: string; priority: 'High' | 'Medium' | 'Low'; reason: string }[];
    targetType: string;
    risks: string[];
}> {
    try {
        const ai = getClient();

        const prompt = `
      Bạn là chuyên gia pentest. Phân tích URL/target này và đề xuất các bài test:
      
      URL: ${url}
      
      Nhiệm vụ:
      1. Xác định loại target (Web App, API, Admin Panel, E-commerce, etc.)
      2. Phát hiện technology stack có thể dựa trên URL pattern
      3. Đề xuất 10-15 WSTG tests phù hợp nhất với priority
      4. Liệt kê các rủi ro tiềm ẩn
      
      Trả về JSON:
      {
        "targetType": "Web Application / REST API / Admin Panel / etc.",
        "techStack": ["React", "Node.js", "PostgreSQL", ...],
        "suggestedTests": [
          {
            "wstgId": "WSTG-ATHN-04",
            "title": "Auth Bypass",
            "priority": "High",
            "reason": "URL có path /login..."
          }
        ],
        "risks": ["SQL Injection risk due to...", "XSS in search..."]
      }
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if (!text) throw new Error("No response");

        return JSON.parse(text);
    } catch (error) {
        console.error("Error scanning URL:", error);
        throw error;
    }
}

/**
 * Suggest next tests based on completed tests
 */
export async function suggestNextTests(
    completedWstgIds: string[],
    projectType: string
): Promise<{ wstgId: string; title: string; reason: string }[]> {
    try {
        const ai = getClient();

        const prompt = `
      Dựa trên các WSTG tests đã hoàn thành, đề xuất tests tiếp theo:
      
      Project Type: ${projectType}
      Completed Tests: ${completedWstgIds.join(', ')}
      
      Đề xuất 5 tests tiếp theo quan trọng nhất chưa được thực hiện.
      
      Trả về JSON array:
      [
        {
          "wstgId": "WSTG-XXX-XX",
          "title": "Test name",
          "reason": "Lý do nên test tiếp theo..."
        }
      ]
    `;

        const response = await ai.models.generateContent({
            model: CONFIG.model,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if (!text) throw new Error("No response");

        return JSON.parse(text);
    } catch (error) {
        console.error("Error suggesting tests:", error);
        return [];
    }
}

