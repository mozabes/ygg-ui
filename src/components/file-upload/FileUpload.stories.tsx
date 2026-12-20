import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { FileUpload } from './FileUpload';

const meta: Meta<typeof FileUpload> = {
  title: 'Components/FileUpload',
  component: FileUpload,
  argTypes: { multiple: { control: 'boolean' }, disabled: { control: 'boolean' } },
};
export default meta;
type Story = StoryObj<typeof FileUpload>;

function Demo(props: Partial<React.ComponentProps<typeof FileUpload>>) {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <div style={{ maxWidth: 420 }}>
      <FileUpload label="Attachments" files={files} onChange={setFiles} {...props} />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };
export const Multiple: Story = { render: () => <Demo multiple helpText="PNG or JPG, up to 5 MB each." /> };
export const Disabled: Story = { render: () => <Demo disabled /> };

const picked = fn();

export const TestRefusals: StoryObj = {
  name: 'Test: Says which files it refused, and submits the rest',
  render: () => (
    <form>
      <FileUpload name="files" multiple accept=".txt,image/*" maxSize={1024} onChange={picked} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    picked.mockClear();
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    const files = () => (new FormData(canvasElement.querySelector('form')!).getAll('files') as File[]).map((f) => f.name);
    const chosen = new DataTransfer();
    chosen.items.add(new File(['ok'], 'notes.txt', { type: 'text/plain' }));
    chosen.items.add(new File([new Uint8Array(4000)], 'big.png', { type: 'image/png' }));
    input.files = chosen.files;
    await fireEvent.change(input);
    await expect(canvas.getByRole('alert')).toHaveTextContent('big.png is larger than 1.0 KB.');
    await expect(picked).toHaveBeenCalledTimes(1);
    // A drop isn't filtered by the browser.
    const data = new DataTransfer();
    data.items.add(new File(['x'], 'run.exe', { type: 'application/x-msdownload' }));
    data.items.add(new File(['x'], 'cat.png', { type: 'image/png' }));
    canvasElement.querySelector('[data-slot="file-upload-dropzone"]')!.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: data }));
    await waitFor(() => expect(canvas.getByRole('alert')).toHaveTextContent('run.exe is not an accepted type.'));
    await expect(picked).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(files()).toEqual(['notes.txt', 'cat.png']));
    await userEvent.click(canvas.getByRole('button', { name: 'Remove notes.txt' }));
    await waitFor(() => expect(files()).toEqual(['cat.png']));
  },
};

export const TestDisabledList: Story = {
  name: 'Test: Disabled keeps its files',
  args: { disabled: true, defaultFiles: [new File(['x'], 'notes.txt')], onChange: fn() },
  // Disabled text is dimmed on purpose; WCAG exempts it.
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole('button', { name: 'Remove notes.txt' });
    expect(remove).toBeDisabled();
    fireEvent.click(remove);
    expect(args.onChange).not.toHaveBeenCalled();
  },
};
