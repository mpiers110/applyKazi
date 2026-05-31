import React, { ReactNode } from 'react';

/* ── TYPES ── */
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'purple' | 'info' | 'save' | 'mini' | 'ghost';
  loading?: boolean;
  children: ReactNode;
}

/* ── SPINNER ── */
export const Spinner = ({ color = 'dark' }: { color?: 'dark' | 'blue' | 'purple' }) => {
  const borderColor = {
    dark: 'rgba(14,14,16,.25)',
    blue: 'rgba(110,184,255,.2)',
    purple: 'rgba(183,148,244,.2)',
  }[color];
  const topColor = { dark: '#0e0e10', blue: 'var(--info)', purple: 'var(--purple)' }[color];
  return (
    <span style={{
      display: 'inline-block', width: 14, height: 14, flexShrink: 0,
      border: `2px solid ${borderColor}`, borderTopColor: topColor,
      borderRadius: '50%', animation: 'spin .65s linear infinite',
    }} />
  );
};

/* ── BUTTON ── */
export const Button = ({ variant = 'primary', loading = false, children, disabled, style, ...rest }: ButtonProps) => {
  const base: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderRadius: variant === 'mini' || variant === 'ghost' ? 'var(--rs)' : variant === 'save' ? 'var(--rs)' : 'var(--r)',
    border: 'none', cursor: disabled || loading ? 'not-allowed' : 'pointer',
    fontFamily: 'var(--fb)', fontWeight: 600, transition: 'all .15s',
    opacity: disabled || loading ? 0.45 : 1,
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { width: '100%', padding: '13px 0', background: 'var(--accent)', color: '#0e0e10', fontSize: 14 },
    purple: {
      width: '100%', padding: '13px 0',
      background: 'var(--purple-dim)', color: 'var(--purple)', fontSize: 14,
      border: '1px solid rgba(183,148,244,.35)',
    },
    info: {
      padding: '9px 18px',
      background: 'var(--info-dim)', color: 'var(--info)', fontSize: 13,
      border: '1px solid rgba(110,184,255,.35)',
    },
    save: {
      padding: '8px 18px',
      background: 'var(--accent-dim)', color: 'var(--accent)', fontSize: 12,
      border: '1px solid rgba(200,240,110,.35)', whiteSpace: 'nowrap' as const,
    },
    mini: {
      padding: '4px 9px',
      background: 'transparent', color: 'var(--text2)', fontSize: 11,
      border: '1px solid var(--border)', fontFamily: 'var(--fm)',
    },
    ghost: {
      padding: '6px 12px',
      background: 'transparent', color: 'var(--text2)', fontSize: 12,
      border: '1px solid var(--border)',
    },
  };

  return (
    <button style={{ ...base, ...variants[variant], ...style }} disabled={disabled || loading} {...rest}>
      {loading && <Spinner color={variant === 'purple' ? 'purple' : variant === 'info' ? 'blue' : 'dark'} />}
      {children}
    </button>
  );
};

/* ── BADGE ── */
type BadgeColor = 'green' | 'red' | 'blue' | 'gray' | 'purple';
export const Badge = ({ color, children, onClick }: { color: BadgeColor; children: ReactNode; onClick?: () => void }) => {
  const styles: Record<BadgeColor, React.CSSProperties> = {
    green: { background: 'var(--accent-dim)', border: '1px solid rgba(200,240,110,.3)', color: 'var(--accent)' },
    red: { background: 'var(--danger-dim)', border: '1px solid rgba(255,107,107,.25)', color: 'var(--danger)', cursor: onClick ? 'pointer' : 'default' },
    blue: { background: 'var(--info-dim)', border: '1px solid rgba(110,184,255,.25)', color: 'var(--info)' },
    gray: { background: 'var(--surface3)', border: '1px solid var(--border)', color: 'var(--text3)' },
    purple: { background: 'var(--purple-dim)', border: '1px solid rgba(183,148,244,.25)', color: 'var(--purple)' },
  };
  return (
    <span onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 500,
      ...styles[color],
    }}>
      {children}
    </span>
  );
};

/* ── NOTICE ── */
export const Notice = ({ type = 'info', children }: { type?: 'info' | 'warn'; children: ReactNode }) => (
  <div style={{
    display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 14px',
    borderRadius: 'var(--rs)', fontSize: 12, lineHeight: 1.6,
    background: type === 'info' ? 'var(--info-dim)' : 'var(--danger-dim)',
    border: `1px solid ${type === 'info' ? 'rgba(110,184,255,.18)' : 'rgba(255,107,107,.18)'}`,
    color: type === 'info' ? '#9fd0ff' : '#ff9f9f',
  }}>
    {children}
  </div>
);

/* ── LABEL ── */
export const Label = ({ children, optional = false }: { children: ReactNode; optional?: boolean }) => (
  <div style={{
    fontSize: 10, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase',
    color: 'var(--text3)', marginBottom: 7, display: 'flex', alignItems: 'center', gap: 6,
  }}>
    {children}
    {optional && <span style={{ fontSize: 10, fontWeight: 400, textTransform: 'none', letterSpacing: 0, color: 'var(--text3)' }}>(optional)</span>}
  </div>
);

/* ── FIELD HINT ── */
export const FieldHint = ({ children }: { children: ReactNode }) => (
  <span style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3, display: 'block' }}>{children}</span>
);

/* ── FIELD GROUP ── */
export const FieldGroup = ({ children, style }: { children: ReactNode; style?: React.CSSProperties }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>{children}</div>
);

/* ── FIELD ROW ── */
export const FieldRow = ({ children }: { children: ReactNode }) => (
  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
    {children}
  </div>
);

/* ── DIVIDER ── */
export const Divider = () => <div style={{ height: 1, background: 'var(--border)' }} />;

/* ── OUTPUT CARD ── */
interface OutputCardProps {
  statusLabel: string;
  statusReady?: boolean;
  statusPurple?: boolean;
  actions?: ReactNode;
  children: ReactNode;
  minHeight?: number;
}
export const OutputCard = ({ statusLabel, statusReady, statusPurple, actions, children, minHeight = 120 }: OutputCardProps) => (
  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '9px 13px', background: 'var(--surface2)', borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 500, color: 'var(--text2)' }}>
        <span style={{
          width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
          background: statusReady ? (statusPurple ? 'var(--purple)' : 'var(--accent)') : 'var(--text3)',
          boxShadow: statusReady ? `0 0 6px ${statusPurple ? 'rgba(183,148,244,.5)' : 'rgba(200,240,110,.5)'}` : 'none',
          transition: 'background .3s, box-shadow .3s',
        }} />
        {statusLabel}
      </div>
      {actions && <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>{actions}</div>}
    </div>
    <div style={{ padding: 20, fontSize: 13, lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap', minHeight }}>{children}</div>
  </div>
);

/* ── TONE PILL ── */
export const TonePill = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button onClick={onClick} style={{
    padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 500, cursor: 'pointer',
    border: active ? '1px solid rgba(200,240,110,.4)' : '1px solid var(--border)',
    background: active ? 'var(--accent-dim)' : 'transparent',
    color: active ? 'var(--accent)' : 'var(--text2)',
    transition: 'all .15s',
  }}>
    {label}
  </button>
);

/* ── CHAR COUNT ── */
export const CharCount = ({ value }: { value: string }) => (
  <span style={{ fontSize: 10, fontFamily: 'var(--fm)', color: 'var(--text3)' }}>
    {value.length.toLocaleString()} chars
  </span>
);
