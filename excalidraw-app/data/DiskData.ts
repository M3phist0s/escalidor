import { debounce } from "@excalidraw/common";
import { clearAppStateForLocalStorage } from "@excalidraw/excalidraw/appState";
import type { ExcalidrawElement } from "@excalidraw/element/types";
import type { AppState, BinaryFiles } from "@excalidraw/excalidraw/types";
import type { DrawingMeta, Folder } from "../app-jotai-persistence";

const API = "/api";
const DISK_SAVE_DEBOUNCE_TIMEOUT = 1000;

async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export class DiskData {
  static save = debounce(
    async (
      drawingId: string,
      elements: readonly ExcalidrawElement[],
      appState: Partial<AppState>,
      files: BinaryFiles,
    ) => {
      // Strip non-serializable keys (Map collaborators, etc.) before persisting
      const cleanedAppState = clearAppStateForLocalStorage(appState);
      await apiFetch(`/drawings/${drawingId}`, {
        method: "PUT",
        body: JSON.stringify({
          data: { elements, appState: cleanedAppState, files },
        }),
      });
    },
    DISK_SAVE_DEBOUNCE_TIMEOUT,
  );

  static async load(
    drawingId: string,
  ): Promise<{
    meta: DrawingMeta;
    data: { elements: ExcalidrawElement[]; appState: Partial<AppState>; files: BinaryFiles };
  } | null> {
    return apiFetch(`/drawings/${drawingId}`);
  }

  static async listDrawings(folderId?: string): Promise<DrawingMeta[]> {
    const query = folderId ? `?folderId=${folderId}` : "";
    return (await apiFetch<DrawingMeta[]>(`/drawings${query}`)) || [];
  }

  static async createDrawing(
    name: string,
    folderId?: string | null,
  ): Promise<DrawingMeta | null> {
    return apiFetch("/drawings", {
      method: "POST",
      body: JSON.stringify({ name, folderId }),
    });
  }

  static async updateDrawing(
    id: string,
    updates: { name?: string },
  ): Promise<DrawingMeta | null> {
    return apiFetch(`/drawings/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  }

  static async deleteDrawing(id: string): Promise<boolean> {
    const result = await apiFetch(`/drawings/${id}`, { method: "DELETE" });
    return result !== null;
  }

  static async moveDrawing(
    id: string,
    folderId: string | null,
  ): Promise<DrawingMeta | null> {
    return apiFetch(`/drawings/${id}/move`, {
      method: "PUT",
      body: JSON.stringify({ folderId }),
    });
  }

  static async listFolders(): Promise<Folder[]> {
    return (await apiFetch<Folder[]>("/folders")) || [];
  }

  static async createFolder(name: string): Promise<Folder | null> {
    return apiFetch("/folders", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
  }

  static async renameFolder(
    id: string,
    name: string,
  ): Promise<Folder | null> {
    return apiFetch(`/folders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
  }

  static async deleteFolder(id: string): Promise<boolean> {
    const result = await apiFetch(`/folders/${id}`, { method: "DELETE" });
    return result !== null;
  }

  static async getConfig(): Promise<{ storageDir: string } | null> {
    return apiFetch<{ storageDir: string }>(`/config`);
  }

  static async browse(
    targetPath?: string,
  ): Promise<{
    path: string;
    parent: string | null;
    entries: { name: string; path: string }[];
  } | null> {
    const query = targetPath
      ? `?path=${encodeURIComponent(targetPath)}`
      : "";
    return apiFetch(`/browse${query}`);
  }

  static async setConfig(
    storageDir: string,
  ): Promise<{ storageDir: string } | { error: string } | null> {
    try {
      const res = await fetch(`/api/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storageDir }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { error: json?.error || "failed" };
      }
      return json;
    } catch (e: any) {
      return { error: e?.message || "network error" };
    }
  }
}
