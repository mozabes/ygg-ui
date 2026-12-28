import {
  Button, Calendar, Checkbox, CheckboxGroup, ColorPicker, Combobox, CopyButton, DatePicker, DateTimePicker, Fieldset, FileButton, FileUpload, FilterBar, Form,
  FormField, FormRow, Input, Label, MentionInput, MonthPicker, MultiSelect, NumberInput, PasswordInput, PinInput, Radio, RadioGroup, Range, RangeSlider, Rating,
  SearchInput, Select, Stack, Switch, TagsInput, Textarea, TimePicker, Toggle, ToggleGroup, Toolbar, ToolbarSeparator, TransferList, XYPad,
} from '@mozabes/ygg-ui';
import { options, type Demo } from './shared';

export const ACTIONS: Demo[] = [
  {
    id: 'button', name: 'Button', wide: true, render: () => (
      <Stack direction="row" gap="small" wrap>
        <Button variant="primary">Primary</Button><Button>Default</Button><Button variant="success">Success</Button>
        <Button variant="warning">Warning</Button><Button variant="danger">Danger</Button><Button variant="neutral">Neutral</Button>
        <Button variant="text">Text</Button><Button dashed>Dashed</Button><Button loading>Loading</Button>
      </Stack>
    ),
  },
  { id: 'copy-button', name: 'CopyButton', render: () => <CopyButton value="npm install @mozabes/ygg-ui" label="Copy install command" variant="default" /> },
  { id: 'toggle', name: 'Toggle', render: () => <Stack direction="row" gap="small"><Toggle defaultPressed>Bold</Toggle><Toggle>Italic</Toggle></Stack> },
  { id: 'toggle-group', name: 'ToggleGroup', render: () => <ToggleGroup aria-label="RSVP" defaultValue="going" options={[{ value: 'going', label: 'Going', tone: 'success' }, { value: 'maybe', label: 'Maybe', tone: 'warning' }, { value: 'out', label: 'Out', tone: 'danger' }]} /> },
  { id: 'toolbar', name: 'Toolbar', render: () => <Toolbar aria-label="Formatting"><Button size="small">Cut</Button><Button size="small">Copy</Button><ToolbarSeparator /><Button size="small">Paste</Button></Toolbar> },
];

export const FORMS: Demo[] = [
  { id: 'input', name: 'Input', render: () => <Input label="Email" type="email" placeholder="you@example.com" /> },
  { id: 'textarea', name: 'Textarea', render: () => <Textarea label="Notes" placeholder="Bring water" showCount maxLength={120} /> },
  { id: 'password-input', name: 'PasswordInput', render: () => <PasswordInput label="Password" autoComplete="off" /> },
  { id: 'filter-bar', name: 'FilterBar', wide: true, render: () => <FilterBar search={<SearchInput aria-label="Search books" placeholder="Search titles" />}><Select aria-label="Genre"><option>All genres</option><option>Fiction</option></Select></FilterBar> },
  { id: 'search-input', name: 'SearchInput', render: () => <SearchInput label="Search" /> },
  { id: 'number-input', name: 'NumberInput', render: () => <NumberInput label="Players" defaultValue={7} min={1} max={11} /> },
  { id: 'pin-input', name: 'PinInput', render: () => <PinInput length={4} aria-label="Code" /> },
  { id: 'tags-input', name: 'TagsInput', render: () => <TagsInput label="Positions" defaultValue={['Keeper', 'Wing']} /> },
  { id: 'mention-input', name: 'MentionInput', render: () => <MentionInput label="Comment" placeholder="Type @ to mention someone" options={options('Ana Kim', 'Jo Reyes', 'Mo Sato')} /> },
  { id: 'transfer-list', name: 'TransferList', wide: true, render: () => <TransferList label="Squad" fromLabel="Players" toLabel="Starting" searchable height="12rem" defaultValue={['mo sato']} options={options('Ana Kim', 'Jo Reyes', 'Mo Sato', 'Lee Park', 'Ida Berg')} /> },
  { id: 'select', name: 'Select', render: () => <Select label="Season"><option>Spring</option><option>Fall</option></Select> },
  { id: 'combobox', name: 'Combobox', render: () => <Combobox label="City" options={options('Lisbon', 'Oslo', 'Kyoto', 'Quito')} /> },
  { id: 'multi-select', name: 'MultiSelect', render: () => <MultiSelect label="Positions" defaultValue={['wing']} options={options('Keeper', 'Wing', 'Striker', 'Defender')} /> },
  { id: 'checkbox', name: 'Checkbox', render: () => <Checkbox label="Send a reminder" defaultChecked /> },
  { id: 'checkbox-group', name: 'CheckboxGroup', render: () => <CheckboxGroup label="Days" defaultValue={['sat']} options={options('Sat', 'Sun')} /> },
  { id: 'radio', name: 'Radio', render: () => <Stack gap="small"><Radio name="side" label="Home" defaultChecked /><Radio name="side" label="Away" /></Stack> },
  { id: 'radio-group', name: 'RadioGroup', render: () => <RadioGroup label="Format" defaultValue="5v5" options={options('5v5', '7v7', '9v9')} orientation="horizontal" /> },
  { id: 'switch', name: 'Switch', render: () => <Switch label="Public page" defaultChecked /> },
  { id: 'range', name: 'Range', render: () => <Range label="Volume" defaultValue={60} /> },
  { id: 'xy-pad', name: 'XYPad', render: () => <XYPad label="Place" defaultValue={[0.4, 0.3]} /> },
  { id: 'range-slider', name: 'RangeSlider', render: () => <RangeSlider label="Age" defaultValue={[20, 70]} /> },
  { id: 'rating', name: 'Rating', render: () => <Rating defaultValue={4} /> },
  { id: 'color-picker', name: 'ColorPicker', render: () => <ColorPicker label="Kit color" defaultValue="#ff5d73" swatches={['#ff5d73', '#ffc53d', '#7be0a0', '#4cc9f0', '#b18cff']} /> },
  { id: 'date-picker', name: 'DatePicker', render: () => <DatePicker label="Match day" editable clearable /> },
  { id: 'date-time-picker', name: 'DateTimePicker', render: () => <DateTimePicker label="Kick-off" defaultValue="2026-05-09T10:30" clearable /> },
  { id: 'month-picker', name: 'MonthPicker', render: () => <MonthPicker label="Report month" defaultValue="2026-05" /> },
  { id: 'time-picker', name: 'TimePicker', render: () => <TimePicker label="Kick-off" defaultValue="10:30" /> },
  { id: 'file-button', name: 'FileButton', render: () => <FileButton accept="image/*" onFiles={() => {}}>Add photo</FileButton> },
  { id: 'file-upload', name: 'FileUpload', render: () => <FileUpload label="Team photo" accept="image/*" /> },
  { id: 'form', name: 'Form', render: () => <Form onSubmit={(e) => e.preventDefault()}><Input label="Name" name="name" required /><Button type="submit" variant="primary">Save</Button></Form> },
  { id: 'form', name: 'FormField', render: () => <FormField label="Nickname" error="Already taken"><Input defaultValue="Ace" /></FormField> },
  { id: 'form-row', name: 'FormRow', render: () => <FormRow><Input label="First name" /><Input label="Last name" /></FormRow> },
  { id: 'fieldset', name: 'Fieldset', render: () => <Fieldset legend="Contact"><Input label="Phone" /></Fieldset> },
  { id: 'label', name: 'Label', render: () => <Label required>Required field</Label> },
  { id: 'calendar', name: 'Calendar', render: () => <Calendar /> },
];
