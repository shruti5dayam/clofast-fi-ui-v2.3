export default function EmptyState({ title, description, action }) {
  return (
    <div className="fi-empty-state">
      <p className="fi-empty-state__title">{title}</p>
      {description ? <p className="fi-empty-state__desc">{description}</p> : null}
      {action}
    </div>
  );
}
