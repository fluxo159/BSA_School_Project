"use client";

import { useState } from "react";
import type { Topic } from "@/lib/catalog";

const acceptMap: Record<string, string> = {
  docx: ".docx",
  xlsx: ".xlsx",
  pdf: ".pdf",
  image: ".png,.jpg,.jpeg",
  svg: ".svg",
  ods: ".ods",
};

export default function SubmissionForm({
  courseCode,
  topic,
}: {
  courseCode: string;
  topic: Topic;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [message, setMessage] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<{
    status?: string;
    score?: number;
    summary?: string;
    issues?: string[];
    suggestions?: string[];
  } | null>(null);

  const accept = acceptMap[topic.submissionType] || "";
  const canSubmit = topic.submissionType !== "none" && topic.kind === "practice";

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    const form = event.currentTarget;
    setStatus("loading");
    setMessage(null);
    setEvaluation(null);

    const formData = new FormData(form);
    formData.set("courseCode", courseCode);
    formData.set("topicId", topic.id);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        message?: string;
        evaluation?: {
          status?: string;
          score?: number;
          summary?: string;
          issues?: string[];
          suggestions?: string[];
        };
      };
      if (!response.ok) {
        throw new Error(data.message || "Не удалось отправить работу.");
      }

      setStatus("done");
      setMessage(data.message || "Работа отправлена.");
      setEvaluation(data.evaluation ?? null);
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage((error as Error).message);
    }
  };

  if (!canSubmit) {
    return (
      <div className="notice">
        Для этой темы нет сдачи файла. Перейди к практике или другой теме.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="form-card">
      <label>
        Файл работы ({topic.submissionType.toUpperCase()})
        <input name="file" type="file" accept={accept} required />
      </label>

      <div className="hint">AI проверяет только docx/xlsx.</div>

      <button className="cta" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Проверяем..." : "Проверить файл"}
      </button>

      {message ? <div className="result">{message}</div> : null}
      {evaluation ? (
        <div className="result">
          {evaluation.status ? (
            <div>
              <strong>Статус:</strong> {evaluation.status}
            </div>
          ) : null}
          {evaluation.score != null ? (
            <div>
              <strong>Оценка:</strong> {evaluation.score}
            </div>
          ) : null}
          {evaluation.summary ? <div>{evaluation.summary}</div> : null}
          {evaluation.issues?.length ? (
            <div>Проблемы: {evaluation.issues.join("; ")}</div>
          ) : null}
          {evaluation.suggestions?.length ? (
            <div>Улучшения: {evaluation.suggestions.join("; ")}</div>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
