import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
