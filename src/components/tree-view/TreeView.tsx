import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronRightIcon } from '../../internal/icons';
import { getVisible } from '../../internal/roving';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './TreeView.module.css';

export interface TreeNode {
  /** Unique in the whole tree. */
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  children?: TreeNode[];
  /** Can be reached and opened, but not selected. */
  disabled?: boolean;
}

export type TreeViewProps = Omit<PropsOf<'ul'>, 'onSelect'> & {
  /** The top level; each node can have `children`. */
  nodes: TreeNode[];
  /** Ids of the open nodes (controlled). Use with `onExpandedChange`. */
  expanded?: string[];
  /** Ids open at the start, uncontrolled. */
  defaultExpanded?: string[];
  /** Fires with every open id when a node opens or closes. */
  onExpandedChange?: (ids: string[]) => void;
  /** Id of the selected node (controlled). Use with `onSelect`. */
  selected?: string | null;
  /** Id selected at the start, uncontrolled. */
  defaultSelected?: string | null;
  /** Fires when a node is chosen by click, Enter or Space. */
  onSelect?: (id: string, node: TreeNode) => void;
  /** Accessible name. */
  label?: string;
};

interface Visible {
  node: TreeNode;
  parent?: string;
}

/**
 * A hierarchical list (files, outlines). Up/Down move, Right expands or enters, Left collapses or
 * goes to the parent, Home/End jump, Enter/Space selects.
 *
 * Parts, for styling: `tree-view-item`, `tree-view-row`, `tree-view-label`, `tree-view-group`.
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
  onKeyDown,
  ...rest
}: TreeViewProps) {
  const [open, setOpen] = useControllableState({ value: expanded, defaultValue: defaultExpanded, onChange: onExpandedChange });
  const [sel, setSel] = useControllableState<string | null>({ value: selected, defaultValue: defaultSelected });
  const [focused, setFocused] = useState<string | null>(null);
  const id = useId();
  const toggle = (nid: string) => setOpen((now) => (now.includes(nid) ? now.filter((x) => x !== nid) : [...now, nid]));
  const choose = (n: TreeNode) => {
    if (n.disabled) return;
    setSel(n.id);
    onSelect?.(n.id, n);
  };

  const flatten = (list: TreeNode[], parent?: string): Visible[] =>
    list.flatMap((node) => [{ node, parent }, ...(open.includes(node.id) ? flatten(node.children ?? [], node.id) : [])]);
  const visible = flatten(nodes);
  // One Tab stop, always on a node that is showing: the selected one may be inside a closed branch.
  const tabStop = [focused, sel].find((nid) => visible.some((v) => v.node.id === nid)) ?? visible[0]?.node.id;

  const handleKey = (e: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const i = visible.findIndex((v) => v.node.id === (e.target as HTMLElement).dataset.id);
    if (i < 0) return;
    const items = getVisible(e.currentTarget, '[role="treeitem"]');
    const focus = (index: number) => items.find((el) => el.dataset.id === visible[index]?.node.id)?.focus();
    const { node, parent } = visible[i];
    const isOpen = !!node.children?.length && open.includes(node.id);
    switch (e.key) {
      case 'ArrowDown': focus(i + 1); break;
      case 'ArrowUp': focus(i - 1); break;
      case 'Home': focus(0); break;
      case 'End': focus(visible.length - 1); break;
      case 'ArrowRight':
        if (isOpen) focus(i + 1);
        else if (node.children?.length) toggle(node.id);
        break;
      case 'ArrowLeft':
        if (isOpen) toggle(node.id);
        else focus(visible.findIndex((v) => v.node.id === parent));
        break;
      case 'Enter':
      case ' ':
        choose(node);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const render = (list: TreeNode[], depth: number): ReactNode =>
    list.map((n) => {
      const hasKids = !!n.children?.length;
      const isOpen = open.includes(n.id);
      return (
        <li
          key={n.id}
          role="treeitem"
          data-slot="tree-view-item"
          data-id={n.id}
          tabIndex={n.id === tabStop ? 0 : -1}
          aria-expanded={hasKids ? isOpen : undefined}
          aria-selected={sel === n.id}
          aria-disabled={n.disabled || undefined}
          // Without this its name would include every node under it.
          aria-labelledby={`${id}-${n.id}`}
          className={styles.item}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocused(n.id);
          }}
        >
          <div
            data-slot="tree-view-row"
            className={cx(styles.row, sel === n.id && styles.selected, n.disabled && styles.disabled)}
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
            <span data-slot="tree-view-label" id={`${id}-${n.id}`} className={styles.label}>{n.label}</span>
          </div>
          {hasKids && isOpen && (
            <ul role="group" data-slot="tree-view-group" className={styles.group}>
              {render(n.children ?? [], depth + 1)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} data-slot="tree-view" {...rest} className={cx(styles.tree, className)} onKeyDown={handleKey}>
      {render(nodes, 0)}
    </ul>
  );
}
