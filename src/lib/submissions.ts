import { promises as fs } from "fs";
import { ensureStorageRoot, getSubmissionsFile } from "@/lib/storage";

export type SubmissionStatus =
  | "pending"
  | "ai_reviewed"
  | "peer_review"
  | "failed";

export type SubmissionFile = {
  filename: string;
  storagePath: string;
  contentType?: string;
  size?: number;
};

export type SubmissionRecord = {
  id: string;
  courseCode: string;
  topicId: string;
  topicTitle: string;
  studentName: string;
  notes?: string;
  status: SubmissionStatus;
  aiScore?: number;
  aiSummary?: string;
  aiFeedback?: string;
  aiIssues?: string[];
  aiSuggestions?: string[];
  createdAt: string;
  files: SubmissionFile[];
};

const readJson = async (): Promise<SubmissionRecord[]> => {
  await ensureStorageRoot();
  try {
    const data = await fs.readFile(getSubmissionsFile(), "utf-8");
    const parsed = JSON.parse(data) as SubmissionRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }
    throw error;
  }
};

const writeJson = async (records: SubmissionRecord[]) => {
  await ensureStorageRoot();
  const data = JSON.stringify(records, null, 2);
  await fs.writeFile(getSubmissionsFile(), data, "utf-8");
};

export const listSubmissions = async () => readJson();

export const saveSubmission = async (record: SubmissionRecord) => {
  const records = await readJson();
  records.unshift(record);
  await writeJson(records);
};
