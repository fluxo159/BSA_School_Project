import path from "path";
import { promises as fs } from "fs";

export const STORAGE_DIR = process.env.STORAGE_DIR || "storage";

export const getStorageRoot = () => path.join(process.cwd(), STORAGE_DIR);

export const getSubmissionsFile = () =>
  path.join(getStorageRoot(), "submissions.json");

export const getSubmissionDir = (submissionId: string) =>
  path.join(getStorageRoot(), "files", submissionId);

export const ensureStorageRoot = async () => {
  await fs.mkdir(getStorageRoot(), { recursive: true });
};
