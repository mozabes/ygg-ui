import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronRightIcon } from '../../internal/icons';
import { getItems } from '../../internal/roving';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './TreeView.module.css';

export interface TreeNode {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
}

export type TreeViewProps = Omit<PropsOf<'ul'>, 'onSelect'> & {
  nodes: TreeNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  /** Accessible name. */
  label?: string;
};

/**
 * A hierarchical list (files, outlines). Up/Down move, Right expands or enters, Left collapses or
 * goes to the parent, Home/End jump, Enter/Space selects.
 */
export function TreeView({
  nodes,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  selected,
  defaultSelected = null,
  onSelect,
  label,
  className,
  ...rest
}: TreeViewProps) {
  const [open, setOpen] = useControllableState({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange });
  const [sel, setSel] = useControllableState<string | null>({ value: selected, defaultValue: defaultSelected });
  const id = useId();
  const toggle = (nid: string) => setOpen(open.includes(nid) ? open.filter((x) => x !== nid) : [...open, nid]);
  const choose = (n: TreeNode) => {
    if (n.disabled) return;
    setSel(n.id);
    onSelect?.(n.id, n);
  };

  const find = (list: TreeNode[], nid: string): TreeNode | undefined => {
    for (const n of list) {
      if (n.id === nid) return n;
      const hit = n.children && find(n.children, nid);
      if (hit) return hit;
    }
    return undefined;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const items = getItems(e.currentTarget, '[role="treeitem"] > .' + styles.row).filter((el) => el.offsetParent !== null);
    const active = document.activeElement as HTMLElement | null;
    const i = active ? items.indexOf(active) : -1;
    const nid = active?.dataset.id;
    const node = nid ? find(nodes, nid) : undefined;
    const focus = (el?: HTMLElement) => {
      if (!el) return;
      for (const it of items) it.tabIndex = it === el ? 0 : -1;
      el.focus();
    };
    switch (e.key) {
      case 'ArrowDown': focus(items[i + 1]); break;
      case 'ArrowUp': focus(items[i - 1]); break;
      case 'Home': focus(items[0]); break;
      case 'End': focus(items[items.length - 1]); break;
      case 'ArrowRight':
        if (node?.children?.length) {
          if (!open.includes(node.id)) toggle(node.id);
          else focus(items[i + 1]);
        }
        break;
      case 'ArrowLeft':
        if (node && open.includes(node.id) && node.children?.length) toggle(node.id);
        else focus(active?.parentElement?.parentElement?.closest<HTMLElement>('[role="treeitem"]')?.querySelector<HTMLElement>('.' + styles.row) ?? undefined);
        break;
      case 'Enter':
      case ' ':
        if (node) choose(node);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const render = (list: TreeNode[], depth: number): ReactNode =>
    list.map((n, i) => {
      const hasKids = !!n.children?.length;
      const isOpen = open.includes(n.id);
      return (
        <li
          key={n.id}
          role="treeitem"
          aria-expanded={hasKids ? isOpen : undefined}
          aria-selected={sel === n.id}
          aria-disabled={n.disabled || undefined}
          className={styles.item}
        >
          <div
            className={cx(styles.row, sel === n.id && styles.selected, n.disabled && styles.disabled)}
            data-id={n.id}
            tabIndex={(sel ? sel === n.id : depth === 0 && i === 0) ? 0 : -1}
            style={{ paddingInlineStart: `calc(${depth} * 1.125rem + 0.375rem)` }}
            onClick={() => {
              if (hasKids) toggle(n.id);
              choose(n);
            }}
          >
            <span className={cx(styles.caret, isOpen && styles.caretOpen, !hasKids && styles.leaf)} aria-hidden="true">
              <ChevronRightIcon />
            </span>
            {n.icon && <span className={styles.icon} aria-hidden="true">{n.icon}</span>}
            <span className={styles.label}>{n.label}</span>
          </div>
          {hasKids && isOpen && (
            <ul role="group" className={styles.group} id={`${id}-${n.id}`}>
              {render(n.children ?? [], depth + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} {...rest} className={cx(styles.tree, className)} onKeyDown={onKeyDown}>
      {render(nodes, 0)}
    </ul>
  );
}
