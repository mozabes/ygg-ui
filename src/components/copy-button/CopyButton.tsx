import { useEffect, useRef, useState } from 'react';
import { CheckIcon } from '../../internal/icons';
import { Button, type ButtonProps } from '../button/Button';

export type CopyButtonProps = Omit<ButtonProps, 'onClick' | 'value'> & {
  /** Text put on the clipboard. */
  value: string;
  /** Button text. */
  label?: string;
  /** Shown for a moment once it is copied. */
  copiedLabel?: string;
  /** Shown for a moment when the browser refuses (no permission, or a page not served over https). */
  failedLabel?: string;
  /** Fires once the text is on the clipboard. */
  onCopy?: () => void;
};

/** Button that copies `value` to the clipboard and shows a tick. */
export function CopyButton({
  value,
  size = 'small',
  variant = 'neutral',
  label = 'Copy',
  copiedLabel = 'Copied',
  failedLabel = "Couldn't copy",
  onCopy,
  ...rest
}: CopyButtonProps) {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copied = result === 'copied';
  const text = copied ? copiedLabel : result === 'failed' ? failedLabel : label;
  return (
    <Button
      data-slot="copy-button"
      {...rest}
      size={size}
      variant={variant}
      prefix={copied ? <CheckIcon /> : undefined}
      aria-label={text}
      onClick={async () => {
        let next: 'copied' | 'failed' = 'copied';
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          next = 'failed';
        }
        setResult(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setResult(null), 1500);
        if (next === 'copied') onCopy?.();
      }}
    >
      {text}
    </Button>
  );
}
