import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import { getTopic } from "@/lib/catalog";

export const runtime = "nodejs";

const guideDir = path.join(process.cwd(), "src", "data", "practice");

const fallbackText = (topicId: string) =>
  [
    "Инструкция пока не заполнена.",
    "",
    "Добавь текст в файл:",
    `src/data/practice/${topicId}.txt`,
    "",
    "Опиши: цель, шаги, требования и итог.",
  ].join("\n");

export async function POST(request: Request) {
  const body = await request.json();
  const courseCode = String(body.courseCode || "").trim();
  const topicId = String(body.topicId || "").trim();

  const topic = getTopic(courseCode, topicId);
  if (!topic) {
    return NextResponse.json(
      { message: "Тема не найдена." },
      { status: 404 }
    );
  }

  const filePath = path.join(guideDir, `${topic.id}.txt`);
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return NextResponse.json({ content: content.trim() });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ content: fallbackText(topic.id) });
    }
    throw error;
  }
}
