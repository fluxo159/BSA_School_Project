import OpenAI from "openai";
import type { Topic } from "@/lib/catalog";
import type { ParsedFile } from "@/lib/file-parsers";
import type { SubmissionStatus } from "@/lib/submissions";
import { getChecklistSection } from "@/lib/checklists";
import { getPracticeGuideText } from "@/lib/practice-guides";

export type EvaluationResult = {
  status: SubmissionStatus;
  aiScore?: number;
  aiSummary?: string;
  aiFeedback?: string;
  aiIssues?: string[];
  aiSuggestions?: string[];
};

const normalizeHeader = (value: string) =>
  value
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\u00a0/g, " ")
    .trim();

const truncateText = (value: string, maxLength: number) =>
  value.length > maxLength ? `${value.slice(0, maxLength)}...` : value;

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

const buildContext = (topic: Topic, parsedFile: ParsedFile) => {
  if (parsedFile.kind === "docx") {
    return {
      details: `Текст (фрагмент):\n${truncateText(parsedFile.text, 2400)}`,
      missingColumns: [],
    };
  }

  const expected = topic.rubric?.expectedColumns ?? [];
  const normalizedHeaders = new Set(parsedFile.headers.map(normalizeHeader));
  const missingColumns = expected.filter(
    (column) => !normalizedHeaders.has(normalizeHeader(column))
  );
  const rowPreview = parsedFile.rows.slice(0, 6).map((row) => row.join(" | "));

  return {
    details:
      `Колонки: ${parsedFile.headers.join(", ") || "(нет)"}\n` +
      `Пример строк:\n${rowPreview.join("\n")}`,
    missingColumns,
  };
};

export const evaluateSubmission = async (
  courseCode: string,
  topic: Topic,
  parsedFile: ParsedFile | null
): Promise<EvaluationResult> => {
  if (topic.evaluationMode !== "ai" || !parsedFile) {
    return {
      status: "peer_review",
      aiSummary: "Требуется проверка другим студентом.",
    };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      status: "peer_review",
      aiSummary: "AI не настроен. Нужна P2P проверка.",
    };
  }

  const { details, missingColumns } = buildContext(topic, parsedFile);
  const focusPoints = topic.rubric?.focusPoints ?? [];
  const checklistText = await getChecklistSection(courseCode, topic.id);
  const checklistSnippet = checklistText
    ? truncateText(checklistText, 1800)
    : "";
  const guideText = await getPracticeGuideText(topic.id);
  const guideSnippet = guideText ? truncateText(guideText, 1600) : "";

  const client = new OpenAI({ apiKey });
  const model = process.env.EVAL_MODEL || "gpt-4o-mini";

  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 700,
    messages: [
      {
        role: "system",
        content:
          "Ты наставник по бизнес-анализу. Проверь решение и верни JSON с полями score (0-100), summary, issues[], suggestions[]. Без Markdown.",
      },
      {
        role: "user",
        content: [
          `Задание: ${topic.title}`,
          `Описание: ${topic.description}`,
          focusPoints.length
            ? `Фокус проверки: ${focusPoints.join("; ")}`
            : "",
          guideSnippet ? `Условия задания (сокращенно):\n${guideSnippet}` : "",
          missingColumns.length
            ? `Отсутствующие колонки: ${missingColumns.join(", ")}`
            : "",
          checklistSnippet
            ? `Чек-лист проверки (сокращенно):\n${checklistSnippet}`
            : "",
          details,
        ]
          .filter(Boolean)
          .join("\n\n"),
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? "";
  const parsed = extractJson(text);
  if (!parsed) {
    return {
      status: "ai_reviewed",
      aiSummary: "AI дал ответ без JSON. Проверь вручную.",
      aiFeedback: text.trim(),
    };
  }

  const score = typeof parsed.score === "number" ? parsed.score : undefined;
  const issues = Array.isArray(parsed.issues) ? parsed.issues : [];
  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions
    : [];

  const feedback = [
    issues.length ? `Проблемы: ${issues.join("; ")}` : "",
    suggestions.length ? `Улучшения: ${suggestions.join("; ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return {
    status: "ai_reviewed",
    aiScore: score,
    aiSummary: typeof parsed.summary === "string" ? parsed.summary : undefined,
    aiFeedback: feedback || undefined,
    aiIssues: issues.length ? issues : undefined,
    aiSuggestions: suggestions.length ? suggestions : undefined,
  };
};
