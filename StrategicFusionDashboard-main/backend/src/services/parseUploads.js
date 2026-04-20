import fs from "node:fs/promises";
import path from "node:path";
import xlsx from "xlsx";
import { parse as csvParse } from "csv-parse/sync";

function isJsonFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  return ext === ".json";
}
function isCsvFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  return ext === ".csv";
}
function isExcelFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  return ext === ".xlsx" || ext === ".xls";
}

export async function parseIntelFile({ filepath, originalname }) {
  if (isJsonFile(originalname)) {
    const raw = await fs.readFile(filepath, "utf8");
    return JSON.parse(raw);
  }

  if (isCsvFile(originalname)) {
    const raw = await fs.readFile(filepath, "utf8");
    return csvParse(raw, { columns: true, skip_empty_lines: true });
  }

  if (isExcelFile(originalname)) {
    const wb = xlsx.readFile(filepath);
    const sheetName = wb.SheetNames[0];
    const sheet = wb.Sheets[sheetName];
    return xlsx.utils.sheet_to_json(sheet, { defval: null });
  }

  throw new Error("Unsupported file type. Upload CSV, Excel, or JSON.");
}

