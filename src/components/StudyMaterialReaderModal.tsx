import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Highlighter,
  Maximize2,
  Minimize2,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { StudyMaterial, SubjectCourse } from "../types/study";

interface StudyMaterialReaderModalProps {
  material: StudyMaterial | null;
  onClose: () => void;
  course?: SubjectCourse;
  onStartSessionWithMaterial?: (materialId: string) => void;
}

export const StudyMaterialReaderModal: React.FC<StudyMaterialReaderModalProps> = ({
  material,
  onClose,
  course,
  onStartSessionWithMaterial,
}) => {
  const [isFullWidth, setIsFullWidth] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState(false);

  if (!material) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl relative my-auto flex flex-col transition-all max-h-[92vh] ${
          isFullWidth ? "max-w-[95vw] w-full h-[90vh]" : "max-w-[740px] w-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 truncate pr-4">
            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase font-semibold text-slate-500">
                  {material.fileType}
                </span>
                {course && (
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {course.name}
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                {material.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveHighlight(!activeHighlight)}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                activeHighlight
                  ? "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
              title="Highlight Key Points"
            >
              <Highlighter className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullWidth(!isFullWidth)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
              title={isFullWidth ? "Restore Window" : "Full Screen"}
            >
              {isFullWidth ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Document Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs font-mono text-slate-500 dark:text-slate-400 mb-4">
          <div className="flex items-center gap-2">
            <span>{material.fileName}</span>
            <span>·</span>
            <span>{material.fileSizeFormatted}</span>
            {material.pageCount && (
              <>
                <span>·</span>
                <span>{material.pageCount} Pages</span>
              </>
            )}
          </div>
          <span>{material.uploadDate}</span>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs sm:text-sm">
          {material.summary && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Summary & Key Points
              </span>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {material.summary}
              </p>
            </div>
          )}

          <div
            className={`p-4 sm:p-5 rounded-2xl border font-mono leading-relaxed whitespace-pre-wrap ${
              activeHighlight
                ? "bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/80 text-slate-800 dark:text-slate-200"
                : "bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
            }`}
          >
            {material.textContent || "No text preview available for this document."}
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Linked to: <strong className="text-slate-700 dark:text-slate-300">{course ? course.name : "All Subjects"}</strong>
          </span>

          <div className="flex items-center gap-2">
            {onStartSessionWithMaterial && (
              <button
                type="button"
                onClick={() => {
                  onStartSessionWithMaterial(material.id);
                  onClose();
                }}
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Study This Material in Timer →</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-3 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Done Reading
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
