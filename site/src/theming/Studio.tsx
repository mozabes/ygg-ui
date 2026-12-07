import { Button, Card, Code, ColorPicker, Grid, Heading, Range, ScrollArea, Select, Stack, Text, ToggleGroup } from '@mozabes/ygg-ui';
import { useState } from 'react';
import { SampleWindow } from './SampleWindow';
import { cssFor, DEFAULTS, FONTS, PRESETS, type FontName, type Settings } from './settings';

const SWATCHES = ['#ff5d73', '#ffc53d', '#7be0a0', '#4cc9f0', '#b18cff', '#e0218a', '#121216', '#ffffff'];
const SHOWN = {
  dark: { primary: '#f4f4f6', background: '#121216', panel: '#1b1b21', text: '#e4e4ea', link: '#4cc9f0' },
  light: { primary: '#1b1b21', background: '#fafafc', panel: '#ffffff', text: '#1b1b21', link: '#006078' },
};
const COLORS = [
  ['primary', 'Primary'],
  ['background', 'Page'],
  ['panel', 'Panels'],
  ['text', 'Text'],
  ['link', 'Links and focus'],
] as const;

export function Studio() {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [preset, setPreset] = useState('Default');
  const set = (change: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...change }));
    setPreset('');
  };
  const load = (name: string) => {
    setPreset(name);
    setSettings(PRESETS[name]);
  };

  const slider = (label: string, key: 'type' | 'space' | 'height' | 'radius' | 'border', min: number, max: number, step: number, unit: string) => (
    <Range label={label} min={min} max={max} step={step} value={settings[key]} format={(v) => (unit === '×' ? `${v.toFixed(2)}×` : `${v}px`)} onChange={(e) => set({ [key]: Number(e.target.value) })} />
  );
  const font = (label: string, key: 'body' | 'heading') => (
    <Select label={label} value={settings[key]} onChange={(e) => set({ [key]: e.target.value as FontName })}>
      {Object.keys(FONTS).map((f) => <option key={f}>{f}</option>)}
    </Select>
  );

  return (
    <Stack gap="large">
      <Stack direction="row" gap="medium" wrap align="center">
        <Text weight="semibold">Start from</Text>
        <ScrollArea direction="horizontal" aria-label="Presets" className="presets">
          <ToggleGroup aria-label="Presets" value={preset} onChange={(v) => v && load(v)} options={Object.keys(PRESETS).map((p) => ({ value: p, label: p }))} />
        </ScrollArea>
        <Button variant="neutral" onClick={() => load('Default')}>Reset</Button>
      </Stack>

      <Grid aside="start" asideWidth="19rem" stickyAside gap="large">
        <Card className="controls">
          <Stack gap="large">
            <Stack gap="small">
              <Heading level={3} size="medium">Mode</Heading>
              <ToggleGroup aria-label="Mode" fill value={settings.mode} onChange={(v) => v && set({ mode: v as Settings['mode'] })} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
            </Stack>
            <Stack gap="medium">
              <Heading level={3} size="medium">Colors</Heading>
              {COLORS.map(([key, label]) => (
                <ColorPicker key={key} label={label} swatches={SWATCHES} value={settings[key] ?? SHOWN[settings.mode][key]} onChange={(v) => set({ [key]: v })} />
              ))}
            </Stack>
            <Stack gap="medium">
              <Heading level={3} size="medium">Type</Heading>
              {font('Body font', 'body')}
              {font('Heading font', 'heading')}
              {slider('Type size', 'type', 0.8, 1.3, 0.05, '×')}
              <Stack gap="2xSmall">
                <Text size="small" weight="semibold">Button weight</Text>
                <ToggleGroup aria-label="Button weight" fill size="small" value={settings.weight} onChange={(v) => v && set({ weight: v as Settings['weight'] })} options={['400', '500', '700', '800'].map((w) => ({ value: w, label: w }))} />
              </Stack>
            </Stack>
            <Stack gap="medium">
              <Heading level={3} size="medium">Shape and space</Heading>
              {slider('Spacing', 'space', 0.6, 1.6, 0.05, '×')}
              {slider('Control height', 'height', 0.8, 1.3, 0.05, '×')}
              {slider('Corner radius', 'radius', 0, 28, 1, 'px')}
              {slider('Border width', 'border', 0, 4, 1, 'px')}
              <Stack gap="2xSmall">
                <Text size="small" weight="semibold">Shadow</Text>
                <ToggleGroup aria-label="Shadow" fill size="small" value={settings.shadow} onChange={(v) => v && set({ shadow: v as Settings['shadow'] })} options={[{ value: 'none', label: 'None' }, { value: 'soft', label: 'Soft' }, { value: 'hard', label: 'Hard' }]} />
              </Stack>
            </Stack>
          </Stack>
        </Card>
        <SampleWindow settings={settings} />
      </Grid>

      <Stack gap="small">
        <Heading level={2} size="xLarge">Your stylesheet</Heading>
        <Text tone="muted">
          Load it after the library’s styles. This is everything the window above is using.
          {settings.mode === 'light' && <> It applies when <Code>{'<html>'}</Code> has the class <Code>ygg-theme-light</Code>.</>}
        </Text>
        <Code block copyable language="css" maxHeight="32rem">{cssFor(settings)}</Code>
      </Stack>
    </Stack>
  );
}
