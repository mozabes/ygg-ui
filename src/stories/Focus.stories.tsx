import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import {
  Accordion, Button, Calendar, Card, Checkbox, ColorPicker, DatePicker, Input, Link, Menubar, NavRail, Pagination, PinInput, RadioGroup, Range,
  RangeSlider, Rating, Row, Select, Splitter, Stack, Switch, Tabs, Tag, Textarea, Toggle, TreeView,
} from '../ygg';

/** Keyboard focus shades or grows the control itself. Nothing is ever drawn around it. */
const meta: Meta = { title: 'Foundations/Focus' };
export default meta;

const nav = [{ key: 'home', label: 'Home', icon: '⌂', onClick: () => {} }];

export const TestNoRings: StoryObj = {
  name: 'Test: No rings, still visible',
  // No transitions, so a style read after Tab is the final one.
  decorators: [(S) => <><style>{'* { transition: none !important; }'}</style><S /></>],
  render: () => (
    <Stack gap="large">
      <Stack direction="row" gap="medium" wrap>
        <Button variant="primary">Primary</Button> <Button>Default</Button> <Button variant="danger">Danger</Button> <Button variant="text">Text</Button>
        <Toggle defaultPressed>Pressed</Toggle> <Toggle>Toggle</Toggle> <Link href="#x">Link</Link> <Tag removable>Tag</Tag>
      </Stack>
      <Input label="Name" /> <Textarea label="Notes" /> <Select label="Season"><option>Spring</option></Select> <DatePicker label="Day" /> <PinInput length={2} aria-label="Code" />
      <Checkbox label="Off" /> <Checkbox label="On" defaultChecked /> <Switch label="Switch" /> <RadioGroup label="Format" defaultValue="a" options={[{ value: 'a', label: 'A' }]} />
      <Range label="Volume" /> <RangeSlider label="Age" /> <Rating defaultValue={2} /> <ColorPicker label="Colour" swatches={['#ff5d73', '#7be0a0']} defaultValue="#ff5d73" />
      <Tabs tabs={[{ value: 'a', label: 'A' }]} /> <Accordion items={[{ value: 'a', label: 'A', content: 'a' }]} /> <Pagination total={30} />
      <Menubar menus={[{ label: 'File', items: [{ label: 'New' }] }]} /> <TreeView label="Files" nodes={[{ id: '1', label: 'src' }]} /> <NavRail items={nav} style={{ height: 'auto', position: 'static' }} />
      <Card interactive onClick={() => {}}>Card</Card> <Row onClick={() => {}}>Row</Row> <Calendar defaultValue="2026-03-10" />
      <div style={{ height: '4rem' }}><Splitter><div>1</div><div>2</div></Splitter></div>
      <button type="button">An app’s own button</button>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const PROPS = ['backgroundColor', 'backgroundImage', 'borderTopColor', 'boxShadow', 'scale', 'opacity'] as const;
    // The control, what is inside it, and the few boxes around it: a field shows focus on its box.
    const around = (el: Element) => [el, ...el.querySelectorAll('*'), el.parentElement!, el.parentElement!.parentElement!];
    const look = (el: Element) => {
      const of = (x: Element, pseudo?: string) => PROPS.map((p) => getComputedStyle(x, pseudo)[p]).join();
      const range = (el as HTMLInputElement).type === 'range';
      return around(el).map((x) => of(x)).join() + (range ? getComputedStyle(el.parentElement!.querySelector('output') ?? el).opacity : '');
    };
    const stops = [...canvasElement.querySelectorAll<HTMLElement>('a, button, input, select, textarea, [tabindex="0"]')].filter((el) => el.tabIndex === 0 && !(el as HTMLButtonElement).disabled);
    const before = new Map(stops.map((el) => [el, look(el)]));
    const name = (el: Element) => `${el.tagName.toLowerCase()}${el.getAttribute('type') ? `[${el.getAttribute('type')}]` : ''} "${el.getAttribute('aria-label') ?? el.textContent}"`;
    const rings: string[] = [];
    const unseen: string[] = [];
    let reached = 0;
    for (let i = 0; i < stops.length + 5; i++) {
      await userEvent.tab();
      const el = document.activeElement as HTMLElement;
      if (!before.has(el)) continue;
      reached++;
      for (const x of around(el)) {
        const css = getComputedStyle(x);
        const outlined = css.outlineStyle !== 'none' && css.outlineColor !== 'rgba(0, 0, 0, 0)' && css.outlineWidth !== '0px';
        // A spread with no blur and no `inset`, on an element that is not marked as chosen or a divider.
        const glow = /(^|, )(?!.*inset)[^,]*\([^)]*\) 0px 0px 0px [1-9]/.test(css.boxShadow) && !el.matches('[aria-pressed="true"], [role="separator"]');
        if (outlined || glow) rings.push(name(el));
      }
      // A slider's thumb grows, which computed style can't show.
      if ((el as HTMLInputElement).type !== 'range' && look(el) === before.get(el)) unseen.push(name(el));
    }
    expect(reached).toBeGreaterThan(30);
    expect([...new Set(rings)]).toEqual([]);
    expect([...new Set(unseen)]).toEqual([]);
  },
};
