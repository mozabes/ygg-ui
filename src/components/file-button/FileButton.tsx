import { useRef } from 'react';
import { Button, type ButtonProps } from '../button/Button';

export type FileButtonProps = Omit<ButtonProps, 'onClick' | 'href' | 'target' | 'rel' | 'download'> & {
  /** Gets the chosen files. Not called when the picker is cancelled. */
  onFiles: (files: File[]) => void;
  /** Types to offer: `image/*`, `.json,.csv`. */
  accept?: string;
  /** Let several be chosen at once. */
  multiple?: boolean;
  /** On a phone, go straight to the camera: `environment` for the back one, `user` for the front. */
  capture?: 'user' | 'environment';
};

/** A Button that opens the file picker and hands you the files. For a drop area with a list, use `FileUpload`. */
export function FileButton({ onFiles, accept, multiple = false, capture, children, ...rest }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button data-slot="file-button" {...rest} onClick={() => input.current?.click()}>
        {children}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        capture={capture}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          // Cleared so choosing the same file again still counts.
          e.target.value = '';
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}
