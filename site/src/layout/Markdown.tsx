// Just the Markdown LAYOUT.md uses: paragraphs, lists, tables, `code` and **bold**.
import type { ReactNode } from 'react';
import { Code, List, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';

const inline = (text: string): ReactNode =>
  text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith('`') ? <Code key={i}>{part.slice(1, -1)}</Code> : part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part,
  );
const cells = (line: string) => line.slice(1, -1).split('|').map((c) => c.trim());

function block(text: string, title: string) {
  if (text.startsWith('|')) {
    const [head, , ...rows] = text.split('\n').map(cells);
    return (
      <SimpleTable aria-label={title}>
        <thead><tr>{head.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i}>{inline(c)}</td>)}</tr>)}</tbody>
      </SimpleTable>
    );
  }
  const marker = /^(- |\d+\. )/;
  if (marker.test(text)) return <List ordered={/^\d/.test(text)} items={text.split(/\n(?=- |\d+\. )/).map((item) => inline(item.replace(marker, '').replace(/\n\s*/g, ' ')))} />;
  return <Text>{inline(text.replace(/\n/g, ' '))}</Text>;
}

export function Markdown({ children, title }: { children: string; title: string }) {
  return <Stack gap="large">{children.trim().split(/\n\n+/).map((b) => <div key={b}>{block(b, title)}</div>)}</Stack>;
}
