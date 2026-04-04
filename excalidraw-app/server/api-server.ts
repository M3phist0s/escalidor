import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import os from "os";
import {
  ensureStorageDir,
  readMeta,
  writeMeta,
  readDrawing,
  writeDrawing,
  deleteDrawingFile,
  readFile,
  writeFile,
  generateId,
  getStorageDir,
  setStorageDir,
} from "./storage";

const app = express();
const PORT = Number(process.env.API_PORT || 3002);

app.use(cors({ origin: true }));
app.use(express.json({ limit: "50mb" }));

ensureStorageDir();

// --- Config ---

app.get("/api/config", (_req, res) => {
  res.json({ storageDir: getStorageDir() });
});

app.put("/api/config", (req, res) => {
  const { storageDir } = req.body;
  try {
    setStorageDir(storageDir);
    res.json({ storageDir: getStorageDir() });
  } catch (e: any) {
    res.status(400).json({ error: e?.message || "invalid storageDir" });
  }
});

app.get("/api/browse", (req, res) => {
  let target = (req.query.path as string) || os.homedir();
  // expand ~
  if (target.startsWith("~/") || target === "~") {
    target = path.join(os.homedir(), target.slice(1));
  }
  try {
    if (!path.isAbsolute(target)) {
      return res.status(400).json({ error: "path must be absolute" });
    }
    const stat = fs.statSync(target);
    if (!stat.isDirectory()) {
      return res.status(400).json({ error: "not a directory" });
    }
    const entries = fs
      .readdirSync(target, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => ({ name: d.name, path: path.join(target, d.name) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const parent = path.dirname(target);
    res.json({
      path: target,
      parent: parent === target ? null : parent,
      entries,
    });
  } catch (e: any) {
    res.status(400).json({ error: e?.message || "cannot read directory" });
  }
});

// --- Folders ---

app.get("/api/folders", (_req, res) => {
  const meta = readMeta();
  res.json(meta.folders);
});

app.post("/api/folders", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  const meta = readMeta();
  const folder = {
    id: generateId(),
    name,
    createdAt: new Date().toISOString(),
    order: meta.folders.length,
  };
  meta.folders.push(folder);
  writeMeta(meta);
  res.status(201).json(folder);
});

app.put("/api/folders/:id", (req, res) => {
  const { name } = req.body;
  const meta = readMeta();
  const folder = meta.folders.find((f) => f.id === req.params.id);
  if (!folder) {
    return res.status(404).json({ error: "folder not found" });
  }
  if (name) folder.name = name;
  writeMeta(meta);
  res.json(folder);
});

app.delete("/api/folders/:id", (req, res) => {
  const meta = readMeta();
  const idx = meta.folders.findIndex((f) => f.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "folder not found" });
  }
  // Move drawings from this folder to root
  for (const d of meta.drawings) {
    if (d.folderId === req.params.id) {
      d.folderId = null;
    }
  }
  meta.folders.splice(idx, 1);
  writeMeta(meta);
  res.json({ ok: true });
});

// --- Drawings ---

app.get("/api/drawings", (req, res) => {
  const meta = readMeta();
  const folderId = req.query.folderId as string | undefined;
  if (folderId) {
    res.json(meta.drawings.filter((d) => d.folderId === folderId));
  } else {
    res.json(meta.drawings);
  }
});

app.get("/api/drawings/:id", (req, res) => {
  const data = readDrawing(req.params.id);
  if (!data) {
    return res.status(404).json({ error: "drawing not found" });
  }
  const meta = readMeta();
  const drawingMeta = meta.drawings.find((d) => d.id === req.params.id);
  res.json({ meta: drawingMeta, data: JSON.parse(data) });
});

app.post("/api/drawings", (req, res) => {
  const { name, folderId, data } = req.body;
  const id = generateId();
  const now = new Date().toISOString();
  const meta = readMeta();
  const drawingMeta = {
    id,
    name: name || "Untitled",
    folderId: folderId || null,
    createdAt: now,
    updatedAt: now,
  };
  meta.drawings.push(drawingMeta);
  writeMeta(meta);
  if (data) {
    writeDrawing(id, JSON.stringify(data));
  } else {
    writeDrawing(id, JSON.stringify({ elements: [], appState: {}, files: {} }));
  }
  res.status(201).json(drawingMeta);
});

app.put("/api/drawings/:id", (req, res) => {
  const meta = readMeta();
  const drawingMeta = meta.drawings.find((d) => d.id === req.params.id);
  if (!drawingMeta) {
    return res.status(404).json({ error: "drawing not found" });
  }
  const { name, data } = req.body;
  if (name) drawingMeta.name = name;
  drawingMeta.updatedAt = new Date().toISOString();
  writeMeta(meta);
  if (data) {
    writeDrawing(req.params.id, JSON.stringify(data));
  }
  res.json(drawingMeta);
});

app.delete("/api/drawings/:id", (req, res) => {
  const meta = readMeta();
  const idx = meta.drawings.findIndex((d) => d.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "drawing not found" });
  }
  meta.drawings.splice(idx, 1);
  writeMeta(meta);
  deleteDrawingFile(req.params.id);
  res.json({ ok: true });
});

app.put("/api/drawings/:id/move", (req, res) => {
  const { folderId } = req.body;
  const meta = readMeta();
  const drawingMeta = meta.drawings.find((d) => d.id === req.params.id);
  if (!drawingMeta) {
    return res.status(404).json({ error: "drawing not found" });
  }
  drawingMeta.folderId = folderId || null;
  writeMeta(meta);
  res.json(drawingMeta);
});

// --- Files (binary assets) ---

app.get("/api/files/:fileId", (req, res) => {
  const data = readFile(req.params.fileId);
  if (!data) {
    return res.status(404).json({ error: "file not found" });
  }
  res.set("Content-Type", "application/octet-stream");
  res.send(data);
});

app.post("/api/files/:fileId", (req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (chunk: Buffer) => chunks.push(chunk));
  req.on("end", () => {
    writeFile(req.params.fileId, Buffer.concat(chunks));
    res.status(201).json({ ok: true });
  });
});

app.listen(PORT, () => {
  console.log(`Excalidraw API server running on http://localhost:${PORT}`);
});
