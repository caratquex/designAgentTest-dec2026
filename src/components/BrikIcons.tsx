import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function baseProps(props: IconProps): SVGProps<SVGSVGElement> {
  return {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    ...props,
  };
}

export function IconArrowUpRight(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.5 11.5L11.5 4.5" />
      <path d="M5.5 4.5H11.5V10.5" />
    </svg>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <polygon points="4.5,3 13,8 4.5,13" />
    </svg>
  );
}

export function IconPause(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5.5 3.5V12.5" />
      <path d="M10.5 3.5V12.5" />
    </svg>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M8 2.5V10.5" />
      <path d="M4.5 7.5L8 11L11.5 7.5" />
      <path d="M3 13.5H13" />
    </svg>
  );
}

export function IconCopy(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5V3.5C10.5 2.95 10.05 2.5 9.5 2.5H3.5C2.95 2.5 2.5 2.95 2.5 3.5V9.5C2.5 10.05 2.95 10.5 3.5 10.5H5.5" />
    </svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
    </svg>
  );
}

export function IconHeart({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...baseProps(props)} fill={filled ? 'currentColor' : 'none'}>
      <path d="M8 13.3C8 13.3 2.5 9.8 2.5 5.8C2.5 4.1 3.8 2.8 5.4 2.8C6.5 2.8 7.5 3.4 8 4.3C8.5 3.4 9.5 2.8 10.6 2.8C12.2 2.8 13.5 4.1 13.5 5.8C13.5 9.8 8 13.3 8 13.3Z" />
    </svg>
  );
}

export function IconBookmark({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg {...baseProps(props)} fill={filled ? 'currentColor' : 'none'}>
      <path d="M4 2.5H12V13.5L8 10.8L4 13.5V2.5Z" />
    </svg>
  );
}

export function IconMaximize(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9.5 2.5H13.5V6.5" />
      <path d="M6.5 13.5H2.5V9.5" />
      <path d="M13.5 2.5L9.5 6.5" />
      <path d="M2.5 13.5L6.5 9.5" />
    </svg>
  );
}

export function IconChevronDown(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4 6L8 10L12 6" />
    </svg>
  );
}

export function IconRefresh(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M13 4.5V8H9.5" />
      <path d="M12.6 8C11.9 10.6 9.6 12.5 6.8 12.5C3.9 12.5 1.8 10.2 2.1 7.3C2.4 4.7 4.7 2.8 7.4 3C9.4 3.1 11.1 4.2 12 5.9" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M2.5 4.5H13.5" />
      <path d="M2.5 8H13.5" />
      <path d="M2.5 11.5H13.5" />
    </svg>
  );
}

export function IconX(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M3.5 3.5L12.5 12.5" />
      <path d="M12.5 3.5L3.5 12.5" />
    </svg>
  );
}
