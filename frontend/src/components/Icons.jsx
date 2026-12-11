function Svg({ children }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      {children}
    </svg>
  );
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function PhoneIcon() {
  return (
    <Svg>
      <path {...stroke} d="M6.5 3.5h3l1.5 3.5-2 1.2a12 12 0 0 0 5.3 5.3l1.2-2 3.5 1.5v3c0 .8-.7 1.5-1.5 1.5C9.8 17.5 6.5 14.2 6.5 5c0-.8.7-1.5 1.5-1.5Z" />
    </Svg>
  );
}

export function MailIcon() {
  return (
    <Svg>
      <rect {...stroke} x="3.5" y="5" width="17" height="14" rx="2" />
      <path {...stroke} d="m4 7 8 6 8-6" />
    </Svg>
  );
}

export function ChatIcon() {
  return (
    <Svg>
      <path {...stroke} d="M5 16.5 3.8 20l3.6-1.2A8.5 8.5 0 1 0 5 16.5Z" />
    </Svg>
  );
}

export function GlobeIcon() {
  return (
    <Svg>
      <circle {...stroke} cx="12" cy="12" r="8" />
      <path {...stroke} d="M4 12h16M12 4c2.2 2.4 2.2 13.6 0 16M12 4c-2.2 2.4-2.2 13.6 0 16" />
    </Svg>
  );
}

export function LinkIcon() {
  return (
    <Svg>
      <path {...stroke} d="M10 13a4 4 0 0 0 6 0l2-2a4 4 0 0 0-5.7-5.6L11 6.6" />
      <path {...stroke} d="M14 11a4 4 0 0 0-6 0l-2 2a4 4 0 0 0 5.7 5.6L13 17.4" />
    </Svg>
  );
}

export function PinIcon() {
  return (
    <Svg>
      <path {...stroke} d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle {...stroke} cx="12" cy="11" r="2" />
    </Svg>
  );
}

export function CardIcon() {
  return (
    <Svg>
      <rect {...stroke} x="3" y="6" width="18" height="12" rx="2" />
      <path {...stroke} d="M3 10h18" />
    </Svg>
  );
}
