const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

export function fmt(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs < 1000) return sign + (abs < 10 && abs !== Math.floor(abs) ? abs.toFixed(1) : Math.floor(abs).toString());
  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= SUFFIXES.length) return sign + abs.toExponential(2);
  const scaled = abs / Math.pow(1000, tier);
  const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  return `${sign}${scaled.toFixed(digits)}${SUFFIXES[tier]}`;
}

export function fmtMoney(n: number): string {
  if (Math.abs(n) < 100) return `$${n.toFixed(n < 10 ? 2 : 0)}`;
  return `$${fmt(n)}`;
}

export function fmtPct(n: number, digits = 1): string {
  return `${Math.max(0, Math.min(100, n)).toFixed(digits)}%`;
}

export function fmtDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

export function fmtEta(sec: number): string {
  if (sec > 86400 * 365 * 40) return '48 years';
  if (sec > 86400 * 365) return `${Math.floor(sec / (86400 * 365))} yrs`;
  if (sec > 86400) return `${Math.floor(sec / 86400)} days`;
  return fmtDuration(sec);
}
