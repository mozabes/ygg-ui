import { createContext } from 'react';

/** True inside AppShell's phone drawer, where a Sidebar is always open: folding it to icons is for a column. */
export const SidebarDrawerContext = createContext(false);
