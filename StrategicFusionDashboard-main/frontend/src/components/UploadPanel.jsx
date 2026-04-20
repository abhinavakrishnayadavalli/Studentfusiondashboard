import { useMemo, useState } from "react";
import { ingestFile, ingestImage, ingestJson } from "../api";
import "./UploadPanel.css";

export function UploadPanel({ onDone }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const [jsonText, setJsonText] = useState(
    JSON.stringify(
      [
        {
          source_type: "HUMINT",
          latitude: 34.0522,
          longitude: -118.2437,
          timestamp: new Date().toISOString(),
          metadata: { description: "Sample HUMINT report", confidence: 0.72 },
        },
      ],
      null,
      2
    )
  );

  const example = useMemo(() => jsonText, [jsonText]);

  async function run(fn) {
    setBusy(true);
    setMsg("");
    try {
      const out = await fn();
      setMsg(`OK: ${JSON.stringify(out)}`);
      onDone?.();
    } catch (e) {
      setMsg(`Error: ${e?.message || String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="uploadPanel">
      <div className="panelTitle">Ingestion</div>

      <div className="section">
        <div className="sectionTitle">HUMINT/OSINT via JSON</div>
        <textarea
          value={example}
          onChange={(e) => setJsonText(e.target.value)}
          spellCheck={false}
        />
        <div className="row">
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const parsed = JSON.parse(jsonText);
                return await ingestJson(parsed);
              })
            }
            type="button"
          >
            Ingest JSON
          </button>
        </div>
      </div>

      <div className="section">
        <div className="sectionTitle">HUMINT via file upload</div>
        <div className="row">
          <select id="sourceType" defaultValue="HUMINT">
            <option value="HUMINT">HUMINT</option>
            <option value="OSINT">OSINT</option>
          </select>
          <input id="intelFile" type="file" accept=".csv,.xlsx,.xls,.json" />
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const fileInput = document.getElementById("intelFile");
                const st = document.getElementById("sourceType").value;
                const file = fileInput.files?.[0];
                if (!file) throw new Error("Select a file first");
                return await ingestFile({ file, source_type: st });
              })
            }
            type="button"
          >
            Upload & ingest
          </button>
        </div>
        <div className="hint">Supported: CSV, Excel, JSON (array of rows)</div>
      </div>

      <div className="section">
        <div className="sectionTitle">IMINT via image upload</div>
        <div className="grid">
          <input id="imintLat" type="number" step="0.000001" placeholder="Latitude" />
          <input
            id="imintLng"
            type="number"
            step="0.000001"
            placeholder="Longitude"
          />
          <input id="imintImg" type="file" accept=".jpg,.jpeg,image/jpeg" />
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                const lat = Number(document.getElementById("imintLat").value);
                const lng = Number(document.getElementById("imintLng").value);
                const img = document.getElementById("imintImg").files?.[0];
                if (!Number.isFinite(lat) || !Number.isFinite(lng))
                  throw new Error("Enter latitude/longitude");
                if (!img) throw new Error("Select an image first");
                return await ingestImage({
                  file: img,
                  latitude: lat,
                  longitude: lng,
                  metadata: { description: "IMINT upload" },
                });
              })
            }
            type="button"
          >
            Upload IMINT
          </button>
        </div>
      </div>

      <div className={`msg ${msg.startsWith("Error") ? "err" : "ok"}`}>{msg}</div>
    </div>
  );
}

