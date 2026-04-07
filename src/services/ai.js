import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

/**
 * Sends a prompt to the AI service and returns the text response.
 * @param {string} prompt - The user prompt
 * @param {string} systemInstruction - (Optional) Instructions for the AI behavior
 */
export async function fetchAIResponse(prompt, systemInstruction = "") {
  if (!API_KEY || API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
    return "⚠️ Vui lòng cấu hình API_KEY để sử dụng tính năng này.";
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-flash-preview",
      systemInstruction: systemInstruction || "Bạn là một trợ lý học ngôn ngữ thông minh, thân thiện của hệ thống LinguHub. Bạn giúp người dùng học Tiếng Anh và Tiếng Trung. Trả lời bằng Tiếng Việt súc tích, dễ hiểu."
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("LinguHub AI Error:", error);
    return "Xin lỗi, hệ thống gặp chút trục trặc khi kết nối. Vui lòng thử lại sau!";
  }
}

/**
 * Specialized helper to explain a word in context
 */
export async function explainWord(word, context = "") {
  const prompt = `Giải thích từ "${word}" ${context ? `trong ngữ cảnh: "${context}"` : ""}. Bao gồm: Nghĩa chính, cách dùng trong thực tế và 1 ví dụ cụ thể.`;
  return fetchAIResponse(prompt);
}

/**
 * Specialized helper to check and explain grammar
 */
export async function checkGrammarAI(text) {
  const prompt = `Kiểm tra lỗi ngữ pháp cho đoạn văn sau: "${text}". Nếu có lỗi, hãy sửa lại cho đúng và giải thích tại sao. Nếu không có lỗi, hãy khen ngợi và gợi ý một cách viết tự nhiên hơn.`;
  return fetchAIResponse(prompt);
}
