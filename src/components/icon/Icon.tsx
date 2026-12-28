import type { ReactNode, SVGProps } from 'react';

// Many glyphs below are derived from Feather Icons (MIT, Copyright (c) 2013-2023 Cole Bemis).
// See THIRD_PARTY_NOTICES.md.

export type IconProps = SVGProps<SVGSVGElement> & {
  /** Any CSS length. Default `1em`, so an icon follows the surrounding font size. */
  size?: number | string;
  /** Accessible name. Without one the icon is decorative (`aria-hidden`). */
  label?: string;
};

/**
 * A 24×24 stroke icon in `currentColor`. Use it directly for a custom glyph (pass paths as
 * children), or use one of the named icons below.
 */
export function Icon({ size = '1em', label, children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...rest}
    >
      {label && <title>{label}</title>}
      {children}
    </svg>
  );
}

const make = (name: string, paths: ReactNode, extra?: Partial<IconProps>) => {
  const C = (p: IconProps) => (
    <Icon {...extra} {...p}>
      {paths}
    </Icon>
  );
  C.displayName = name;
  return C;
};

// ── Navigation & direction
export const HomeIcon = make('HomeIcon', <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>);
export const MenuIcon = make('MenuIcon', <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></>);
export const ChevronUpIcon = make('ChevronUpIcon', <polyline points="18 15 12 9 6 15" />);
export const ChevronDownIcon = make('ChevronDownIcon', <polyline points="6 9 12 15 18 9" />);
export const ChevronLeftIcon = make('ChevronLeftIcon', <polyline points="15 18 9 12 15 6" />);
export const ChevronRightIcon = make('ChevronRightIcon', <polyline points="9 18 15 12 9 6" />);
export const ArrowUpIcon = make('ArrowUpIcon', <><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></>);
export const ArrowDownIcon = make('ArrowDownIcon', <><line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" /></>);
export const ArrowLeftIcon = make('ArrowLeftIcon', <><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>);
export const ArrowRightIcon = make('ArrowRightIcon', <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>);
export const ExternalLinkIcon = make('ExternalLinkIcon', <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>);
export const LogOutIcon = make('LogOutIcon', <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>);

// ── Actions
export const PlusIcon = make('PlusIcon', <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>);
export const MinusIcon = make('MinusIcon', <line x1="5" y1="12" x2="19" y2="12" />);
export const CloseIcon = make('CloseIcon', <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>);
export const CheckIcon = make('CheckIcon', <polyline points="20 6 9 17 4 12" />);
export const SearchIcon = make('SearchIcon', <><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>);
export const EditIcon = make('EditIcon', <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>);
export const TrashIcon = make('TrashIcon', <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></>);
export const CopyIcon = make('CopyIcon', <><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>);
export const ShareIcon = make('ShareIcon', <><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></>);
export const DownloadIcon = make('DownloadIcon', <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>);
export const UploadIcon = make('UploadIcon', <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></>);
export const RefreshIcon = make('RefreshIcon', <><polyline points="23 4 23 10 17 10" /><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10" /></>);
export const FilterIcon = make('FilterIcon', <polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3" />);
export const LinkIcon = make('LinkIcon', <><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>);
export const MoreHorizontalIcon = make('MoreHorizontalIcon', <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>);
export const MoreVerticalIcon = make('MoreVerticalIcon', <><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></>);
export const GripIcon = make(
  'GripIcon',
  [5, 12, 19].flatMap((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />)),
  { fill: 'currentColor', stroke: 'none' },
);

// ── Objects
export const CalendarIcon = make('CalendarIcon', <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>);
export const ClockIcon = make('ClockIcon', <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>);
export const MapPinIcon = make('MapPinIcon', <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></>);
export const UserIcon = make('UserIcon', <><circle cx="12" cy="8" r="4" /><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" /></>);
export const UsersIcon = make('UsersIcon', <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.4 3.1-5.5 6.5-5.5s5.9 2.1 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18 14.8c2 .7 3.2 2.5 3.5 5.2" /></>);
export const MailIcon = make('MailIcon', <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></>);
export const ChatIcon = make('ChatIcon', <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 9.5h8M8 12.5h5" /></>);
export const BellIcon = make('BellIcon', <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>);
export const SettingsIcon = make('SettingsIcon', <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>);
export const LockIcon = make('LockIcon', <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>);
export const EyeIcon = make('EyeIcon', <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>);
export const EyeOffIcon = make('EyeOffIcon', <><path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-11-8-11-8a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2" /><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2" /><line x1="1" y1="1" x2="23" y2="23" /></>);
export const ImageIcon = make('ImageIcon', <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></>);
export const FileIcon = make('FileIcon', <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>);
export const FolderIcon = make('FolderIcon', <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />);
export const StarIcon = make('StarIcon', <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />);
export const HeartIcon = make('HeartIcon', <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />);
export const GridIcon = make('GridIcon', <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>);
export const ListIcon = make('ListIcon', <><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="3.5" cy="6" r="0.5" /><circle cx="3.5" cy="12" r="0.5" /><circle cx="3.5" cy="18" r="0.5" /></>);
export const ChartIcon = make('ChartIcon', <><line x1="4" y1="20" x2="20" y2="20" /><rect x="6" y="11" width="3" height="6" /><rect x="11" y="6" width="3" height="11" /><rect x="16" y="13" width="3" height="4" /></>);

// ── Status
export const InfoIcon = make('InfoIcon', <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>);
export const HelpIcon = make('HelpIcon', <><circle cx="12" cy="12" r="10" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></>);
export const WarningIcon = make('WarningIcon', <><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>);
export const ErrorIcon = make('ErrorIcon', <><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></>);
export const SuccessIcon = make('SuccessIcon', <><circle cx="12" cy="12" r="10" /><polyline points="16 9 10.5 15 8 12.5" /></>);

// ── Things & activities
export const DumbbellIcon = make('DumbbellIcon', <path d="M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12" />);
export const UtensilsIcon = make('UtensilsIcon', <path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 1-3 4-3 7v3h3m0-10v18" />);
export const BookIcon = make('BookIcon', <path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14" />);
export const ComicIcon = make('ComicIcon', <path d="M4 4h16v12h-8l-5 4v-4H4zM8 9h8M8 12h5" />);
export const MonitorIcon = make('MonitorIcon', <path d="M3 4h18v12H3zM8 20h8M12 16v4M6 13l4-4 3 3 2-2 3 3" />);
export const TrophyIcon = make('TrophyIcon', <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 4 5M17 6h3c0 3-1 5-4 5M12 14v4M8 20h8" />);
export const GamepadIcon = make('GamepadIcon', <path d="M7 8h10a5 5 0 0 1 4 8c-1 2-3 2-5-1H8c-2 3-4 3-5 1a5 5 0 0 1 4-8zM8 10v4M6 12h4M15.5 11h.01M17.5 13h.01" />);

// ── Media
export const FilmIcon = make('FilmIcon', <path d="M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4M8 12h8" />);
export const TvIcon = make('TvIcon', <path d="M3 7h18v13H3zM8 3l4 4 4-4" />);
export const VideoIcon = make('VideoIcon', <path d="M3 6h12v12H3zM15 10l6-3v10l-6-3" />);
export const MusicIcon = make('MusicIcon', <><path d="M9 18V5l11-2v13M9 9l11-2" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>);
export const HeadphonesIcon = make('HeadphonesIcon', <path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 1 4 0v3a2 2 0 0 1-4 0zM16 15a2 2 0 0 1 4 0v3a2 2 0 0 1-4 0z" />);
export const PlayIcon = make('PlayIcon', <polygon points="6 3 20 12 6 21 6 3" />);
export const PauseIcon = make('PauseIcon', <><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></>);
export const SkipBackIcon = make('SkipBackIcon', <path d="M19 5v14L8 12zM5 5v14" />);
export const UndoIcon = make('UndoIcon', <path d="M8 5L3 10l5 5M3 10h11a5 5 0 0 1 0 10h-3" />);
export const RedoIcon = make('RedoIcon', <path d="M16 5l5 5-5 5M21 10H10a5 5 0 0 0 0 10h3" />);
export const MaximizeIcon = make('MaximizeIcon', <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />);
export const PanelLeftIcon = make('PanelLeftIcon', <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></>);
export const PanelRightIcon = make('PanelRightIcon', <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M15 4v16" /></>);
export const PanelBottomIcon = make('PanelBottomIcon', <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 14h18" /></>);
export const DiamondIcon = make('DiamondIcon', <path d="M12 3l9 9-9 9-9-9z" />);
export const SunIcon = make('SunIcon', <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>);
export const MoonIcon = make('MoonIcon', <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />);
