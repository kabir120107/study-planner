import React, { useState } from "react";
import {
  FileText,
  Upload,
  X,
  CheckCircle2,
  BookOpen,
  FileCode,
  Sparkles,
  Paperclip,
} from "lucide-react";
import { StudyMaterial, SubjectCourse } from "../types/study";

interface ImportStudyMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: SubjectCourse[];
  defaultSubjectId?: string;
  onImportMaterial: (material: StudyMaterial) => void;
}

export const ImportStudyMaterialModal: React.FC<ImportStudyMaterialModalProps> = ({
  isOpen,
  onClose,
  courses,
  defaultSubjectId,
  onImportMaterial,
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    defaultSubjectId || (courses[0]?.id || "general")
  );
  const [title, setTitle] = useState("");
  const [fileType, setFileType] = useState<"pdf" | "docx" | "txt" | "slides" | "notes">("pdf");
  const [fileSizeFormatted, setFileSizeFormatted] = useState("1.8 MB");
  const [fileName, setFileName] = useState("");
  const [summary, setSummary] = useState("");
  const [textContent, setTextContent] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [importedNotice, setImportedNotice] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    processFile(file);
  };

  const processFile = (file: File) => {
    const name = file.name;
    setFileName(name);
    if (!title) {
      setTitle(name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
    }

    // Format file size
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    setFileSizeFormatted(file.size > 1024 * 1024 ? `${sizeMb} MB` : `${Math.round(file.size / 1024)} KB`);

    // Determine type
    const ext = name.split(".").pop()?.toLowerCase();
    if (ext === "pdf") setFileType("pdf");
    else if (ext === "docx" || ext === "doc") setFileType("docx");
    else if (ext === "txt" || ext === "md") setFileType("txt");
    else if (ext === "pptx" || ext === "ppt") setFileType("slides");
    else setFileType("notes");

    // Read content if text
    if (file.type.includes("text") || ext === "txt" || ext === "md") {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setTextContent(text);
        if (!summary) {
          setSummary(text.slice(0, 180) + (text.length > 180 ? "..." : ""));
        }
      };
      reader.readAsText(file);
    } else {
      // Mock generated preview summary for binary document files
      setSummary(`Imported academic study material for ${courses.find(c => c.id === selectedSubjectId)?.name || "coursework"}. Ready for focused reading sessions.`);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !fileName.trim()) return;

    const finalTitle = title.trim() || fileName.trim() || "Study Document";
    const finalFileName = fileName.trim() || `${finalTitle.replace(/\s+/g, "_")}.${fileType}`;

    const newMaterial: StudyMaterial = {
      id: `mat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      subjectId: selectedSubjectId,
      title: finalTitle,
      fileName: finalFileName,
      fileSizeFormatted,
      fileType,
      uploadDate: new Date().toISOString().split("T")[0],
      summary: summary.trim() || `Study notes and reading material for ${courses.find(c => c.id === selectedSubjectId)?.name || "self-study"}.`,
      textContent: textContent.trim() || `# ${finalTitle}\n\nKey Concepts & Lecture Notes\n\n- Dedicated study block material for focused preparation.\n- Review definitions, formulas, and edge cases.\n- Integrate with timed Pomodoro sessions to track study hours.`,
      pageCount: fileType === "pdf" ? Math.floor(10 + Math.random() * 25) : undefined,
    };

    onImportMaterial(newMaterial);
    setImportedNotice(true);
    setTimeout(() => {
      setImportedNotice(false);
      onClose();
    }, 900);
  };

  const handleQuickPreset = (presetName: string, presetType: "pdf" | "docx" | "txt", presetSnippet: string) => {
    const course = courses.find((c) => c.id === selectedSubjectId) || courses[0];
    const courseName = course ? course.name : "Study";
    const generatedTitle = `${courseName} ${presetName}`;
    const generatedFile = `${courseName.replace(/\s+/g, "_")}_${presetName.replace(/\s+/g, "_")}.${presetType}`;

    const newMaterial: StudyMaterial = {
      id: `mat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      subjectId: course?.id || "general",
      title: generatedTitle,
      fileName: generatedFile,
      fileSizeFormatted: presetType === "pdf" ? "2.1 MB" : "640 KB",
      fileType: presetType,
      uploadDate: new Date().toISOString().split("T")[0],
      summary: `Pre-formatted study document for ${courseName}. Includes core theorems and problem-solving steps.`,
      textContent: presetSnippet,
      pageCount: presetType === "pdf" ? 24 : 8,
    };

    onImportMaterial(newMaterial);
    setImportedNotice(true);
    setTimeout(() => {
      setImportedNotice(false);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-7 max-w-[560px] w-full shadow-2xl relative my-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-bold">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Import Study Material
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload PDF, DOCX, lecture slides, or notes to read during focus sessions
            </p>
          </div>
        </div>

        {importedNotice ? (
          <div className="my-6 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-center space-y-1">
            <CheckCircle2 className="w-6 h-6 text-slate-900 dark:text-white mx-auto" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Study Material Imported
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ready in Focus Timer for reading and study tracking.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 mt-4">
            {/* Subject Association */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Link to Subject:
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.assignedDay.slice(0, 3)})
                  </option>
                ))}
                <option value="general">General / All Subjects</option>
              </select>
            </div>

            {/* Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`p-4 rounded-xl border border-dashed text-center transition-colors ${
                isDragging
                  ? "border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800"
                  : "border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30"
              }`}
            >
              <input
                type="file"
                id="study-file-input"
                onChange={handleFileChange}
                accept=".pdf,.docx,.doc,.txt,.md,.pptx,.ppt"
                className="hidden"
              />
              <label
                htmlFor="study-file-input"
                className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
              >
                <Paperclip className="w-4 h-4 text-slate-400" />
                <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  Click to select file <span className="text-slate-400 font-normal">or drag & drop</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  PDF, DOCX, Text, or Slides
                </p>
              </label>

              {fileName && (
                <div className="mt-2.5 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs flex items-center justify-between">
                  <span className="font-medium truncate text-slate-900 dark:text-white">
                    {fileName}
                  </span>
                  <span className="font-mono text-slate-400 text-[10px] shrink-0 ml-2">
                    {fileSizeFormatted}
                  </span>
                </div>
              )}
            </div>

            {/* Title & Type */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Document Title:
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lecture Notes"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Format:
                </label>
                <select
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value as "pdf" | "docx" | "txt" | "slides" | "notes")}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none uppercase font-mono"
                >
                  <option value="pdf">PDF</option>
                  <option value="docx">Word</option>
                  <option value="slides">Slides</option>
                  <option value="txt">Text</option>
                  <option value="notes">Notes</option>
                </select>
              </div>
            </div>

            {/* Notes / Text Excerpt */}
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Notes or Text Content (Optional):
              </label>
              <textarea
                rows={2}
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Paste key notes or formulas here..."
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none resize-none font-mono"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="py-1.5 px-3 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-1.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                Save Material
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
