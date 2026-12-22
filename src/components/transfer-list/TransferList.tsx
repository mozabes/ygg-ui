import { useId, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import { HiddenValue } from '../../internal/HiddenValue';
import { matchLabel, type ListOption } from '../../internal/OptionList';
import type { PropsOf } from '../../internal/props';
import { slot } from '../../internal/slot';
import { duplicates, warn } from '../../internal/warn';
import { useControllableState } from '../../hooks/useControllableState';
import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { SearchInput } from '../search-input/SearchInput';
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden';
import styles from './TransferList.module.css';

export type TransferOption = ListOption;

export type TransferListProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue' | 'children'> &
  FieldProps & {
    /** Everything there is to choose from. */
    options: TransferOption[];
    /** Values on the chosen side (controlled), in the order they were added. */
    value?: string[];
    /** Values on the chosen side at first, when uncontrolled. */
    defaultValue?: string[];
    /** Fires with every value on the chosen side. */
    onChange?: (value: string[]) => void;
    /** Heading of the side things start on. */
    fromLabel?: string;
    /** Heading of the chosen side. */
    toLabel?: string;
    /** A search box above each side. */
    searchable?: boolean;
    /** Height of each list, any CSS length. Longer ones scroll. */
    height?: string;
    /** Form field name; submits one value per chosen option. */
    name?: string;
    /** Id of the form, when the field sits outside it. */
    form?: string;
    disabled?: boolean;
  };

/**
 * Two lists with buttons that move what is ticked from one to the other. For choosing many from many
 * when seeing both sides matters: columns of a report, players for a squad. Otherwise use `MultiSelect`.
 *
 * Parts (`data-slot`): `transfer-list`, `transfer-list-label`, `transfer-list-side`,
 * `transfer-list-actions`, `transfer-list-help`, `transfer-list-error`.
 */
export function TransferList({
  options,
  value,
  defaultValue = [],
  onChange,
  fromLabel = 'Available',
  toLabel = 'Chosen',
  searchable = false,
  height = '16rem',
  name,
  form,
  disabled = false,
  label,
  helpText,
  error,
  required,
  id,
  className,
  style,
  'aria-describedby': describedBy,
  ...rest
}: TransferListProps) {
  const [chosen, setChosen] = useControllableState({ value, defaultValue, onChange });
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const [said, setSaid] = useState('');
  const ids = useFieldIds({ id, name, helpText, error, missing: !!required && !chosen.length, 'aria-describedby': describedBy });
  const twice = duplicates(options.map((o) => o.value));
  if (twice.length) warn('TransferList', `two options have the value ${JSON.stringify(twice[0])}. Make each \`value\` unique.`);

  const byValue = new Map(options.map((o) => [o.value, o]));
  const to = chosen.flatMap((v) => byValue.get(v) ?? []);
  const inTo = new Set(chosen);
  const from = options.filter((o) => !inTo.has(o.value));
  const picked = (side: TransferOption[]) => side.filter((o) => ticked.has(o.value));

  const move = (side: TransferOption[], add: boolean) => {
    const moved = picked(side).map((o) => o.value);
    const gone = new Set(moved);
    setChosen(add ? [...chosen, ...moved] : chosen.filter((v) => !gone.has(v)));
    setTicked(new Set([...ticked].filter((v) => !gone.has(v))));
    setSaid(`${moved.length} moved to ${add ? toLabel : fromLabel}`);
  };
  const tick = (values: string[], on: boolean) => {
    const next = new Set(ticked);
    for (const v of values) {
      if (on) next.add(v);
      else next.delete(v);
    }
    setTicked(next);
  };
  const side = (title: string, items: TransferOption[]) => (
    <Side title={title} items={items} ticked={ticked} onTick={tick} searchable={searchable} height={height} disabled={disabled} />
  );
  return (
    <FieldShell {...ids} slotName="transfer-list" label={label} labelAs="span" required={required} disabled={disabled} className={className} style={style}>
      <div className={styles.room}>
        <div role="group" aria-labelledby={label ? `${ids.controlId}-label` : undefined} {...rest} {...ids.controlAria} tabIndex={-1} aria-invalid={undefined} className={styles.sides}>
          {side(fromLabel, from)}
          <div data-slot={slot('transfer-list', 'actions')} className={styles.actions}>
            <Button size="small" disabled={disabled || !picked(from).length} onClick={() => move(from, true)}>Add</Button>
            <Button size="small" disabled={disabled || !picked(to).length} onClick={() => move(to, false)}>Remove</Button>
          </div>
          {side(toLabel, to)}
        </div>
      </div>
      <VisuallyHidden role="status">{said}</VisuallyHidden>
      <HiddenValue name={name} form={form} value={chosen} disabled={disabled} />
    </FieldShell>
  );
}

interface SideProps {
  title: string;
  items: TransferOption[];
  ticked: ReadonlySet<string>;
  onTick: (values: string[], on: boolean) => void;
  searchable: boolean;
  height: string;
  disabled: boolean;
}

function Side({ title, items, ticked, onTick, searchable, height, disabled }: SideProps): ReactNode {
  const [query, setQuery] = useState('');
  const titleId = useId();
  const shown = query ? items.filter((o) => matchLabel(o, query)) : items;
  const usable = shown.filter((o) => !o.disabled).map((o) => o.value);
  const on = usable.filter((v) => ticked.has(v)).length;
  return (
    <section data-slot={slot('transfer-list', 'side')} aria-labelledby={titleId} className={styles.side}>
      <div className={styles.head}>
        <Checkbox
          aria-label={`All in ${title}`}
          checked={usable.length > 0 && on === usable.length}
          indeterminate={on > 0 && on < usable.length}
          disabled={disabled || !usable.length}
          onChange={(e) => onTick(usable, e.currentTarget.checked)}
        />
        <span id={titleId} className={styles.title}>{title}</span>
        <span className={styles.count}>{on ? `${on} of ${items.length}` : items.length}</span>
      </div>
      {searchable && <SearchInput className={styles.search} size="small" aria-label={`Search ${title}`} placeholder="Search" value={query} disabled={disabled} onChange={(e) => setQuery(e.currentTarget.value)} />}
      <ul className={cx(styles.list, !shown.length && styles.none)} style={{ height }}>
        {shown.map((o) => (
          <li key={o.value}>
            <Checkbox label={o.label} helpText={o.description} checked={ticked.has(o.value)} disabled={disabled || o.disabled} onChange={(e) => onTick([o.value], e.currentTarget.checked)} />
          </li>
        ))}
        {!shown.length && <li className={styles.empty}>{query ? 'No matches' : 'Nothing here'}</li>}
      </ul>
    </section>
  );
}
