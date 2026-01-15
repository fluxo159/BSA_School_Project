import path from "path";
import { promises as fs } from "fs";

const GUIDE_DIR = path.join(process.cwd(), "src", "data", "practice");

export const getPracticeGuideText = async (
  topicId?: string
): Promise<string | null> => {
  if (!topicId) return null;
  const filePath = path.join(GUIDE_DIR, `${topicId}.txt`);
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
