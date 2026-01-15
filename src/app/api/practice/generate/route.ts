import { NextResponse } from "next/server";
import crypto from "crypto";
import OpenAI from "openai";
import { getTopic } from "@/lib/catalog";
import { getChecklistText } from "@/lib/checklists";
import { getCaseForTopic } from "@/lib/cases";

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

const truncateText = (value: string, maxLength: number) =>
  value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;

const fallbackTableTask = (
  topicTitle: string,
  columns: string[],
  scenario: string
) => ({
  type: "table" as const,
  scenario,
  instructions:
    "Заполните таблицу минимум 6 строками. Держите формулировки краткими, без воды.",
  columns,
  hints: ["Старайтесь избегать дублирования", "Пишите по делу"],
});

const fallbackTextTask = (topicTitle: string, scenario: string) => ({
  type: "text" as const,
  scenario,
  instructions: `Опиши ${topicTitle}: цель, контекст, ключевые пункты и выводы.`,
  hints: ["Сделайте структуру: проблема -> анализ -> решение"],
});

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

  const taskType = topic.submissionType === "xlsx" ? "table" : "text";
  const columns =
    topic.rubric?.expectedColumns ??
    (taskType === "table"
      ? ["Поле 1", "Поле 2", "Поле 3", "Комментарий"]
      : []);
  const caseData = getCaseForTopic(courseCode, topicId, studentName);
  const scenario = `Кейс: ${caseData.title}. ${caseData.summary}`;
  const checklistText = await getChecklistText(courseCode);
  const checklistSnippet = checklistText
    ? truncateText(checklistText, 1600)
    : "";

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    const task =
      taskType === "table"
        ? fallbackTableTask(topic.title, columns, scenario)
        : fallbackTextTask(topic.title, scenario);
    return NextResponse.json({ task });
  }

  const seed = crypto.randomUUID().slice(0, 8);
  const client = new OpenAI({ apiKey });
  const model = process.env.EVAL_MODEL || "gpt-4o-mini";

  const response = await client.chat.completions.create({
    model,
    temperature: 0.6,
    max_tokens: 600,
    messages: [
      {
        role: "system",
        content:
          "Ты генерируешь индивидуальные практические задания для студентов бизнес-анализа. Верни JSON без Markdown.",
      },
      {
        role: "user",
        content: [
          `Тема: ${topic.title}`,
          `Описание: ${topic.description}`,
          `Кейс: ${caseData.title}`,
          `Контекст: ${caseData.summary}`,
          `Роли: ${caseData.roles.join(", ")}`,
          `Факты: ${caseData.domainFacts.join("; ")}`,
          `Тип практики: ${taskType === "table" ? "таблица" : "текст"}`,
          taskType === "table"
            ? `Колонки таблицы: ${columns.join(", ")}`
            : "",
          `Ученик: ${studentName || "аноним"}`,
          `Seed: ${seed}`,
          checklistSnippet
            ? `Чек-лист проверки (сокращенно):\\n${checklistSnippet}`
            : "",
          "JSON формат:",
          taskType === "table"
            ? "{type: 'table', scenario: string, instructions: string, columns: string[], hints?: string[]}"
            : "{type: 'text', scenario: string, instructions: string, hints?: string[]}",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";
  const parsed = extractJson(text);
  if (!parsed) {
    const task =
      taskType === "table"
        ? fallbackTableTask(topic.title, columns, scenario)
        : fallbackTextTask(topic.title, scenario);
    return NextResponse.json({ task });
  }

  if (taskType === "table") {
    const fallback = fallbackTableTask(topic.title, columns, scenario);
    const task = {
      type: "table" as const,
      scenario: parsed.scenario || fallback.scenario,
      instructions: parsed.instructions || fallback.instructions,
      columns: parsed.columns?.length ? parsed.columns : columns,
      hints: Array.isArray(parsed.hints) ? parsed.hints : undefined,
    };
    return NextResponse.json({ task });
  }

  const fallback = fallbackTextTask(topic.title, scenario);
  const task = {
    type: "text" as const,
    scenario: parsed.scenario || fallback.scenario,
    instructions: parsed.instructions || fallback.instructions,
    hints: Array.isArray(parsed.hints) ? parsed.hints : undefined,
  };

  return NextResponse.json({ task });
}
