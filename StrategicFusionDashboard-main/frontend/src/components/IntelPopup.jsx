import "./IntelPopup.css";

function pretty(v) {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

export function IntelPopup({ item }) {
  if (!item) return null;

  const ts = item.timestamp ? new Date(item.timestamp).toLocaleString() : "";

  return (
    <div className="intelPopup">
      <div className="row">
        <div className={`pill ${item.source_type?.toLowerCase()}`}>{item.source_type}</div>
        <div className="ts">{ts}</div>
      </div>

      {item.image_url ? (
        <div className="imgWrap">
          {/* image may be served locally (/uploads/...) or presigned S3 or public */}
          <img src={item.image_url} alt="IMINT" />
        </div>
      ) : null}

      <div className="metaTitle">Metadata</div>
      <pre className="meta">{pretty(item.metadata || {})}</pre>
    </div>
  );
}

