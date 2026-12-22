import React from 'react';
import { NotebookEntry } from '../../types';
import { NotutorrNotebookWorkspace } from '../notebook-workspace/NotutorrNotebookWorkspace';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface NotebookViewProps {
  entries?: NotebookEntry[];
  selectedNoteId?: string;
  onOpenUpgradeModal?: () => void;
}

export const NotebookView: React.FC<NotebookViewProps> = ({
  onOpenUpgradeModal = () => {},
}) => {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-transparent select-text animate-in fade-in duration-150">
      <div className="flex-1 overflow-hidden min-h-0">
        <NotutorrNotebookWorkspace onOpenUpgradeModal={onOpenUpgradeModal} />
      </div>

      <div className="no-print shrink-0">
        <NotutorrWatermarkFooter text="Notutorr IAS Academy · Notutorr Notebook Knowledge Management System" />
      </div>
    </div>
  );
};
