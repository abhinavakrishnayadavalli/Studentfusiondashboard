import "./TopBar.css";

export function TopBar({
  sourceTypes,
  setSourceTypes,
  start,
  setStart,
  end,
  setEnd,
  onRefresh,
  status,
}) {
  const toggle = (t) => {
    setSourceTypes((prev) => {
      const s = new Set(prev);
      if (s.has(t)) s.delete(t);
      else s.add(t);
      return Array.from(s);
    });
  };

  return (
    <div className="topbar">
      <div className="brand">
        <div className="title">Strategic Fusion Dashboard</div>
        <div className="subtitle">OSINT • HUMINT • IMINT</div>
      </div>

      <div className="filters">
        <div className="group">
          <div className="label">Sources</div>
          <div className="chips">
            {["OSINT", "HUMINT", "IMINT"].map((t) => (
              <button
                key={t}
                className={`chip ${sourceTypes.includes(t) ? "on" : "off"}`}
                onClick={() => toggle(t)}
                type="button"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="group">
          <div className="label">Time range</div>
          <div className="range">
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <span className="dash">—</span>
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
            />
          </div>
        </div>

        <div className="actions">
          <button className="primary" onClick={onRefresh} type="button">
            Refresh
          </button>
          <div className="status">{status}</div>
        </div>
      </div>
    </div>
  );
}

