import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FormRow } from './FormRow';
import { Fieldset } from '../fieldset/Fieldset';
import { Input } from '../input/Input';
import { NumberInput } from '../number-input/NumberInput';

const meta: Meta<typeof FormRow> = { title: 'Components/FormRow', component: FormRow };
export default meta;
type Story = StoryObj<typeof FormRow>;

export const Default: Story = { render: () => <FormRow><Input label="First name" /><Input label="Last name" error="Required" /></FormRow> };

export const TestFits: Story = {
  name: 'Test: Equal widths, and never wider than the page',
  render: () => (
    <>
      {[40, 20, 10].map((w) => (
        <div key={w} data-testid={`w${w}`} style={{ width: `${w}rem`, marginBottom: '2rem' }}>
          <Fieldset legend="Format"><FormRow><NumberInput label="Roster" defaultValue={12} /><NumberInput label="On field" defaultValue={7} /></FormRow></Fieldset>
        </div>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    for (const w of [40, 20, 10]) {
      const box = canvas.getByTestId(`w${w}`);
      const [a, b] = [...box.querySelectorAll('[data-slot="number-input"]')].map((x) => x.getBoundingClientRect());
      await expect(Math.abs(a.width - b.width)).toBeLessThan(1);
      await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
      // Side by side until there's no room for both.
      await expect(w === 10 ? b.top >= a.bottom : b.top === a.top).toBe(true);
    }
  },
};
