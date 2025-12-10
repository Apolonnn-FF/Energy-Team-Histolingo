import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LessonContent } from "../types";

// Initialize Gemini Client
// CRITICAL: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const lessonSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Заголовок урока" },
    theory: { type: Type.STRING, description: "Образовательный контент для школьников на русском языке. Примерно 150-200 слов." },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "Вопрос на русском" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Массив из 4 вариантов ответов на русском"
          },
          correctIndex: { type: Type.INTEGER, description: "Индекс (0-3) правильного ответа" },
          explanation: { type: Type.STRING, description: "Краткое объяснение правильного ответа на русском" }
        },
        required: ["question", "options", "correctIndex", "explanation"]
      }
    }
  },
  required: ["title", "theory", "questions"]
};

export const generateLesson = async (topic: string, grade: number): Promise<LessonContent> => {
  const modelId = "gemini-2.5-flash"; 
  
  const prompt = `Создай урок истории для ученика ${grade} класса на тему "${topic}".
  Контент должен быть увлекательным, понятным и образовательным. Язык: Русский.
  Составь 3 вопроса с множественным выбором для проверки понимания.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: lessonSchema,
        systemInstruction: "Ты опытный школьный учитель истории. Делай обучение интересным. Весь контент строго на русском языке.",
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as LessonContent;
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback content in case of API failure (or quota issues)
    return {
      title: "Ошибка загрузки урока",
      theory: "Мы не смогли сгенерировать урок в данный момент. Пожалуйста, проверьте подключение к интернету или попробуйте позже.",
      questions: []
    };
  }
};

export const generateExamPrep = async (grade: number, subject: string): Promise<LessonContent> => {
  const modelId = "gemini-2.5-flash";
  const prompt = `Создай тест для подготовки к экзамену по предмету ${subject} для ${grade} класса. 
  Охвати различные важные темы. Сначала дай краткое описание того, что будет в тесте. Язык: Русский.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: lessonSchema,
        systemInstruction: "Ты экзаменатор. Создавай сложные, но справедливые вопросы на русском языке.",
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as LessonContent;
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: "Ошибка подготовки к экзамену",
      theory: "Не удалось сгенерировать вопросы для экзамена.",
      questions: []
    };
  }
};