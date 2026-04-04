import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";

const CONFIG_PATH = path.join(os.homedir(), ".escalidor-config.json");

function defaultStorageDir(): string {
  return (
    process.env.EXCALIDRAW_DATA_DIR ||
    path.join(os.homedir(), "Dropbox", "Excalidraw")
  );
}

function loadStorageDirFromConfig(): string {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf-8"));
      if (cfg.storageDir && typeof cfg.storageDir === "string") {
        return cfg.storageDir;
      }
    }
  } catch {
    // ignore, fall through to default
  }
  return defaultStorageDir();
}

let currentStorageDir: string = loadStorageDirFromConfig();

const drawingsDir = () => path.join(currentStorageDir, "drawings");
const filesDir = () => path.join(currentStorageDir, "files");
const metaPath = () => path.join(currentStorageDir, "meta.json");

export function getStorageDir(): string {
  return currentStorageDir;
}

export function setStorageDir(newPath: string) {
  if (typeof newPath !== "string" || !newPath.trim()) {
    throw new Error("storageDir must be a non-empty string");
  }
  // expand leading ~
  let resolved = newPath.trim();
  if (resolved.startsWith("~/") || resolved === "~") {
    resolved = path.join(os.homedir(), resolved.slice(1));
  }
  if (!path.isAbsolute(resolved)) {
    throw new Error("storageDir must be an absolute path (or start with ~)");
  }
  currentStorageDir = resolved;
  ensureStorageDir();
  fs.writeFileSync(
    CONFIG_PATH,
    JSON.stringify({ storageDir: resolved }, null, 2),
    "utf-8",
  );
}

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
  for (const dir of [currentStorageDir, drawingsDir(), filesDir()]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
  if (!fs.existsSync(metaPath())) {
    writeMeta({ folders: [], drawings: [] });
  }
}

export function readMeta(): Meta {
  const raw = fs.readFileSync(metaPath(), "utf-8");
  return JSON.parse(raw);
}

export function writeMeta(meta: Meta) {
  const tmp = metaPath() + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(meta, null, 2), "utf-8");
  fs.renameSync(tmp, metaPath());
}

export function readDrawing(id: string): string | null {
  const filePath = path.join(drawingsDir(), `${id}.excalidraw`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return fs.readFileSync(filePath, "utf-8");
}

export function writeDrawing(id: string, data: string) {
  const filePath = path.join(drawingsDir(), `${id}.excalidraw`);
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, data, "utf-8");
  fs.renameSync(tmp, filePath);
}

export function deleteDrawingFile(id: string) {
  const filePath = path.join(drawingsDir(), `${id}.excalidraw`);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

export function readFile(fileId: string): Buffer | null {
  const filePath = path.join(filesDir(), fileId);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  return fs.readFileSync(filePath);
}

export function writeFile(fileId: string, buffer: Buffer) {
  const filePath = path.join(filesDir(), fileId);
  const tmp = filePath + ".tmp";
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, filePath);
}

export function generateId(): string {
  return crypto.randomUUID();
}
