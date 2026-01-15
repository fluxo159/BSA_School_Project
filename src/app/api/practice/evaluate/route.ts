import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getTopic } from "@/lib/catalog";
import { getChecklistSection } from "@/lib/checklists";
import { getCaseForTopic } from "@/lib/cases";
import { getPracticeGuideText } from "@/lib/practice-guides";

export const runtime = "nodejs";

const extractJson = (value: string) => {
  const start = value.indexOf("{");
  const end = value.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(value.slice(start, end + 1));
  } catch {
    return null;
  }
};

const sanitizeRows = (rows: string[][]) =>
  rows
    .map((row) => row.map((cell) => cell.trim()))
    .filter((row) => row.some((cell) => cell.length));

const fallbackScore = (filledCount: number) =>
  Math.min(100, Math.max(40, filledCount * 12));

const truncateText = (value: string, maxLength: number) =>
  value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;

export async function POST(request: Request) {
  const body = await request.json();
  const courseCode = String(body.courseCode || "").trim();
  const topicId = String(body.topicId || "").trim();
  const studentName = String(body.studentName || "").trim();

  const topic = getTopic(courseCode, topicId);
  if (!topic) {
    return NextResponse.json(
      { message: "Тема не найдена." },
      { status: 404 }
    );
  }

  const caseData = getCaseForTopic(courseCode, topicId, studentName);
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.EVAL_MODEL || "gpt-4o-mini";
  const checklistText = await getChecklistSection(courseCode, topic.id);
  const checklistSnippet = checklistText
    ? truncateText(checklistText, 1600)
    : "";
  const guideText = await getPracticeGuideText(topic.id);
  const guideSnippet = guideText ? truncateText(guideText, 1400) : "";

  if (body.task?.type === "table") {
    const columns = body.task.columns || [];
    const rows = sanitizeRows(body.rows || []);
    const preview = rows.slice(0, 10).map((row) => row.join(" | "));

    if (!apiKey) {
      const score = fallbackScore(rows.length);
      return NextResponse.json({
        result: {
          score,
          summary: `Заполнено строк: ${rows.length}.`,
          suggestions: ["Добавь больше конкретики", "Проверь уникальность строк"],
        },
      });
    }

    const client = new OpenAI({ apiKey });
    const response = await client.chat.completions.create({
      model,
      temperature: 0.2,
      max_tokens: 700,
      messages: [
        {
          role: "system",
          content:
            "Ты наставник по бизнес-анализу. Оцени таблицу и верни JSON: {score, summary, issues[], suggestions[]}. Без Markdown.",
        },
        {
          role: "user",
          content: [
            `Тема: ${topic.title}`,
            `Описание: ${topic.description}`,
            `Сценарий: ${body.task.scenario}`,
            `Кейс: ${caseData.title}`,
            `Контекст: ${caseData.summary}`,
            `Ученик: ${studentName || "аноним"}`,
            guideSnippet ? `Условия задания (сокращенно):\n${guideSnippet}` : "",
            `Колонки: ${columns.join(", ")}`,
            checklistSnippet
              ? `Чек-лист проверки (сокращенно):\n${checklistSnippet}`
              : "",
            "Примеры строк:",
            preview.join("\n") || "(нет строк)",
          ].join("\n"),
        },
      ],
    });

    const text = response.choices[0]?.message?.content ?? "";
    const parsed = extractJson(text);
    if (!parsed) {
      return NextResponse.json({
        result: {
          score: fallbackScore(rows.length),
          summary: "AI ответил в неверном формате.",
          suggestions: ["Проверь структуру таблицы"],
        },
      });
    }

    return NextResponse.json({
      result: {
        score: parsed.score ?? fallbackScore(rows.length),
        summary: parsed.summary,
        issues: Array.isArray(parsed.issues) ? parsed.issues : undefined,
        suggestions: Array.isArray(parsed.suggestions)
          ? parsed.suggestions
          : undefined,
      },
    });
  }

  const text = String(body.text || "").trim();
  if (!apiKey) {
    const score = Math.min(100, Math.max(35, Math.floor(text.length / 60)));
    return NextResponse.json({
      result: {
        score,
        summary: text.length
          ? `Объем текста: ${text.length} символов.`
          : "Текст пока пустой.",
        suggestions: ["Добавь структуру и выводы", "Сделай примеры"],
      },
    });
  }

  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 700,
    messages: [
      {
        role: "system",
        content:
          "Ты наставник по бизнес-анализу. Оцени текст и верни JSON: {score, summary, issues[], suggestions[]}. Без Markdown.",
      },
      {
        role: "user",
        content: [
          `Тема: ${topic.title}`,
          `Описание: ${topic.description}`,
          `Сценарий: ${body.task?.scenario || ""}`,
          `Кейс: ${caseData.title}`,
          `Контекст: ${caseData.summary}`,
          `Ученик: ${studentName || "аноним"}`,
          guideSnippet ? `Условия задания (сокращенно):\n${guideSnippet}` : "",
          checklistSnippet
            ? `Чек-лист проверки (сокращенно):\n${checklistSnippet}`
            : "",
          "Текст:",
          text.slice(0, 3000),
        ].join("\n"),
      },
    ],
  });

  const responseText = response.choices[0]?.message?.content ?? "";
  const parsed = extractJson(responseText);
  if (!parsed) {
    return NextResponse.json({
      result: {
        score: Math.min(100, Math.max(35, Math.floor(text.length / 60))),
        summary: "AI ответил в неверном формате.",
        suggestions: ["Проверь структуру документа"],
      },
    });
  }

  return NextResponse.json({
    result: {
      score: parsed.score,
      summary: parsed.summary,
      issues: Array.isArray(parsed.issues) ? parsed.issues : undefined,
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions
        : undefined,
    },
  });
}
