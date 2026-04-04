import { useCallback, useEffect, useRef, useState } from "react";
import { useAtom, useAtomValue } from "../app-jotai";
import {
  currentDrawingIdAtom,
  currentDrawingNameAtom,
  drawingsListAtom,
  foldersAtom,
  selectedFolderIdAtom,
} from "../app-jotai-persistence";
import type { DrawingMeta, Folder } from "../app-jotai-persistence";
import { DiskData } from "../data/DiskData";

import "./DrawingsSidebar.scss";

export const DrawingsSidebar = ({
  onLoadDrawing,
}: {
  onLoadDrawing: (drawingId: string) => void;
}) => {
  const [folders, setFolders] = useAtom(foldersAtom);
  const [drawings, setDrawings] = useAtom(drawingsListAtom);
  const currentDrawingId = useAtomValue(currentDrawingIdAtom);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(),
  );
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const renameInputRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    const [f, d] = await Promise.all([
      DiskData.listFolders(),
      DiskData.listDrawings(),
    ]);
    setFolders(f);
    setDrawings(d);
  }, [setFolders, setDrawings]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleNewFolder = async () => {
    const name = prompt("Nom du dossier:");
    if (!name) return;
    await DiskData.createFolder(name);
    refresh();
  };

  const handleNewDrawing = async (folderId?: string | null) => {
    const name = prompt("Nom du dessin:") || "Untitled";
    const drawing = await DiskData.createDrawing(name, folderId);
    if (drawing) {
      await refresh();
      onLoadDrawing(drawing.id);
    }
  };

  const handleDeleteDrawing = async (id: string) => {
    if (!confirm("Supprimer ce dessin ?")) return;
    await DiskData.deleteDrawing(id);
    refresh();
  };

  const handleDeleteFolder = async (id: string) => {
    if (!confirm("Supprimer ce dossier ? Les dessins seront déplacés à la racine.")) return;
    await DiskData.deleteFolder(id);
    refresh();
  };

  const startRename = (id: string, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
    setTimeout(() => renameInputRef.current?.focus(), 0);
  };

  const finishRename = async (type: "folder" | "drawing") => {
    if (!renamingId || !renameValue.trim()) {
      setRenamingId(null);
      return;
    }
    if (type === "folder") {
      await DiskData.renameFolder(renamingId, renameValue.trim());
    } else {
      await DiskData.updateDrawing(renamingId, { name: renameValue.trim() });
    }
    setRenamingId(null);
    refresh();
  };

  const handleMoveDrawing = async (drawingId: string, folderId: string | null) => {
    await DiskData.moveDrawing(drawingId, folderId);
    refresh();
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const drawingsInFolder = (folderId: string) =>
    drawings.filter((d) => d.folderId === folderId);

  const unsortedDrawings = drawings.filter((d) => !d.folderId);

  const renderDrawingItem = (drawing: DrawingMeta) => {
    const isActive = drawing.id === currentDrawingId;
    return (
      <div
        key={drawing.id}
        className={`drawings-sidebar__item ${isActive ? "drawings-sidebar__item--active" : ""}`}
        onClick={() => onLoadDrawing(drawing.id)}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("drawingId", drawing.id);
        }}
      >
        {renamingId === drawing.id ? (
          <input
            ref={renameInputRef}
            className="drawings-sidebar__rename-input"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={() => finishRename("drawing")}
            onKeyDown={(e) => {
              if (e.key === "Enter") finishRename("drawing");
              if (e.key === "Escape") setRenamingId(null);
            }}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <>
            <span className="drawings-sidebar__item-name">{drawing.name}</span>
            <div className="drawings-sidebar__item-actions">
              <button
                title="Renommer"
                onClick={(e) => {
                  e.stopPropagation();
                  startRename(drawing.id, drawing.name);
                }}
              >
                &#9998;
              </button>
              <button
                title="Supprimer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteDrawing(drawing.id);
                }}
              >
                &times;
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  const renderFolder = (folder: Folder) => {
    const isExpanded = expandedFolders.has(folder.id);
    const folderDrawings = drawingsInFolder(folder.id);

    return (
      <div
        key={folder.id}
        className="drawings-sidebar__folder"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const drawingId = e.dataTransfer.getData("drawingId");
          if (drawingId) handleMoveDrawing(drawingId, folder.id);
        }}
      >
        <div
          className="drawings-sidebar__folder-header"
          onClick={() => toggleFolder(folder.id)}
        >
          <span className="drawings-sidebar__folder-arrow">
            {isExpanded ? "\u25BE" : "\u25B8"}
          </span>
          {renamingId === folder.id ? (
            <input
              ref={renameInputRef}
              className="drawings-sidebar__rename-input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={() => finishRename("folder")}
              onKeyDown={(e) => {
                if (e.key === "Enter") finishRename("folder");
                if (e.key === "Escape") setRenamingId(null);
              }}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <>
              <span className="drawings-sidebar__folder-name">
                {folder.name}
              </span>
              <span className="drawings-sidebar__folder-count">
                ({folderDrawings.length})
              </span>
            </>
          )}
          <div className="drawings-sidebar__folder-actions">
            <button
              title="Nouveau dessin"
              onClick={(e) => {
                e.stopPropagation();
                handleNewDrawing(folder.id);
              }}
            >
              +
            </button>
            <button
              title="Renommer"
              onClick={(e) => {
                e.stopPropagation();
                startRename(folder.id, folder.name);
              }}
            >
              &#9998;
            </button>
            <button
              title="Supprimer"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteFolder(folder.id);
              }}
            >
              &times;
            </button>
          </div>
        </div>
        {isExpanded && (
          <div className="drawings-sidebar__folder-content">
            {folderDrawings.length === 0 ? (
              <div className="drawings-sidebar__empty">Vide</div>
            ) : (
              folderDrawings.map(renderDrawingItem)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="drawings-sidebar">
      <div className="drawings-sidebar__header">
        <button
          className="drawings-sidebar__btn"
          onClick={() => handleNewDrawing(null)}
        >
          + Dessin
        </button>
        <button className="drawings-sidebar__btn" onClick={handleNewFolder}>
          + Dossier
        </button>
      </div>

      <div
        className="drawings-sidebar__list"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const drawingId = e.dataTransfer.getData("drawingId");
          if (drawingId) handleMoveDrawing(drawingId, null);
        }}
      >
        {folders.map(renderFolder)}

        {unsortedDrawings.length > 0 && (
          <div className="drawings-sidebar__unsorted">
            <div className="drawings-sidebar__section-label">Sans dossier</div>
            {unsortedDrawings.map(renderDrawingItem)}
          </div>
        )}

        {folders.length === 0 && drawings.length === 0 && (
          <div className="drawings-sidebar__empty-state">
            Aucun dessin. Cliquez sur "+ Dessin" pour commencer.
          </div>
        )}
      </div>
    </div>
  );
};
