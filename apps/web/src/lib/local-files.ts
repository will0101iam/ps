import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const TEXT_MIME_TYPES = new Set([
  "text/plain",
  "text/markdown",
  "application/json",
  "text/csv",
]);

export function getUploadRoot() {
  return join(process.cwd(), "storage", "uploads");
}

export function canExtractText(mimeType: string, fileName: string) {
  const lowerName = fileName.toLowerCase();
  return (
    TEXT_MIME_TYPES.has(mimeType) ||
    lowerName.endsWith(".txt") ||
    lowerName.endsWith(".md") ||
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".json")
  );
}

export async function saveUploadToLocalDisk(file: File, studentId: string) {
  const uploadRoot = getUploadRoot();
  const studentDir = join(uploadRoot, studentId);
  await mkdir(studentDir, { recursive: true });

  const bytes = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^\w.\-]+/g, "_");
  const storedName = `${Date.now()}-${safeName}`;
  const storagePath = join(studentDir, storedName);
  await writeFile(storagePath, bytes);

  return {
    bytes,
    storedName,
    storagePath,
  };
}
