import { useId, useLayoutEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { useLatest } from '../../internal/useLatest';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { slot } from '../../internal/slot';
import { useControllableState } from '../../hooks/useControllableState';
import touch from '../../internal/touch.module.css';
import styles from './FileUpload.module.css';

export interface FileRejection {
  file: File;
  /** `size`: over `maxSize`. `type`: not in `accept`. */
  reason: 'size' | 'type';
}

export type FileUploadProps = Omit<PropsOf<'div'>, 'onChange'> & {
  /** Allowed types, as on a file input: `.pdf,image/*`. Dropped files are checked too. */
  accept?: string;
  /** Keep adding files instead of replacing the one chosen. */
  multiple?: boolean;
  /** Dim it and ignore clicks and drops. */
  disabled?: boolean;
  /** The prompt in the drop zone, and the input's name. */
  label?: ReactNode;
  /** Smaller text under the prompt, e.g. the limits. */
  helpText?: ReactNode;
  /** Message under the drop zone. Replaces the one about refused files. */
  error?: ReactNode;
  /** Selected files (controlled). */
  files?: File[];
  /** Files at first, when uncontrolled. */
  defaultFiles?: File[];
  /** Fires with the whole list when files are added or removed. */
  onChange?: (files: File[]) => void;
  /** Bytes. Larger files are refused, with a message. */
  maxSize?: number;
  /** Fires with the files that were refused. A message shows either way. */
  onReject?: (rejected: FileRejection[]) => void;
  /** Form field name. Submits the files in the list. */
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

/** The browser's own reading of `accept`: extensions, MIME types, and `image/*` wildcards. */
function accepts(accept: string | undefined, file: File) {
  const rules = accept?.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules?.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) => (r.startsWith('.') ? name.endsWith(r) : r === '*/*' || (r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r)));
}

/**
 * Drop zone + file browser. Lists chosen files with sizes and remove buttons, and says which files
 * it refused.
 *
 * Parts (`data-slot`): `file-upload`, `file-upload-dropzone`, `file-upload-input`, `file-upload-error`,
 * `file-upload-list`, `file-upload-item`.
 */
export function FileUpload({
  accept,
  multiple = false,
  disabled = false,
  label = 'Drop files here or click to browse',
  helpText,
  error,
  files: filesProp,
  defaultFiles = [],
  onChange,
  maxSize,
  onReject,
  name,
  className,
  ...rest
}: FileUploadProps) {
  const [files, setFiles] = useControllableState({ value: filesProp, defaultValue: defaultFiles, onChange });
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [refused, setRefused] = useState<FileRejection[]>([]);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const rejected: FileRejection[] = [];
    const picked: File[] = [];
    for (const file of Array.from(fileList)) {
      if (!accepts(accept, file)) rejected.push({ file, reason: 'type' });
      else if (maxSize !== undefined && file.size > maxSize) rejected.push({ file, reason: 'size' });
      else picked.push(file);
    }
    setRefused(rejected);
    if (rejected.length) onReject?.(rejected);
    if (picked.length) setFiles(multiple ? [...files, ...picked] : picked.slice(0, 1));
  };

  // The native input only knows the last pick. Give it the list on screen, so a form submits that
  // and choosing a removed or refused file again counts as a change.
  const sync = () => {
    if (!inputRef.current) return;
    const data = new DataTransfer();
    for (const f of files) data.items.add(f);
    try {
      inputRef.current.files = data.files;
    } catch {
      // user-event's `upload()` replaces `files` with a getter; tests still see `onChange`.
    }
  };
  const syncRef = useLatest(sync);
  useLayoutEffect(() => syncRef.current(), [files, syncRef]);

  const refusedText = refused
    .map(({ file, reason }) => (reason === 'size' ? `${file.name} is larger than ${formatBytes(maxSize ?? 0)}.` : `${file.name} is not an accepted type.`))
    .join(' ');
  const message = error || refusedText;

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    handleFiles(event.dataTransfer.files);
  };

  return (
    <div {...rest} data-slot="file-upload" className={cx(styles.host, className)}>
      {/*
        A <label>, not a role="button" div. The previous structure nested a focusable file
        input inside an interactive control, which is invalid (axe `nested-interactive`), and
        a negative tabindex does not fix it — assistive tech can still reach the input.
        Wrapping in a label makes the nesting legitimate: the input keeps its own keyboard
        focus and native activation, and the visible prompt becomes its accessible name with
        no aria-label needed. Focus is drawn on the dropzone via :focus-within.
      */}
      <label
        data-slot={slot('file-upload', 'dropzone')}
        className={cx(styles.dropzone, !!message && styles.invalid, dragging && styles.dragging, disabled && styles.disabled)}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(e) => {
          // Also fires on the way from the zone onto the icon or text inside it.
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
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
          data-slot={slot('file-upload', 'input')}
          aria-describedby={message ? errorId : undefined}
          aria-invalid={message ? true : undefined}
          id={inputId}
          className={styles.hiddenInput}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            handleFiles(e.target.files);
            // Also when the list didn't change: the native input now holds the refused file.
            requestAnimationFrame(() => syncRef.current());
          }}
        />
      </label>

      <div id={errorId} role="alert" data-slot={slot('file-upload', 'error')} className={styles.error}>
        {message}
      </div>

      {files.length > 0 && (
        <ul data-slot={slot('file-upload', 'list')} className={styles.fileList}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} data-slot={slot('file-upload', 'item')} className={styles.fileItem}>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.fileSize}>{formatBytes(file.size)}</span>
              <button
                type="button"
                className={cx(styles.removeButton, touch.target)}
                disabled={disabled}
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
