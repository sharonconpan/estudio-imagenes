import { ReactNode } from 'react';

const icon = (paths: ReactNode) => () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {paths}
  </svg>
);

export const FolderIcon = icon(<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />);
export const RotateLeftIcon = icon(<><path d="M4 4v5h5" /><path d="M4.5 9A8 8 0 1 1 4 13" /></>);
export const RotateRightIcon = icon(<><path d="M20 4v5h-5" /><path d="M19.5 9A8 8 0 1 0 20 13" /></>);
export const FlipHorizontalIcon = icon(<><path d="M12 3v18" /><path d="M8 7 3 17h5ZM16 7l5 10h-5Z" /></>);
export const FlipVerticalIcon = icon(<><path d="M3 12h18" /><path d="M7 8 17 3v5ZM7 16l10 5v-5Z" /></>);
export const UndoIcon = icon(<><path d="M9 5 4 10l5 5" /><path d="M4 10h10a6 6 0 0 1 0 12h-3" transform="translate(0 -2)" /></>);
export const RedoIcon = icon(<><path d="m15 5 5 5-5 5" /><path d="M20 10H10a6 6 0 0 0 0 12h3" transform="translate(0 -2)" /></>);
export const EyeIcon = icon(<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>);
export const ResetIcon = icon(<><path d="M4 12a8 8 0 1 0 2.5-5.8" /><path d="M6 2.5v4h4" /><circle cx="12" cy="12" r="1.5" /></>);
export const ExportIcon = icon(<><path d="M12 4v11" /><path d="m7.5 11 4.5 4.5 4.5-4.5" /><path d="M5 20h14" /></>);
export const PhotoIcon = icon(<><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="m4 18 5.5-5 3.5 3 3-2.5 4.5 4" /></>);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = icon(<path d="M5 12h14" />);
