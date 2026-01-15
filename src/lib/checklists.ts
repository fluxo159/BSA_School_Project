import path from "path";
import { promises as fs } from "fs";

const CHECKLIST_DIR = path.join(
  process.cwd(),
  "src",
  "data",
  "checklists"
);

const KNOWN_CHECKLISTS = new Set([
  "BSA03",
  "BSA06",
  "BSA07",
  "BSA08",
  "BSA10",
  "BSA12",
]);

export const getChecklistText = async (
  courseCode?: string
): Promise<string | null> => {
  if (!courseCode) return null;
  const key = courseCode.toUpperCase();
  if (!KNOWN_CHECKLISTS.has(key)) return null;

  const filePath = path.join(CHECKLIST_DIR, `${key}.txt`);
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return data.trim();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
};

const extractExerciseNumber = (topicId?: string) => {
  if (!topicId) return null;
  const match = topicId.match(/ex(\d{2})/i);
  return match ? match[1] : null;
};

const findSectionRange = (text: string, exerciseNumber: string) => {
  const markers = [
    new RegExp(`Exercise\\s*${exerciseNumber}\\b`, "i"),
    new RegExp(`Упражнение\\s*${exerciseNumber}\\b`, "i"),
  ];

  const startIndex = markers
    .map((pattern) => text.search(pattern))
    .filter((index) => index >= 0)
    .sort((a, b) => a - b)[0];

  if (startIndex === undefined) return null;

  const nextMarker = /(Exercise|Упражнение)\s*\d{2}\b/gi;
  nextMarker.lastIndex = startIndex + 1;
  const nextMatch = nextMarker.exec(text);
  const endIndex = nextMatch ? nextMatch.index : text.length;

  return { startIndex, endIndex };
};

export const getChecklistSection = async (
  courseCode?: string,
  topicId?: string
): Promise<string | null> => {
  const text = await getChecklistText(courseCode);
  if (!text) return null;

  const exerciseNumber = extractExerciseNumber(topicId);
  if (!exerciseNumber) return text;

  const range = findSectionRange(text, exerciseNumber);
  if (!range) return text;

  return text.slice(range.startIndex, range.endIndex).trim();
};
