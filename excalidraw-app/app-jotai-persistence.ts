import { atom } from "./app-jotai";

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

export const currentDrawingIdAtom = atom<string | null>(null);
export const currentDrawingNameAtom = atom<string>("Untitled");
export const foldersAtom = atom<Folder[]>([]);
export const drawingsListAtom = atom<DrawingMeta[]>([]);
export const selectedFolderIdAtom = atom<string | null>(null);
export const isSavingToDiskAtom = atom(false);
export const diskSaveErrorAtom = atom<string | null>(null);
