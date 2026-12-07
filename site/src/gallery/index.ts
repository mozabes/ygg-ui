import type { Hue } from '../content';
import { ACTIONS, FORMS } from './actionsForms';
import { DATA } from './dataMedia';
import { LAYOUT, PAGE, TYPE, UTILITY } from './foundations';
import { NAVIGATION } from './navigation';
import { OVERLAYS } from './overlays';
import type { Demo } from './shared';

export const SECTIONS: { id: string; title: string; hue?: Hue; demos: Demo[] }[] = [
  { id: 'actions', title: 'Actions', hue: 'coral', demos: ACTIONS },
  { id: 'forms', title: 'Forms', hue: 'amber', demos: FORMS },
  { id: 'data', title: 'Data and media', hue: 'mint', demos: DATA },
  { id: 'overlays', title: 'Overlays and feedback', hue: 'sky', demos: OVERLAYS },
  { id: 'navigation', title: 'Navigation', hue: 'violet', demos: NAVIGATION },
  { id: 'layout', title: 'Layout', demos: LAYOUT },
  { id: 'type', title: 'Type and text', demos: TYPE },
  { id: 'page', title: 'Page sections', demos: PAGE },
  { id: 'utility', title: 'Utility', demos: UTILITY },
];
