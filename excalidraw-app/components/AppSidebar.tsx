import { DefaultSidebar, Sidebar } from "@excalidraw/excalidraw";

import { DrawingsSidebar } from "./DrawingsSidebar";

import "./AppSidebar.scss";

const folderIcon = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

export const AppSidebar = ({
  onLoadDrawing,
}: {
  onLoadDrawing: (drawingId: string) => void;
}) => {
  return (
    <DefaultSidebar>
      <DefaultSidebar.TabTriggers>
        <Sidebar.TabTrigger tab="drawings">
          {folderIcon}
        </Sidebar.TabTrigger>
      </DefaultSidebar.TabTriggers>
      <Sidebar.Tab tab="drawings">
        <DrawingsSidebar onLoadDrawing={onLoadDrawing} />
      </Sidebar.Tab>
    </DefaultSidebar>
  );
};
