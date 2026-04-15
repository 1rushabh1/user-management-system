import React, { useState } from 'react';

export const FormField = ({ label, error, required, hint, children }) => (
  <div style={{ marginBottom: 18 }}>
    {label && (
      <label style={{
        display: 'block', fontSize: '0.82rem', fontWeight: 600,
        color: 'var(--text-secondary)', marginBottom: 6, letterSpacing: '0.03em',
        textTransform: 'uppercase',
      }}>
        {label}{required && <span style={{ color: 'var(--danger)', marginLeft: 3 }}>*</span>}
      </label>
    )}
    {children}
    {hint && !error && (
      <p style={{ color: 'var(--text-muted)', fontSize: '0.76rem', marginTop: 4 }}>{hint}</p>
    )}
    {error && (
      <p style={{ color: 'var(--danger)', fontSize: '0.78rem', marginTop: 5 }}>
        {error}
      </p>
    )}
  </div>
);

const inputStyle = (hasError) => ({
  width: '100%',
  background: 'var(--bg-primary)',
  border: `1px solid ${hasError ? 'var(--danger)' : 'var(--border)'}`,
  borderRadius: 'var(--radius)',
  padding: '10px 14px',
  color: 'var(--text-primary)',
  fontSize: '0.9rem',
  transition: 'var(--transition)',
});

export const Input = ({ label, error, required, hint, type = 'text', ...props }) => {
  const [focused, setFocused] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPwd ? 'text' : 'password') : type;

  const inputEl = (
    <div style={{ position: 'relative' }}>
      <input
        type={inputType}
        style={{
          ...inputStyle(!!error),
          outline: focused ? '2px solid var(--accent)' : 'none',
          outlineOffset: 1,
          paddingRight: isPassword ? 44 : 14,
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowPwd(!showPwd)}
          style={{
            position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
            background: 'none', color: 'var(--text-muted)', fontSize: 14, padding: 2,
            transition: 'var(--transition)', border: 'none', cursor: 'pointer',
          }}
        >
          {showPwd ? '🙈' : '👁'}
        </button>
      )}
    </div>
  );

  if (!label && !error && !hint) return inputEl;
  return (
    <FormField label={label} error={error} required={required} hint={hint}>
      {inputEl}
    </FormField>
  );
};

export const Select = ({ label, error, required, children, ...props }) => {
  const [focused, setFocused] = useState(false);
  const selectEl = (
    <select
      style={{
        ...inputStyle(!!error),
        outline: focused ? '2px solid var(--accent)' : 'none',
        outlineOffset: 1,
        cursor: 'pointer',
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...props}
    >
      {children}
    </select>
  );
  if (!label && !error) return selectEl;
  return (
    <FormField label={label} error={error} required={required}>
      {selectEl}
    </FormField>
  );
};

export const Button = ({
  children, variant = 'primary', size = 'md', loading = false,
  disabled = false, fullWidth = false, ...props
}) => {
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff', border: 'none' },
    secondary: { background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border)' },
    danger: { background: 'var(--danger)', color: '#fff', border: 'none' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)', border: 'none' },
    success: { background: 'var(--success)', color: '#fff', border: 'none' },
  };
  const sizes = {
    xs: { padding: '4px 10px', fontSize: '0.75rem' },
    sm: { padding: '6px 14px', fontSize: '0.8rem' },
    md: { padding: '9px 20px', fontSize: '0.875rem' },
    lg: { padding: '12px 28px', fontSize: '0.95rem' },
  };

  const isDisabled = disabled || loading;

  return (
    <button
      style={{
        ...variants[variant],
        ...sizes[size],
        borderRadius: 'var(--radius)',
        fontWeight: 600,
        fontFamily: 'var(--font-sans)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        width: fullWidth ? '100%' : 'auto',
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        opacity: isDisabled ? 0.6 : 1,
        transition: 'var(--transition)',
        whiteSpace: 'nowrap',
        letterSpacing: '0.01em',
      }}
      disabled={isDisabled}
      onMouseEnter={e => {
        if (!isDisabled) {
          if (variant === 'primary') e.currentTarget.style.background = 'var(--accent-hover)';
          if (variant === 'secondary') e.currentTarget.style.background = 'var(--bg-hover)';
        }
      }}
      onMouseLeave={e => {
        if (variant === 'primary') e.currentTarget.style.background = 'var(--accent)';
        if (variant === 'secondary') e.currentTarget.style.background = 'transparent';
      }}
      {...props}
    >
      {loading && (
        <span style={{
          width: 14, height: 14,
          border: '2px solid rgba(255,255,255,0.3)',
          borderTopColor: '#fff',
          borderRadius: '50%',
          animation: 'spin 0.7s linear infinite',
          display: 'inline-block',
        }} />
      )}
      {children}
    </button>
  );
};

export default FormField;
