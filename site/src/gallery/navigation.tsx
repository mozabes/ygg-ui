import {
Link,
  Accordion, BackToTop, Breadcrumb, BreadcrumbItem, CalendarIcon, Details, Dock, HomeIcon, Menubar, Navbar,
  NavigationMenu, NavRail, Pagination, PrevNext, Sidebar, SidebarItem, Stepper, TabBar, TableOfContents, Tabs, Text,
  UsersIcon, VerticalTabs,
} from '@mozabes/ygg-ui';
import type { Demo } from './shared';

// Demo links point at a fragment, so following one doesn't leave the page.
const ITEMS = [
  { label: 'Home', icon: <HomeIcon />, href: '#home', active: true },
  { label: 'Games', icon: <CalendarIcon />, href: '#games' },
  { label: 'Team', icon: <UsersIcon />, href: '#team' },
];

export const NAVIGATION: Demo[] = [
  { id: 'navbar', name: 'Navbar', wide: true, render: () => <Navbar navLabel="Falcons" brand="Falcons" linksAlign="end" plainLinks><Link href="#games" variant="muted">Games</Link><Link href="#team" variant="muted">Team</Link></Navbar> },
  { id: 'tabs', name: 'Tabs', render: () => <Tabs label="Team" tabs={[{ value: 'a', label: 'Schedule', content: <Text>Saturday, 10:00</Text> }, { value: 'b', label: 'Roster', content: <Text>11 players</Text> }]} /> },
  { id: 'vertical-tabs', name: 'VerticalTabs', render: () => <VerticalTabs items={[{ value: 'a', label: 'Profile', panel: <Text>Name and photo</Text> }, { value: 'b', label: 'Alerts', panel: <Text>Email and push</Text> }]} /> },
  { id: 'tab-bar', name: 'TabBar', render: () => <TabBar aria-label="Tab bar" items={ITEMS} position="static" /> },
  { id: 'nav-rail', name: 'NavRail', render: () => <NavRail aria-label="Rail" items={ITEMS} style={{ height: '14rem' }} /> },
  { id: 'sidebar', name: 'Sidebar', render: () => <Sidebar header="Falcons" style={{ height: '14rem' }}><SidebarItem label="Home" prefix={<HomeIcon />} active /><SidebarItem label="Team" prefix={<UsersIcon />} /></Sidebar> },
  { id: 'dock', name: 'Dock', render: () => <Dock items={ITEMS.map((i) => ({ key: i.label, icon: i.icon, label: i.label, active: i.active }))} /> },
  { id: 'menubar', name: 'Menubar', render: () => <Menubar menus={[{ label: 'File', items: [{ label: 'New' }, { label: 'Open' }] }, { label: 'Edit', items: [{ label: 'Undo' }, { label: 'Redo' }] }]} /> },
  { id: 'navigation-menu', name: 'NavigationMenu', render: () => <NavigationMenu items={[{ label: 'Teams', items: [{ label: 'Falcons', href: '#falcons', description: 'Under 7s' }, { label: 'Otters', href: '#otters', description: 'Under 9s' }] }, { label: 'Fields', href: '#fields' }]} /> },
  { id: 'breadcrumb', name: 'Breadcrumb', render: () => <Breadcrumb><BreadcrumbItem href="#teams">Teams</BreadcrumbItem><BreadcrumbItem>Falcons</BreadcrumbItem></Breadcrumb> },
  { id: 'pagination', name: 'Pagination', render: () => <Pagination total={80} pageSize={10} defaultPage={3} /> },
  { id: 'stepper', name: 'Stepper', render: () => <Stepper steps={[{ label: 'Details' }, { label: 'Invite' }, { label: 'Done' }]} defaultCurrent={1} /> },
  { id: 'accordion', name: 'Accordion', render: () => <Accordion items={[{ value: 'a', label: 'When is practice?', content: <Text>Tuesdays at five.</Text> }, { value: 'b', label: 'What to bring?', content: <Text>Boots and water.</Text> }]} /> },
  { id: 'details', name: 'Details', render: () => <Details summary="Match report"><Text>A late winner.</Text></Details> },
  { id: 'table-of-contents', name: 'TableOfContents', render: () => <TableOfContents items={[{ id: 'actions', label: 'Actions' }, { id: 'forms', label: 'Forms' }, { id: 'data', label: 'Data and media' }]} /> },
  { id: 'prev-next', name: 'PrevNext', render: () => <PrevNext previous={{ href: '#prev', title: 'Setup' }} next={{ href: '#next', title: 'Theming' }} /> },
  { id: 'back-to-top', name: 'BackToTop', render: () => <><Text tone="muted">Scroll down: the button appears in the corner.</Text><BackToTop /></> },
];
