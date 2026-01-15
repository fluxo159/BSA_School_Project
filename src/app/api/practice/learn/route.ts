import { NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import { getTopic } from "@/lib/catalog";

export const runtime = "nodejs";

const learnDir = path.join(process.cwd(), "src", "data", "learn");

const fallbackText = (topicId: string) =>
  [
    "Объяснение пока не заполнено.",
    "",
    "Добавь текст в файл:",
    `src/data/learn/${topicId}.txt`,
    "",
    "Внутри можно писать как угодно: определение, шаги, примеры, ошибки.",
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

  const filePath = path.join(learnDir, `${topic.id}.txt`);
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
