import { NextResponse } from "next/server";
import crypto from "crypto";
import path from "path";
import { promises as fs } from "fs";
import { getCourse, getTopic } from "@/lib/catalog";
import { parseFile } from "@/lib/file-parsers";
import { evaluateSubmission } from "@/lib/evaluation";
import type { EvaluationResult } from "@/lib/evaluation";
import { getSubmissionDir } from "@/lib/storage";
import { saveSubmission } from "@/lib/submissions";

export const runtime = "nodejs";

const allowedExtensions: Record<string, string[]> = {
  docx: ["docx"],
  xlsx: ["xlsx"],
  pdf: ["pdf"],
  image: ["png", "jpg", "jpeg"],
  svg: ["svg"],
  ods: ["ods"],
};

const sanitizeFileName = (value: string) =>
  value.replace(/[^a-zA-Z0-9._-]+/g, "_");

const expectedFilenamePatterns: Record<string, RegExp> = {
  "bsa00-ex01-info-sources": /^ex01_.+_infosources\.xlsx$/i,
  "bsa00-ex02-glossary": /^ex02_.+_glossary\.xlsx$/i,
  "bsa00-ex03-decomposition-concepts": /^ex03_.+\.docx$/i,
};

const getExpectedFilenamePattern = (topicId: string) =>
  expectedFilenamePatterns[topicId];

const extractExerciseNumber = (value: string) => {
  const match = value.match(/ex(\d{2})/i);
  return match ? match[1] : null;
};

export async function POST(request: Request) {
  const formData = await request.formData();
  const courseCode = String(formData.get("courseCode") || "").trim();
  const topicId = String(formData.get("topicId") || "").trim();
  const studentName = String(formData.get("studentName") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const file = formData.get("file");

  const course = getCourse(courseCode);
  const topic = getTopic(courseCode, topicId);

  if (!course || !topic) {
    return NextResponse.json(
      { message: "Блок или тема не найдены." },
      { status: 404 }
    );
  }

  if (topic.submissionType === "none") {
    return NextResponse.json(
      { message: "Для этой темы нет сдачи." },
      { status: 400 }
    );
  }

  const safeStudentName = studentName || "Аноним";

  if (!file || typeof file === "string") {
    return NextResponse.json(
      { message: "Файл не найден." },
      { status: 400 }
    );
  }

  const extension = path.extname(file.name).slice(1).toLowerCase();
  const allowed = allowedExtensions[topic.submissionType] || [];
  if (allowed.length > 0 && !allowed.includes(extension)) {
    return NextResponse.json(
      { message: `Неверный тип файла. Ожидается: ${allowed.join(", ")}.` },
      { status: 400 }
    );
  }

  const expectedPattern = getExpectedFilenamePattern(topic.id);
  if (expectedPattern && !expectedPattern.test(file.name)) {
    return NextResponse.json(
      {
        message:
          "Похоже, это файл от другого упражнения. Проверь название и шаблон для этой темы.",
      },
      { status: 400 }
    );
  }

  const expectedExercise = extractExerciseNumber(topic.id);
  const fileExercise = extractExerciseNumber(file.name);
  if (expectedExercise && fileExercise && expectedExercise !== fileExercise) {
    return NextResponse.json(
      {
        message:
          "Похоже, это файл от другого упражнения. Проверь, что номер ex совпадает с этой темой.",
      },
      { status: 400 }
    );
  }

  const submissionId = crypto.randomUUID();
  const submissionDir = getSubmissionDir(submissionId);
  await fs.mkdir(submissionDir, { recursive: true });

  const safeName = sanitizeFileName(file.name || `submission.${extension}`);
  const buffer = Buffer.from(await file.arrayBuffer());
  const storagePath = path.join(submissionDir, safeName);
  await fs.writeFile(storagePath, buffer);

  let evaluation: EvaluationResult = {
    status: "peer_review",
    aiScore: undefined,
    aiSummary: undefined,
    aiFeedback: undefined,
  };

  try {
    const parsedFile = await parseFile(buffer, extension);
    evaluation = await evaluateSubmission(course.code, topic, parsedFile);
  } catch {
    evaluation = {
      status: "failed",
      aiSummary: "Ошибка при проверке AI.",
    };
  }

  await saveSubmission({
    id: submissionId,
    courseCode: course.code,
    topicId: topic.id,
    topicTitle: topic.title,
    studentName: safeStudentName,
    notes: notes || undefined,
    status: evaluation.status,
    aiScore: evaluation.aiScore,
    aiSummary: evaluation.aiSummary,
    aiFeedback: evaluation.aiFeedback,
    aiIssues: evaluation.aiIssues,
    aiSuggestions: evaluation.aiSuggestions,
    createdAt: new Date().toISOString(),
    files: [
      {
        filename: safeName,
        storagePath,
        contentType: file.type || undefined,
        size: buffer.length,
      },
    ],
  });

  const evaluationPayload =
    evaluation.status === "ai_reviewed"
      ? {
          status: evaluation.status,
          score: evaluation.aiScore,
          summary: evaluation.aiSummary,
          issues: evaluation.aiIssues,
          suggestions: evaluation.aiSuggestions,
        }
      : {
          status: evaluation.status,
          summary: evaluation.aiSummary,
        };

  return NextResponse.json({
    message:
      evaluation.status === "ai_reviewed"
        ? `Работа принята. AI-оценка: ${evaluation.aiScore ?? "-"}.`
        : "Работа принята. Ожидается P2P проверка.",
    evaluation: evaluationPayload,
  });
}
