import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { SearchIcon } from '../../internal/icons';
import { useChanged } from '../../internal/useChanged';
import { ModalSurface } from '../../internal/ModalSurface';
import { useControllableState } from '../../hooks/useControllableState';
import { useHotkeys } from '../../hooks/useHotkeys';
import styles from './CommandPalette.module.css';

export interface Command {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  group?: string;
  /** Extra words to match on. */
  keywords?: string[];
  /** Display-only shortcut hint. */
  shortcut?: ReactNode;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  /** Whether it is showing (controlled). Use with `onOpenChange`. */
  open?: boolean;
  /** Start open, uncontrolled. */
  defaultOpen?: boolean;
  /** Fires when it opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Called when it closes, however it closes. */
  onClose?: () => void;
  /** Everything that can be found and run. */
  commands: Command[];
  /** Hint in the search box. */
  placeholder?: string;
  /** Global shortcut that opens it, e.g. "mod+k". */
  hotkey?: string;
  /** Shown when nothing matches. */
  emptyText?: ReactNode;
  className?: string;
}

/** Every whitespace-separated term must appear in the label, description or keywords. */
function matches(cmd: Command, query: string) {
  const hay = [cmd.label, cmd.description ?? '', ...(cmd.keywords ?? [])].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((term) => hay.includes(term));
}

export function CommandPalette({
  open,
  defaultOpen = false,
  onOpenChange,
  onClose,
  commands,
  placeholder = 'Type a command or search...',
  hotkey,
  emptyText = 'No results found',
  className,
}: CommandPaletteProps) {
  const [isOpen, setOpen] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  useHotkeys(hotkey ? { [hotkey]: () => setOpen(!isOpen) } : {}, { allowInInputs: true, enabled: Boolean(hotkey) });

  // Every opening starts afresh.
  const toggled = useChanged(isOpen);
  if (toggled && isOpen) {
    setQuery('');
    setActive(0);
  }
  useEffect(() => {
    if (isOpen) requestAnimationFrame(() => input.current?.focus());
  }, [isOpen]);

  // Grouped in first-seen group order, filtered.
  const groups = useMemo(() => {
    const out = new Map<string, Command[]>();
    for (const c of commands) {
      if (query && !matches(c, query)) continue;
      const g = c.group ?? '';
      out.set(g, [...(out.get(g) ?? []), c]);
    }
    return [...out.entries()];
  }, [commands, query]);
  const flat = groups.flatMap(([, cmds]) => cmds);

  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const run = (cmd: Command | undefined) => {
    if (!cmd) return;
    close();
    cmd.onSelect();
  };

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, listId]);

  return (
    <ModalSurface slotName="command-palette" open={isOpen} onClose={close} label="Command palette" noHeader flush size="medium" className={cx(styles.palette, className)}>
      <div className={styles.search}>
        <SearchIcon className={styles.searchIcon} />
        <input
          ref={input}
          role="combobox"
          aria-label="Search commands"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={flat.length ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          className={styles.input}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.currentTarget.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setActive((i) => Math.min(flat.length - 1, i + 1));
            else if (e.key === 'ArrowUp') setActive((i) => Math.max(0, i - 1));
            else if (e.key === 'Home') setActive(0);
            else if (e.key === 'End') setActive(flat.length - 1);
            else if (e.key === 'Enter') run(flat[active]);
            else return;
            e.preventDefault();
          }}
        />
      </div>
      <div id={listId} role="listbox" aria-label="Commands" className={styles.list}>
        {flat.length === 0 && <div className={styles.empty}>{emptyText}</div>}
        {groups.map(([group, cmds]) => (
          <div key={group} role="group" aria-label={group || undefined}>
            {group && <div className={styles.group}>{group}</div>}
            {cmds.map((cmd) => {
              const i = flat.indexOf(cmd);
              return (
                <div
                  key={cmd.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={cx(styles.option, i === active && styles.active)}
                  onPointerMove={() => setActive(i)}
                  onClick={() => run(cmd)}
                >
                  {cmd.icon && <span className={styles.icon} aria-hidden="true">{cmd.icon}</span>}
                  <span className={styles.text}>
                    <span className={styles.label}>{cmd.label}</span>
                    {cmd.description && <span className={styles.description}>{cmd.description}</span>}
                  </span>
                  {cmd.shortcut && <kbd className={styles.shortcut}>{cmd.shortcut}</kbd>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </ModalSurface>
  );
}
