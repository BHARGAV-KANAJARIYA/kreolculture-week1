export default function StateMessage({ type = "info", title, children }) {
  return (
    <div className={`state state-${type}`} role={type === "error" ? "alert" : "status"}>
      {title && <h2>{title}</h2>}
      {children && <p>{children}</p>}
    </div>
  );
}
