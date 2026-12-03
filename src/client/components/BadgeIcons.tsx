import React from 'react';

export type IconKind =
  | 'prime'
  | 'composite'
  | 'square'
  | 'cube'
  | 'power'
  | 'fibonacci'
  | 'factorial'
  | 'triangular'
  | 'palindrome'
  | 'repdigit'
  | 'ascending'
  | 'descending'
  | 'alternating'
  | 'digitsum'
  | 'constant'
  | 'binary'
  | 'hex'
  | 'cultural'
  | 'anomaly'
  | 'divisibility'
  | 'lock'
  | 'flame'
  | 'trophy'
  | 'share'
  | 'sound-on'
  | 'sound-off';

interface BadgeIconProps {
  kind: IconKind;
  color?: string;
  size?: number;
  className?: string;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({
  kind,
  color = 'currentColor',
  size = 20,
  className = '',
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'prime':
      return (
        <svg {...common}>
          <polygon points="12 2 19 6.5 19 17.5 12 22 5 17.5 5 6.5 12 2" />
          <circle cx="12" cy="12" r="2.5" fill={color} />
        </svg>
      );
    case 'composite':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
        </svg>
      );
    case 'square':
      return (
        <svg {...common}>
          <rect x="4.5" y="4.5" width="15" height="15" rx="2" />
          <path d="M9 9h6v6H9z" />
        </svg>
      );
    case 'cube':
      return (
        <svg {...common}>
          <path d="M12 2.5L20 7v10l-8 4.5L4 17V7l8-4.5z" />
          <path d="M12 12l8-5M12 12v9.5M12 12L4 7" />
        </svg>
      );
    case 'power':
      return (
        <svg {...common}>
          <path d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2z" />
        </svg>
      );
    case 'fibonacci':
      return (
        <svg {...common}>
          <path d="M12 12a2 2 0 1 0 2 2 4 4 0 0 1-4-4 6 6 0 0 1 6-6 8 8 0 0 1 0 16" />
        </svg>
      );
    case 'factorial':
      return (
        <svg {...common}>
          <path d="M12 4v10" strokeWidth={2.4} />
          <circle cx="12" cy="19" r="1.4" fill={color} />
        </svg>
      );
    case 'triangular':
      return (
        <svg {...common}>
          <polygon points="12 4 20 19 4 19 12 4" />
          <circle cx="12" cy="14" r="1.2" fill={color} />
        </svg>
      );
    case 'palindrome':
      return (
        <svg {...common}>
          <path d="M12 3v18" strokeDasharray="2.5 2.5" />
          <path d="M4 8l4 4-4 4" />
          <path d="M20 8l-4 4 4 4" />
        </svg>
      );
    case 'repdigit':
      return (
        <svg {...common}>
          <circle cx="6.5" cy="12" r="2.2" fill={color} />
          <circle cx="12" cy="12" r="2.2" fill={color} />
          <circle cx="17.5" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 'ascending':
      return (
        <svg {...common}>
          <path d="M4 17l6-6 4 4 6-8" />
          <path d="M15 7h5v5" />
        </svg>
      );
    case 'descending':
      return (
        <svg {...common}>
          <path d="M4 7l6 6 4-4 6 8" />
          <path d="M15 17h5v-5" />
        </svg>
      );
    case 'alternating':
      return (
        <svg {...common}>
          <path d="M3 15l4.5-6L12 15l4.5-6L21 15" />
        </svg>
      );
    case 'digitsum':
      return (
        <svg {...common}>
          <path d="M18 5H7l6 7-6 7h11" />
        </svg>
      );
    case 'constant':
      return (
        <svg {...common}>
          <path d="M5 7h14" />
          <path d="M9 7v11" />
          <path d="M15 7v8a3 3 0 0 0 3 3" />
        </svg>
      );
    case 'binary':
      return (
        <svg {...common}>
          <rect x="4" y="5" width="6" height="14" rx="3" />
          <path d="M15 7l2-2v14M14 19h6" />
        </svg>
      );
    case 'hex':
      return (
        <svg {...common}>
          <path d="M7 4v16M17 4v16M4 9h16M4 15h16" />
        </svg>
      );
    case 'cultural':
      return (
        <svg {...common}>
          <path d="M12 3l2.6 5.3 5.9.8-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.8L12 3z" />
        </svg>
      );
    case 'anomaly':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
        </svg>
      );
    case 'divisibility':
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <circle cx="12" cy="6.5" r="1.5" fill={color} />
          <circle cx="12" cy="17.5" r="1.5" fill={color} />
        </svg>
      );
    case 'lock':
      return (
        <svg {...common}>
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case 'flame':
      return (
        <svg {...common}>
          <path d="M12 3c2.5 3.5 5 5.8 5 9.5a5 5 0 1 1-10 0c0-2 1-3.8 2.2-5.2.3 1.4 1.3 2.2 2.3 2.2-.5-2.1-.2-4.4.5-6.5z" />
        </svg>
      );
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8 19h8" />
        </svg>
      );
    case 'share':
      return (
        <svg {...common}>
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="M8.3 10.8l7.4-4.5M8.3 13.2l7.4 4.5" />
        </svg>
      );
    case 'sound-on':
      return (
        <svg {...common}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      );
    case 'sound-off':
      return (
        <svg {...common}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M16 9l5 6M21 9l-5 6" />
        </svg>
      );
  }
};
