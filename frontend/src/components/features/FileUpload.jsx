import { useCallback, useMemo } from "react";
import { useDropzone } from "react-dropzone";
import {
  HiArrowUpTray,
  HiDocumentText,
  HiXMark,
} from "react-icons/hi2";

/**
 * FileUpload — Drag & drop zone with state-aware UI (idle / dragging / selected / uploading).
 *
 * @param {function}  onFileSelect     Called with the accepted File
 * @param {boolean}   isUploading      Shows progress bar
 * @param {number}    uploadProgress   0–100
 * @param {object}    accept           MIME accept map (default .pdf & .docx)
 */

const DEFAULT_ACCEPT = {
  "application/pdf": [".pdf"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
};

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload({
  onFileSelect,
  isUploading = false,
  uploadProgress = 0,
  accept = DEFAULT_ACCEPT,
}) {
  const onDrop = useCallback(
    (accepted) => {
      if (accepted.length) onFileSelect?.(accepted[0]);
    },
    [onFileSelect],
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    acceptedFiles,
    fileRejections,
  } = useDropzone({
    onDrop,
    accept,
    maxSize: MAX_SIZE,
    multiple: false,
    disabled: isUploading,
  });

  const file = acceptedFiles[0] ?? null;

  const borderClass = useMemo(() => {
    if (isDragActive) return "border-cyan-400/60 bg-cyan-400/[0.06]";
    if (file) return "border-emerald-500/40 bg-emerald-500/[0.04]";
    return "border-white/[0.08] hover:border-white/15";
  }, [isDragActive, file]);

  return (
    <div className="flex flex-col gap-2">
      <div
        {...getRootProps()}
        className={[
          "relative flex flex-col items-center justify-center gap-3",
          "rounded-2xl border-2 border-dashed cursor-pointer",
          "px-6 py-10 transition-all duration-300",
          borderClass,
          isUploading && "pointer-events-none opacity-70",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <input {...getInputProps()} />

        {/* icon */}
        {file ? (
          <HiDocumentText className="h-10 w-10 text-emerald-400" />
        ) : (
          <HiArrowUpTray
            className={`h-10 w-10 transition-transform duration-300 ${
              isDragActive
                ? "text-cyan-400 -translate-y-1 scale-110"
                : "text-gray-500"
            }`}
          />
        )}

        {/* text */}
        {isDragActive ? (
          <p className="text-sm text-cyan-300 font-medium">
            Drop your file here…
          </p>
        ) : file ? (
          <div className="text-center">
            <p className="text-sm text-gray-200 font-medium">{file.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatBytes(file.size)}
            </p>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-gray-300">
              <span className="font-semibold text-cyan-400">Click to upload</span>{" "}
              or drag &amp; drop
            </p>
            <p className="text-xs text-gray-500 mt-1">
              PDF or DOCX — max 10 MB
            </p>
          </div>
        )}

        {/* clear button when file selected */}
        {file && !isUploading && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              acceptedFiles.length = 0; // clear dropzone state
              onFileSelect?.(null);
            }}
            className="absolute top-3 right-3 p-1 rounded-lg text-gray-500
                       hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <HiXMark className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* progress bar */}
      {isUploading && (
        <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {/* rejection error */}
      {fileRejections.length > 0 && (
        <p className="text-xs text-red-400">
          {fileRejections[0].errors[0]?.message ?? "File not accepted."}
        </p>
      )}
    </div>
  );
}
