import { useState } from 'react';
import { CheckIcon } from '../../internal/icons';
import { Button, type ButtonProps } from '../button/Button';

export type CopyButtonProps = Omit<ButtonProps, 'onClick' | 'value'> & {
  /** Text put on the clipboard. */
  value: string;
  label?: string;
  copiedLabel?: string;
  onCopy?: () => void;
};

/** Button that copies `value` to the clipboard and shows a tick. */
export function CopyButton({
  value,
  size = 'small',
  variant = 'neutral',
  label = 'Copy',
  copiedLabel = 'Copied',
  onCopy,
  ...rest
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      {...rest}
      size={size}
      variant={variant}
      prefix={copied ? <CheckIcon /> : undefined}
      aria-label={copied ? copiedLabel : label}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        onCopy?.();
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? copiedLabel : label}
    </Button>
  );
}
