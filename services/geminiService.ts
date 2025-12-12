import { GoogleGenAI, Type, Schema } from "@google/genai";
import { LessonContent, CareerQuestion, CareerResult } from "../types";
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
  console.log("Generating lesson for:", topic, "Grade:", grade);
  console.log("API Key present:", !!process.env.API_KEY);
  const modelId = "gemini-1.5-flash";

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
    return {
      title: topic,
      theory: `(Оффлайн режим) ${topic} — это удивительная страница истории. В это время люди создавали великие памятники, развивали культуру и науку. Древний Египет известен своими пирамидами, Греция — философией, а Рим — правом и дорогами. Изучение истории помогает нам понять настоящее.`,
      questions: [
        {
          question: "Что из перечисленного относится к теме урока?",
          options: ["Пирамиды и Фараоны", "Рыцари и Замки", "Космос и Ракеты", "Компьютеры"],
          correctIndex: 0,
          explanation: "Это ключевой символ данной эпохи."
        },
        {
          question: "Почему это важно изучать?",
          options: ["Чтобы сдать экзамен", "Чтобы понимать развитие общества", "Просто так", "Это не важно"],
          correctIndex: 1,
          explanation: "История учит нас на ошибках и достижениях прошлого."
        },
        {
          question: "Какой основной источник знаний об этом периоде?",
          options: ["Археологические раскопки", "В интернете написали", "Рассказы друзей", "Фильмы"],
          correctIndex: 0,
          explanation: "Археология дает самые точные данные о древнем мире."
        }
      ]
    };
  }
};

export const generateExamPrep = async (grade: number, subject: string): Promise<LessonContent> => {
  const modelId = "gemini-1.5-flash";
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

const careerQuestionsSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["id", "question", "options"]
      }
    }
  },
  required: ["questions"]
};

const careerResultSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    profession: { type: Type.STRING },
    description: { type: Type.STRING },
    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
    roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["profession", "description", "skills", "roadmap"]
};

export const generateCareerQuestions = async (): Promise<CareerQuestion[]> => {
  const modelId = "gemini-1.5-flash";
  const prompt = `Составь 5 вопросов для профориентации школьника. Вопросы должны быть направлены на выявление интересов, сильных сторон и предпочтений в работе. Для каждого вопроса предложи 4 варианта ответа. Язык: Русский.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: careerQuestionsSchema,
        systemInstruction: "Ты консультант по профориентации.",
      }
    });

    if (response.text) {
      return JSON.parse(response.text).questions as CareerQuestion[];
    }
    throw new Error("No content generated");
  } catch (error) {

    console.error("Gemini Error:", error);
    // Fallback questions to prevent crash
    return [
      { id: 1, question: "Какие школьные предметы тебе нравятся больше всего?", options: ["Математика и Физика", "История и Литература", "Биология и Химия", "Физкультура и Труды"] },
      { id: 2, question: "Как ты предпочитаешь работать?", options: ["В команде", "В одиночку", "Руководить другими", "С техникой/инструментами"] },
      { id: 3, question: "Что для тебя важнее в будущей работе?", options: ["Высокая зарплата", "Помощь людям", "Творчество", "Стабильность"] },
      { id: 4, question: "Какое хобби тебе ближе?", options: ["Компьютерные игры/Прогр.", "Чтение/Письмо", "Спорт", "Рисование/Музыка"] },
      { id: 5, question: "Где бы ты хотел работать?", options: ["В офисе", "На улице/В движении", "Из дома", "В лаборатории"] }
    ];
  }
};

export const analyzeCareerAnswers = async (questions: CareerQuestion[], answers: number[]): Promise<CareerResult> => {
  const modelId = "gemini-1.5-flash";

  // Format Q&A for the prompt
  let transcript = "";
  questions.forEach((q, idx) => {
    transcript += `Q: ${q.question}\nA: ${q.options[answers[idx]]}\n\n`;
  });

  const prompt = `На основе следующих ответов ученика, предложи наиболее подходящую будущую профессию.
  
  ${transcript}
  
  Дай развернутое описание, список необходимых ключевых навыков и краткий план развития (roadmap). Язык: Русский.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: careerResultSchema,
        systemInstruction: "Ты карьерный консультант. Будь вдохновляющим и конкретным.",
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as CareerResult;
    }
    throw new Error("No content generated");
  } catch (error) {
    console.error("Gemini Error:", error);

    const counts = [0, 0, 0, 0];
    answers.forEach(a => {
      if (a >= 0 && a <= 3) counts[a]++;
    });

    const maxIdx = counts.indexOf(Math.max(...counts));

    if (maxIdx === 0) {
      return {
        profession: "IT-Специалист / Инженер",
        description: "Тебе нравится работать с технологиями, решать логические задачи и структурировать информацию. Ты ценишь точность и инновации.",
        skills: ["Программирование", "Логическое мышление", "Анализ данных", "Английский язык"],
        roadmap: ["Изучи основы Python", "Попробуй создать свой сайт", "Участвуй в олимпиадах по математике"]
      };
    } else if (maxIdx === 1) {
      return {
        profession: "Юрист / Журналист / Психолог",
        description: "Ты отлично взаимодействуешь с людьми и информацией. Тебе важно понимать суть вещей и помогать другим через слово и закон.",
        skills: ["Коммуникация", "Критическое мышление", "Эмпатия", "Работа с текстом"],
        roadmap: ["Читай больше классики", "Попробуй писать статьи", "Участвуй в дебатах"]
      };
    } else if (maxIdx === 2) {
      return {
        profession: "Врач / Биотехнолог / Эколог",
        description: "Тебя привлекает устройство мира и жизни. Ты стремишься приносить пользу через науку и заботу о здоровье или природе.",
        skills: ["Внимательность", "Ответственность", "Знание биологии/химии", "Исследовательский навык"],
        roadmap: ["Углубись в биологию и химию", "Посети научный музей", "Узнай о первой помощи"]
      };
    } else {
      return {
        profession: "Дизайнер / Архитектор / Предприниматель",
        description: "Ты любишь создавать новое, будь то искусство, механизмы или бизнес-идеи. Свобода и результат для тебя важнее всего.",
        skills: ["Креативность", "Пространственное мышление", "Управление проектами", "Дизайн"],
        roadmap: ["Начни вести скетчбук", "Изучи основы дизайна", "Придумай свой мини-проект"]
      };
    }
  }
};