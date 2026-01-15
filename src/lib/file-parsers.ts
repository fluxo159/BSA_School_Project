import * as XLSX from "xlsx";
import mammoth from "mammoth";

export type ParsedXlsx = {
  kind: "xlsx";
  headers: string[];
  rows: string[][];
};

export type ParsedDocx = {
  kind: "docx";
  text: string;
};

export type ParsedFile = ParsedXlsx | ParsedDocx;

const toStringSafe = (value: unknown) =>
  typeof value === "string" ? value : value == null ? "" : String(value);

export const parseXlsx = (buffer: Buffer): ParsedXlsx => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    raw: false,
    defval: "",
  }) as unknown[][];

  const stringRows = rows.map((row) => row.map((cell) => toStringSafe(cell)));
  const headers = stringRows[0] ?? [];

  return {
    kind: "xlsx",
    headers,
    rows: stringRows.slice(0, 12),
  };
};

export const parseDocx = async (buffer: Buffer): Promise<ParsedDocx> => {
  const result = await mammoth.extractRawText({ buffer });
  return {
    kind: "docx",
    text: result.value || "",
  };
};

export const parseFile = async (
  buffer: Buffer,
  extension: string
): Promise<ParsedFile | null> => {
  if (extension === "docx") {
    return parseDocx(buffer);
  }

  if (extension === "xlsx") {
    return parseXlsx(buffer);
  }

  return null;
};
