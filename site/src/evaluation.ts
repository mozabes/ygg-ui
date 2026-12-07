// The before-and-after agent test, as reported in the README. Change both together.
export const RESULTS = [
  { label: 'Tool calls', before: '49', after: '23' },
  { label: 'Tokens', before: '286k', after: '178k' },
  { label: 'Agent time, summed', before: '382 s', after: '192 s' },
  { label: 'Agents that read types or built code', before: '3 of 3', after: '0 of 3' },
];

export const CAVEATS = [
  'One run per screen.',
  'The recipes were written knowing the three tasks, which flatters “after”.',
  'The command, doc corrections and bug fixes arrived together, so it can’t say which helped.',
  'The new check made no difference: the code was clean under it both times.',
  'Every screen type-checked, but none was rendered and looked at.',
];

export const GAPS = [
  'DatePicker can’t jump between years, which hurts for birth dates.',
  'FileUpload drops files over its size limit without saying so, and only the picker checks file types.',
  'NumberInput can’t be empty.',
  'There’s no ready-made uneven two-column layout.',
  'Every component has a description, but many individual props don’t.',
];
