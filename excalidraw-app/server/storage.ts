import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

const STORAGE_DIR =
  process.env.EXCALIDRAW_DATA_DIR ||
  path.join(os.homedir(), "ExcalidrawData");
const DRAWINGS_DIR = path.join(STORAGE_DIR, "drawings");
const FILES_DIR = path.join(STORAGE_DIR, "files");
const META_PATH = path.join(STORAGE_DIR, "meta.json");

export interface Folder {
  id: string;
  name: string;
  createdAt: string;
  order: number;
}

export interface DrawingMeta {
  id: string;
  name: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Meta {
  folders: Folder[];
  drawings: DrawingMeta[];
}

export function ensureStorageDir() {
  for (const dir of [STORAGE_DIR, DRAWINGS_DIR, FILES_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  if (!fs.existsSync(META_PATH)) {
    writeMeta({ folders: [], drawings: [] });
  }
}

export function readMeta(): Meta {
  const raw = fs.readFileSync(META_PATH, "utf-8");
  return JSON.parse(raw);
}

export function writeMeta(meta: Meta) {
  const tmp = META_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(meta, null, 2), "utf-8");
  fs.renameSync(tmp, META_PATH);
}

export function readDrawing(id: string): string | null {
  const filePath = path.join(DRAWINGS_DIR, `${id}.excalidraw`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return fs.readFileSync(filePath, "utf-8");
}

export function writeDrawing(id: string, data: string) {
  const filePath = path.join(DRAWINGS_DIR, `${id}.excalidraw`);
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, data, "utf-8");
  fs.renameSync(tmp, filePath);
}

export function deleteDrawingFile(id: string) {
  const filePath = path.join(DRAWINGS_DIR, `${id}.excalidraw`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export function readFile(fileId: string): Buffer | null {
  const filePath = path.join(FILES_DIR, fileId);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return fs.readFileSync(filePath);
}

export function writeFile(fileId: string, buffer: Buffer) {
  const filePath = path.join(FILES_DIR, fileId);
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, filePath);
}

export function generateId(): string {
  return crypto.randomUUID();
}
