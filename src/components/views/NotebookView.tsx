import React from 'react';
import { NotebookEntry } from '../../types';
import { NotebookWorkspace } from '../notebook/NotebookWorkspace';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface NotebookViewProps {
  entries?: NotebookEntry[];
  selectedNoteId?: string;
}

export const NotebookView: React.FC<NotebookViewProps> = ({
  selectedNoteId,
}) => {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-[#080C13] select-text animate-in fade-in duration-150">
      {/* Real Open Canvas Notebook Workspace */}
      <div className="flex-1 overflow-hidden min-h-0">
        <NotebookWorkspace initialSelectedNoteId={selectedNoteId} />
      </div>

      {/* Notutorr Watermark Footer */}
      <div className="no-print shrink-0">
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Personal Knowledge Management & Open Canvas Workspace" />
      </div>
    </div>
  );
};
