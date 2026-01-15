"use client";

import { useMemo, useState } from "react";
import type { Topic } from "@/lib/catalog";

type TableTask = {
  type: "table";
  scenario: string;
  instructions: string;
  columns: string[];
  hints?: string[];
};

type TextTask = {
  type: "text";
  scenario: string;
  instructions: string;
  hints?: string[];
};

type PracticeTask = TableTask | TextTask;

const createEmptyRows = (columns: string[], count: number) =>
  Array.from({ length: count }, () => columns.map(() => ""));

const normalizeRows = (rows: string[][]) =>
  rows.map((row) => row.map((cell) => cell.trim()));

export default function PracticeWorkspace({
  courseCode,
  topic,
}: {
  courseCode: string;
  topic: Topic;
}) {
  const [studentName, setStudentName] = useState("");
  const [task, setTask] = useState<PracticeTask | null>(null);
  const [rows, setRows] = useState<string[][]>([]);
  const [textDraft, setTextDraft] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "evaluating">(
    "idle"
  );
  const [result, setResult] = useState<{
    score?: number;
    summary?: string;
    issues?: string[];
    suggestions?: string[];
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const supportsPractice = useMemo(
    () => ["xlsx", "docx"].includes(topic.submissionType),
    [topic.submissionType]
  );

  const generateTask = async () => {
    setStatus("loading");
    setErrorMessage(null);
    setResult(null);

    try {
      const response = await fetch("/api/practice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode,
          topicId: topic.id,
          studentName,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Не удалось сгенерировать задачу.");
      }

      setTask(data.task);
      if (data.task.type === "table") {
        setRows(createEmptyRows(data.task.columns, 6));
      } else {
        setTextDraft("");
      }
      setStatus("ready");
    } catch (error) {
      setErrorMessage((error as Error).message);
      setStatus("idle");
    }
  };

  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    setRows((prev) =>
      prev.map((row, rIdx) =>
        rIdx === rowIndex
          ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
          : row
      )
    );
  };

  const addRow = () => {
    if (!task || task.type !== "table") return;
    setRows((prev) => [...prev, task.columns.map(() => "")]);
  };

  const removeRow = () => {
    setRows((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const evaluateTask = async () => {
    if (!task) return;
    setStatus("evaluating");
    setErrorMessage(null);

    try {
      const payload =
        task.type === "table"
          ? {
              courseCode,
              topicId: topic.id,
              studentName,
              task,
              rows: normalizeRows(rows),
            }
          : {
              courseCode,
              topicId: topic.id,
              studentName,
              task,
              text: textDraft.trim(),
            };

      const response = await fetch("/api/practice/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Не удалось проверить работу.");
      }

      setResult(data.result);
      setStatus("ready");
    } catch (error) {
      setErrorMessage((error as Error).message);
      setStatus("ready");
    }
  };

  if (!supportsPractice) {
    return (
      <div className="notice">
        Для этой темы практика в браузере пока недоступна. Пока используем сдачу
        файла или P2P.
      </div>
    );
  }

  return (
    <div className="form-card">
      <div className="toolbar">
        <label>
          Имя ученика
          <input
            value={studentName}
            onChange={(event) => setStudentName(event.target.value)}
            placeholder="Например: KURBA"
          />
        </label>
        <button
          className="cta"
          type="button"
          onClick={generateTask}
          disabled={!studentName || status === "loading"}
        >
          {status === "loading" ? "Генерируем..." : "Сгенерировать задание"}
        </button>
      </div>

      {errorMessage ? <div className="notice">{errorMessage}</div> : null}

      {task ? (
        <div className="result">
          <strong>Сценарий:</strong> {task.scenario}
          <div>{task.instructions}</div>
          {task.hints?.length ? (
            <div>Подсказки: {task.hints.join("; ")}</div>
          ) : null}
        </div>
      ) : null}

      {task?.type === "table" ? (
        <div className="table-wrap">
          <table className="table-grid">
            <thead>
              <tr>
                {task.columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={`row-${rowIndex}`}>
                  {row.map((cell, colIndex) => (
                    <td key={`cell-${rowIndex}-${colIndex}`}>
                      <input
                        className="table-input"
                        value={cell}
                        onChange={(event) =>
                          updateCell(rowIndex, colIndex, event.target.value)
                        }
                        placeholder="Введи значение"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {task?.type === "text" ? (
        <label>
          Черновик документа
          <textarea
            value={textDraft}
            onChange={(event) => setTextDraft(event.target.value)}
            placeholder="Опиши решение, структуру, выводы..."
          />
        </label>
      ) : null}

      {task?.type === "table" ? (
        <div className="toolbar">
          <button className="cta secondary" type="button" onClick={addRow}>
            Добавить строку
          </button>
          <button className="cta secondary" type="button" onClick={removeRow}>
            Удалить строку
          </button>
        </div>
      ) : null}

      {task ? (
        <button
          className="cta"
          type="button"
          onClick={evaluateTask}
          disabled={status === "evaluating"}
        >
          {status === "evaluating" ? "Проверяем..." : "Проверить"}
        </button>
      ) : null}

      {result ? (
        <div className="result">
          <strong>Оценка:</strong> {result.score ?? "-"}
          {result.summary ? <div>{result.summary}</div> : null}
          {result.issues?.length ? (
            <div>Проблемы: {result.issues.join("; ")}</div>
          ) : null}
          {result.suggestions?.length ? (
            <div>Улучшения: {result.suggestions.join("; ")}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
