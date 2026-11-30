import type { ReactNode } from "react";
import type { CategoryId } from "@/lib/budget";

function Icon({ children, size = 22 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const categoryPaths: Record<CategoryId, ReactNode> = {
  loisirs: (
    <>
      <path d="M4 7h16v3.2a1.9 1.9 0 0 0 0 3.6V17H4v-3.2a1.9 1.9 0 0 0 0-3.6z" />
      <path d="M14.5 7.5v1.4M14.5 11.3v1.4M14.5 15.1v1.4" />
    </>
  ),
  courses: (
    <>
      <path d="M4 10h16l-1.6 8.2a1.6 1.6 0 0 1-1.6 1.3H7.2a1.6 1.6 0 0 1-1.6-1.3z" />
      <path d="m8 10 3-5.5M16 10l-3-5.5M9.5 13.5v2.5M14.5 13.5v2.5" />
    </>
  ),
  transport: (
    <>
      <rect x="5.5" y="3.5" width="13" height="13.5" rx="3" />
      <path d="M5.5 11.5h13M12 3.5v8M8 20.5l1.5-3.5M16 20.5 14.5 17M9 14.3h.01M15 14.3h.01" />
    </>
  ),
  imprevus: (
    <>
      <path d="M3.5 12.5a8.5 8.5 0 0 1 17 0z" />
      <path d="M12 12.5v5.7a1.9 1.9 0 0 1-3.8 0M12 4V2.8" />
    </>
  ),
};

export const CategoryIcon = ({ id, size }: { id: CategoryId; size?: number }) => (
  <Icon size={size}>{categoryPaths[id]}</Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
export const CloseIcon = () => (
  <Icon>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);
export const LeftIcon = () => (
  <Icon>
    <path d="m14.5 6-6 6 6 6" />
  </Icon>
);
export const RightIcon = () => (
  <Icon>
    <path d="m9.5 6 6 6-6 6" />
  </Icon>
);
export const HistoryIcon = () => (
  <Icon>
    <path d="M5 20v-7M12 20V5M19 20v-10" />
  </Icon>
);
export const SettingsIcon = () => (
  <Icon>
    <path d="M4 8h8M18 8h2M4 16h2M12 16h8" />
    <circle cx="15" cy="8" r="2.5" />
    <circle cx="9" cy="16" r="2.5" />
  </Icon>
);
export const WeekIcon = () => (
  <Icon>
    <circle cx="9" cy="12" r="5.8" />
    <circle cx="15" cy="12" r="5.8" />
  </Icon>
);
export const WarnIcon = () => (
  <Icon size={15}>
    <path d="M12 4 2.8 19.5h18.4zM12 10v4.5M12 17h.01" />
  </Icon>
);
