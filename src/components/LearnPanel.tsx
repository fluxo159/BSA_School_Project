"use client";

import { useEffect, useMemo, useState } from "react";
import type { Topic } from "@/lib/catalog";

type LearnSection = {
  id: string;
  title: string;
  lines: string[];
};

const toSections = (content: string): LearnSection[] => {
  const lines = content
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const sections: LearnSection[] = [];
  let current: LearnSection = {
    id: "section-0",
    title: "Общее",
    lines: [],
  };

  lines.forEach((line) => {
    if (line.endsWith(":")) {
      if (current.lines.length) {
        sections.push(current);
      }
      current = {
        id: `section-${sections.length + 1}`,
        title: line.slice(0, -1),
        lines: [],
      };
      return;
    }

    current.lines.push(line);
  });

  if (current.lines.length) {
    sections.push(current);
  }

  if (!sections.length) {
    return [
      {
        id: "section-0",
        title: "Объяснение",
        lines,
      },
    ];
  }

  return sections;
};

const isListLine = (line: string) =>
  line.startsWith("- ") || line.startsWith("• ") || /^\d+\)/.test(line);
const isImageLine = (line: string) => line.toLowerCase().startsWith("image:");
const parseImageLine = (line: string) => {
  const content = line.slice(6).trim();
  const [src, alt] = content.split("|").map((item) => item.trim());
  return {
    src,
    alt: alt || "Пример",
  };
};
const isTableLine = (line: string) => line.includes("\t");
const parseTableRow = (line: string) =>
  line.split("\t").map((cell) => cell.trim());

export default function LearnPanel({
  courseCode,
  topic,
  endpoint = "/api/practice/learn",
  showNav = true,
}: {
  courseCode: string;
  topic: Topic;
  endpoint?: string;
  showNav?: boolean;
}) {
  const [content, setContent] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadLesson = async () => {
      setErrorMessage(null);
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseCode,
            topicId: topic.id,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Не удалось загрузить объяснение.");
        }

        if (active) {
          setContent(data.content);
        }
      } catch (error) {
        if (active) {
          setErrorMessage((error as Error).message);
        }
      }
    };

    loadLesson();
    return () => {
      active = false;
    };
  }, [courseCode, topic.id, endpoint]);

  const sections = useMemo(() => (content ? toSections(content) : []), [content]);

  const renderLines = (lines: string[]) => {
    const nodes: React.ReactNode[] = [];
    let listBuffer: string[] = [];
    let tableBuffer: string[][] = [];

    const flushList = (key: string) => {
      if (!listBuffer.length) return;
      nodes.push(
        <ul key={key} className="learn-list">
          {listBuffer.map((item, index) => (
            <li key={`li-${key}-${index}`}>{item}</li>
          ))}
        </ul>
      );
      listBuffer = [];
    };

    const flushTable = (key: string) => {
      if (!tableBuffer.length) return;
      const [header, ...rows] = tableBuffer;
      nodes.push(
        <div key={key} className="table-wrap">
          <table className="table-grid learn-table">
            <thead>
              <tr>
                {header.map((cell, index) => (
                  <th key={`th-${key}-${index}`}>{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={`tr-${key}-${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td key={`td-${key}-${rowIndex}-${cellIndex}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableBuffer = [];
    };

    lines.forEach((line, index) => {
      if (isImageLine(line)) {
        flushList(`list-${index}`);
        flushTable(`table-${index}`);
        const { src, alt } = parseImageLine(line);
        nodes.push(
          <img key={`img-${index}`} className="learn-image" src={src} alt={alt} />
        );
        return;
      }

      if (isTableLine(line)) {
        flushList(`list-${index}`);
        tableBuffer.push(parseTableRow(line));
        return;
      }

      flushTable(`table-${index}`);

      if (isListLine(line)) {
        listBuffer.push(line.replace(/^[-•]\s?/, ""));
        return;
      }

      flushList(`list-${index}`);
      nodes.push(
        <p key={`p-${index}`} className="learn-text">
          {line}
        </p>
      );
    });

    flushTable("table-end");
    flushList("list-end");
    return nodes;
  };

  return (
    <div className="form-card">
      {errorMessage ? <div className="notice">{errorMessage}</div> : null}

      {content ? (
        <div className="result learn-content">
          <div className={`learn-layout${showNav ? "" : " learn-layout-single"}`}>
            {showNav ? (
              <aside className="learn-nav">
                <div className="learn-nav-title">Быстрая навигация</div>
                {sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </aside>
            ) : null}
            <div className="learn-sections">
              {sections.map((section) => (
                <section key={section.id} id={section.id} className="learn-section">
                  <div className="learn-section-title">{section.title}</div>
                  <div className="learn-body">{renderLines(section.lines)}</div>
                </section>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
