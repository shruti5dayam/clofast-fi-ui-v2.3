export default function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  children,
  className = '',
  ...rest
}) {
  const classes = ['fi-btn', `fi-btn--${variant}`, `fi-btn--${size}`, className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={classes} {...rest}>
      {icon ? <span className="fi-btn__icon">{icon}</span> : null}
      {children}
    </button>
  );
}
