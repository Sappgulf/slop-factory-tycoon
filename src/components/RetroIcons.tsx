// Crisp retro pixel/Win98-inspired inline SVG icons (zero external assets)

export function RetroIcon({ name, size = 16 }: { name: string; size?: number }) {
  const props = { width: size, height: size, viewBox: '0 0 16 16', className: 'shrink-0 inline-block' };

  switch (name) {
    case 'slop':
      return (
        <svg {...props}>
          <rect x="3" y="8" width="10" height="6" rx="2" fill="#4ade80" stroke="#000" strokeWidth="1.2" />
          <path d="M4 8c0-3 2-5 4-5s4 2 4 5" fill="#22c55e" stroke="#000" strokeWidth="1.2" />
          <rect x="5" y="9" width="2" height="2" fill="#000" />
          <rect x="9" y="9" width="2" height="2" fill="#000" />
          <rect x="6" y="12" width="4" height="1" fill="#fff" />
        </svg>
      );
    case 'notepad':
      return (
        <svg {...props}>
          <rect x="2" y="1" width="11" height="14" fill="#fff" stroke="#000" strokeWidth="1.2" />
          <rect x="2" y="1" width="11" height="3" fill="#008080" stroke="#000" strokeWidth="1" />
          <path d="M4 6h7M4 8.5h7M4 11h5" stroke="#000" strokeWidth="1.1" />
        </svg>
      );
    case 'forums':
    case 'chat':
      return (
        <svg {...props}>
          <path d="M2 2h12v9H6l-4 3V2z" fill="#fef08a" stroke="#000" strokeWidth="1.2" />
          <rect x="4" y="4.5" width="8" height="1.5" fill="#000" />
          <rect x="4" y="7.5" width="5" height="1.5" fill="#dc2626" />
        </svg>
      );
    case 'bots':
    case 'server':
      return (
        <svg {...props}>
          <rect x="2" y="3" width="12" height="10" fill="#94a3b8" stroke="#000" strokeWidth="1.2" />
          <rect x="4" y="5" width="3" height="2.5" fill="#22c55e" />
          <rect x="9" y="5" width="3" height="2.5" fill="#22c55e" />
          <rect x="4" y="9.5" width="8" height="1.5" fill="#000" />
          <line x1="8" y1="3" x2="8" y2="1" stroke="#000" strokeWidth="1.2" />
          <circle cx="8" cy="1" r="1" fill="#ef4444" />
        </svg>
      );
    case 'mrr_paint':
    case 'dollar':
      return (
        <svg {...props}>
          <rect x="1" y="2" width="14" height="12" fill="#fff" stroke="#000" strokeWidth="1.2" />
          <polyline points="3,12 6,9 8,10 12,4" fill="none" stroke="#16a34a" strokeWidth="2" />
          <polygon points="13,3 9.5,3.5 12.5,6.5" fill="#16a34a" />
        </svg>
      );
    case 'nothing':
    case 'siren':
      return (
        <svg {...props}>
          <rect x="1" y="2" width="14" height="12" fill="#111" stroke="#dc2626" strokeWidth="1.3" />
          <polyline points="2,8 5,8 6,4 8,12 9,8 14,8" fill="none" stroke="#4ade80" strokeWidth="1.5" />
        </svg>
      );
    case 'pipeline':
    case 'bolt':
      return (
        <svg {...props}>
          <rect x="1" y="2" width="14" height="12" fill="#1e293b" stroke="#000" strokeWidth="1.2" />
          <rect x="3" y="8" width="2" height="4" fill="#22c55e" />
          <rect x="7" y="4" width="2" height="8" fill="#eab308" />
          <rect x="11" y="6" width="2" height="6" fill="#ef4444" />
        </svg>
      );
    case 'task_mgr':
    case 'chart_down':
      return (
        <svg {...props}>
          <rect x="1" y="2" width="14" height="12" fill="#0f172a" stroke="#000" strokeWidth="1.2" />
          <path d="M3 5h10M3 8h7M3 11h9" stroke="#38bdf8" strokeWidth="1.8" />
        </svg>
      );
    case 'graveyard':
    case 'skull':
      return (
        <svg {...props}>
          <path d="M3 13V6a5 5 0 0110 0v7H3z" fill="#cbd5e1" stroke="#000" strokeWidth="1.2" />
          <path d="M8 5v5M6 7h4" stroke="#000" strokeWidth="1.3" />
          <rect x="2" y="13" width="12" height="2" fill="#475569" />
        </svg>
      );
    case 'encarta':
    case 'book':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="12" height="12" fill="#3b82f6" stroke="#000" strokeWidth="1.2" />
          <rect x="4" y="4" width="8" height="8" fill="#fff" />
          <path d="M5 6.5h6M5 9h4" stroke="#1e40af" strokeWidth="1.1" />
        </svg>
      );
    case 'aim':
    case 'coffee':
      return (
        <svg {...props}>
          <circle cx="8" cy="6" r="3" fill="#facc15" stroke="#000" strokeWidth="1.2" />
          <path d="M3 14c0-3 2-5 5-5s5 2 5 5" fill="#facc15" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
    case 'upgrades':
    case 'chip':
      return (
        <svg {...props}>
          <rect x="3" y="3" width="10" height="10" fill="#2563eb" stroke="#000" strokeWidth="1.2" />
          <rect x="6" y="6" width="4" height="4" fill="#facc15" />
          <path d="M5 1v2M11 1v2M5 13v2M11 13v2M1 5h2M1 11h2M13 5h2M13 11h2" stroke="#000" strokeWidth="1.2" />
        </svg>
      );
    case 'cap_table':
    case 'diamond':
      return (
        <svg {...props}>
          <polygon points="8,1 14,6 8,15 2,6" fill="#facc15" stroke="#000" strokeWidth="1.2" />
          <line x1="2" y1="6" x2="14" y2="6" stroke="#000" strokeWidth="1" />
        </svg>
      );
    case 'factory_cam':
      return (
        <svg {...props}>
          <rect x="1" y="4" width="10" height="8" fill="#475569" stroke="#000" strokeWidth="1.2" />
          <polygon points="11,6 15,3 15,13 11,10" fill="#94a3b8" stroke="#000" strokeWidth="1.1" />
          <circle cx="4" cy="7" r="1.5" fill="#ef4444" />
        </svg>
      );
    case 'stats':
      return (
        <svg {...props}>
          <rect x="1" y="2" width="14" height="12" fill="#0f172a" stroke="#000" strokeWidth="1.2" />
          <rect x="3" y="9" width="2" height="3" fill="#4ade80" />
          <rect x="7" y="6" width="2" height="6" fill="#facc15" />
          <rect x="11" y="4" width="2" height="8" fill="#38bdf8" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...props}>
          <path d="M8 14L2 8a3.5 3.5 0 015-5l1 1 1-1a3.5 3.5 0 015 5l-6 6z" fill="#ef4444" stroke="#000" strokeWidth="1.1" />
        </svg>
      );
    case 'briefcase':
    case 'box':
      return (
        <svg {...props}>
          <rect x="2" y="5" width="12" height="9" fill="#92400e" stroke="#000" strokeWidth="1.2" />
          <rect x="5" y="2" width="6" height="3" fill="none" stroke="#000" strokeWidth="1.2" />
          <rect x="6.5" y="8.5" width="3" height="2" fill="#facc15" />
        </svg>
      );
    case 'fire':
      return (
        <svg {...props}>
          <path d="M8 1c3 3 5 5.5 5 8.5A5 5 0 113 9.5C3 6.5 5 5 6 3c1 2 2 1 2-2z" fill="#f97316" stroke="#000" strokeWidth="1.1" />
          <path d="M8 7c1.5 1.5 2 3 2 4a2 2 0 11-4 0c0-1 .5-2.5 2-4z" fill="#fef08a" />
        </svg>
      );
    case 'warn':
      return (
        <svg {...props}>
          <polygon points="8,1 15,14 1,14" fill="#facc15" stroke="#000" strokeWidth="1.2" />
          <rect x="7.3" y="5.5" width="1.4" height="4.5" fill="#000" />
          <rect x="7.3" y="11" width="1.4" height="1.5" fill="#000" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="12" height="12" fill="#60a5fa" stroke="#000" strokeWidth="1.2" />
          <rect x="5" y="5" width="6" height="6" fill="#fef08a" />
        </svg>
      );
  }
}
