// One look for every problem: an icon, what happened, and what to do next.
export default function Message({ icon: Icon, title, children }) {
  return (
    <div className="card message">
      <span className="message-icon">
        <Icon size={24} aria-hidden="true" />
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
