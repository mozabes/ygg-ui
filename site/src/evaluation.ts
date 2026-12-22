// The before-and-after agent test, as reported in the README. Change both together.
// The tasks and the script that checks the results are in docs/agent-test.
export const RESULTS = [
  { label: 'Lines of code', before: '230', after: '178' },
  { label: 'Tokens', before: '80k', after: '75k' },
  { label: 'Tool calls', before: '7.1', after: '7.1' },
  { label: 'Time (median)', before: '46 s', after: '41 s' },
  { label: 'Times it read types or built code', before: '4.7', after: '2.4' },
  { label: 'Screens that did everything asked', before: '9 of 9', after: '9 of 9' },
  { label: 'Screens with an accessibility violation', before: '6 of 9', after: '0 of 9' },
];

export const CAVEATS = [
  'It isn’t clearly faster. The time difference is within the spread between runs.',
  'About 36k of the tokens are the agent’s own setup, the same on both sides.',
  '“Before” is version 1.2.0, so newer components count as well as the tooling.',
  'The accessibility gain comes from fixes in the components, not from the agents.',
  'Three runs per screen, all with one model.',
  'An earlier test showed half the tool calls, on screens the recipes were written for. That didn’t repeat here.',
];

export const GAPS = [
  'No drag-and-drop lists, rich text editor or scheduler. The search command says so when asked for one.',
  'In this test, agents still opened the built files, mostly to see how a layout behaves on a narrow screen. A layout command now answers that. The test hasn’t been run again since.',
];
