import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function Icon({ className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className ? `icon ${className}` : "icon"}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </Icon>
  );
}

export function SignOutIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 4.5H6.5A2 2 0 0 0 4.5 6.5v11A2 2 0 0 0 6.5 19.5H10" />
      <path d="M14 8l4 4-4 4" />
      <path d="M18 12H9.5" />
    </Icon>
  );
}

export function SignInIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14 4.5h3.5A2 2 0 0 1 19.5 6.5v11a2 2 0 0 1-2 2H14" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h8.5" />
    </Icon>
  );
}

export function UserPlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="10" cy="8" r="3.2" />
      <path d="M3.8 19.2a6.2 6.2 0 0 1 12.4 0" />
      <path d="M17.5 8.5v5M15 11h5" />
    </Icon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5 19.2a7 7 0 0 1 14 0" />
    </Icon>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    </Icon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 8.5h14" />
      <path d="M9.5 8.5V6.8A1.3 1.3 0 0 1 10.8 5.5h2.4a1.3 1.3 0 0 1 1.3 1.3v1.7" />
      <path d="M7.5 8.5l.8 10a1.5 1.5 0 0 0 1.5 1.4h4.4a1.5 1.5 0 0 0 1.5-1.4l.8-10" />
    </Icon>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="M4.5 8.5 12 13l7.5-4.5" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function SaveIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 4.5h9.5L19.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V6A1.5 1.5 0 0 1 6 4.5Z" />
      <path d="M8.5 4.5v5h7v-5" />
      <path d="M8.5 19v-5.5h7V19" />
    </Icon>
  );
}

export function SparklesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5l1.1 3.4L16.5 8 13.1 9.1 12 12.5l-1.1-3.4L7.5 8l3.4-1.1L12 3.5Z" />
      <path d="M18.2 12.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" />
      <path d="M6.2 13.8l.55 1.65 1.65.55-1.65.55L6.2 18.2l-.55-1.65-1.65-.55 1.65-.55.55-1.65Z" />
    </Icon>
  );
}

export function ShuffleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 7.5h3.8l3.2 4.2" />
      <path d="M4.5 16.5h3.8l1.4-1.8" />
      <path d="M14.2 7.5h5.3" />
      <path d="M16.8 4.8 19.5 7.5 16.8 10.2" />
      <path d="M14.2 16.5h5.3" />
      <path d="M16.8 13.8 19.5 16.5 16.8 19.2" />
      <path d="M12.2 10.8 15.2 7.5" />
    </Icon>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.5A2 2 0 0 0 13.5 4.5h-7A2 2 0 0 0 4.5 6.5v7A2 2 0 0 0 6.5 15.5h2" />
    </Icon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4.5v10" />
      <path d="M8.5 11.5 12 15l3.5-3.5" />
      <path d="M5 19.5h14" />
    </Icon>
  );
}

export function LoadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 11.5V18a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-6.5" />
      <path d="M12 14.5v-10" />
      <path d="M8.5 8 12 4.5 15.5 8" />
    </Icon>
  );
}

export function SwordsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14.5 4.5 19.5 9.5" />
      <path d="M16.8 4.8l2.4 2.4" />
      <path d="M4.5 14.5 9.5 19.5" />
      <path d="M4.8 16.8l2.4 2.4" />
      <path d="M9.5 9.5 4.5 4.5" />
      <path d="M7.2 4.8 4.8 7.2" />
      <path d="M14.5 14.5 19.5 19.5" />
      <path d="M16.8 19.2l2.4-2.4" />
      <path d="M9.2 12.5l2.3 2.3" />
      <path d="M12.5 9.2l2.3 2.3" />
    </Icon>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14 5h5v5" />
      <path d="M10 14 19 5" />
      <path d="M19 13.5V18a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V6.5A1.5 1.5 0 0 1 6 5h4.5" />
    </Icon>
  );
}
