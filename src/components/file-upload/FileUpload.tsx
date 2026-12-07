import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './FileUpload.module.css';

export type FileUploadProps = Omit<PropsOf<'div'>, 'onChange'> & {
  /** Filters the file picker only. Dropped files are not checked against it. */
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: ReactNode;
  helpText?: ReactNode;
  /** Selected files (controlled). */
  files?: File[];
  defaultFiles?: File[];
  onChange?: (files: File[]) => void;
  /** Bytes. Larger files are dropped silently, so say the limit in `helpText`. */
  maxSize?: number;
  /** Form field name for the native input. */
  name?: string;
};

function formatBytes(n: number) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i ? 1 : 0)} ${units[i]}`;
}

/** Drop zone + file browser. Lists chosen files with sizes and remove buttons. */
export function FileUpload({
  accept,
  multiple = false,
  disabled = false,
  label = 'Drop files here or click to browse',
  helpText,
  files: filesProp,
  defaultFiles = [],
  onChange,
  maxSize,
  name,
  className,
  ...rest
}: FileUploadProps) {
  const [files, setFiles] = useControllableState({ value: filesProp, defaultValue: defaultFiles, onChange });
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const picked = Array.from(fileList).filter((f) => maxSize === undefined || f.size <= maxSize);
    setFiles(multiple ? [...files, ...picked] : picked.slice(0, 1));
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div {...rest} className={cx(styles.host, className)}>
      {/*
        A <label>, not a role="button" div. The previous structure nested a focusable file
        input inside an interactive control, which is invalid (axe `nested-interactive`), and
        a negative tabindex does not fix it — assistive tech can still reach the input.
        Wrapping in a label makes the nesting legitimate: the input keeps its own keyboard
        focus and native activation, and the visible prompt becomes its accessible name with
        no aria-label needed. Focus is drawn on the dropzone via :focus-within.
      */}
      <label
        className={cx(styles.dropzone, dragging && styles.dragging, disabled && styles.disabled)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        htmlFor={inputId}
      >
        <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span className={styles.label}>{label}</span>
        {helpText && <span className={styles.helpText}>{helpText}</span>}
        <input
          ref={inputRef}
          id={inputId}
          className={styles.hiddenInput}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </label>

      {files.length > 0 && (
        <ul className={styles.fileList}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className={styles.fileItem}>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{formatBytes(file.size)}</span>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => setFiles(files.filter((_, i) => i !== index))}
                aria-label={`Remove ${file.name}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
