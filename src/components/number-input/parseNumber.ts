/**
 * The number someone typed, however they write it: `1,200`, `1.200,50`, `1 200`, `$12`, `1,5`.
 * A lone `.` is always the decimal point, because that is how the field shows a number being edited.
 * A lone `,` is one too, unless it stands where this locale groups thousands (`1,200` in English).
 * `undefined` when it isn't a number.
 */
export function parseNumber(text: string, { locale, percent = false }: { locale?: string; percent?: boolean } = {}): number | undefined {
  const isPercent = percent && text.includes('%');
  let t = text.replace(/[\s\p{Sc}'’%]/gu, '').replace(/[−–]/g, '-');
  if (!t) return undefined;
  const dots = t.split('.').length - 1;
  const commas = t.split(',').length - 1;
  const drop = (mark: string) => t.split(mark).join('');
  if (dots && commas) {
    // Whichever comes last is the decimal mark.
    t = t.lastIndexOf(',') > t.lastIndexOf('.') ? drop('.').replace(',', '.') : drop(',');
  } else if (commas) {
    const decimal = new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal')?.value;
    const grouped = commas > 1 || (decimal !== ',' && /^-?[1-9]\d{0,2},\d{3}$/.test(t));
    t = grouped ? drop(',') : t.replace(',', '.');
  } else if (dots > 1) t = drop('.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return undefined;
  const n = Number(t);
  // Through a fixed precision, so 7% is 0.07 and not 0.07000000000000001.
  return isPercent ? Number((n / 100).toPrecision(15)) : n;
}
