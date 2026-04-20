import { useEffect, useMemo, useState } from "react";
import "leaflet/dist/leaflet.css";

import { fetchIntel, openStream } from "./api";
import { MapView } from "./components/MapView";
import { TopBar } from "./components/TopBar";
import { UploadPanel } from "./components/UploadPanel";
import "./App.css";

function toISOIfLocal(dtLocal) {
  if (!dtLocal) return "";
  const d = new Date(dtLocal);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

export default function App() {
  const [items, setItems] = useState([]);
  const [bbox, setBbox] = useState(null);
  const [sourceTypes, setSourceTypes] = useState(["OSINT", "HUMINT", "IMINT"]);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const [status, setStatus] = useState("Ready");

  const query = useMemo(
    () => ({
      bbox,
      sourceTypes,
      start: toISOIfLocal(start),
      end: toISOIfLocal(end),
    }),
    [bbox, sourceTypes, start, end]
  );

  async function refresh() {
    setStatus("Loading…");
    try {
      const data = await fetchIntel(query);
      setItems(data);
      setStatus(`Loaded ${data.length} items`);
    } catch (e) {
      setStatus(`Error: ${e?.message || String(e)}`);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      refresh();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.bbox, query.start, query.end, JSON.stringify(query.sourceTypes)]);

  useEffect(() => {
    const close = openStream({
      onIntelCreated: (doc) => {
        // Normalize doc to frontend shape
        const it = {
          ...doc,
          id: String(doc._id || doc.id),
          latitude: doc.latitude ?? doc.lat,
          longitude: doc.longitude ?? doc.lng,
        };
        setItems((prev) => {
          const id = it.id;
          if (!id) return prev;
          if (prev.some((x) => (x.id || x._id) === id)) return prev;
          return [it, ...prev];
        });
        setStatus("Realtime update received");
      },
    });
    return close;
  }, []);

  return (
    <div className="app">
      <TopBar
        sourceTypes={sourceTypes}
        setSourceTypes={setSourceTypes}
        start={start}
        setStart={setStart}
        end={end}
        setEnd={setEnd}
        onRefresh={refresh}
        status={status}
      />

      <div className="content">
        <div className="mapArea">
          <div className="leftRail">
            <UploadPanel onDone={refresh} />
          </div>
          <MapView items={items} onBoundsChange={setBbox} />
        </div>
      </div>

      <div className="foot">
        Tip: hover markers for popups, use source/time filters, and upload HUMINT/IMINT.
      </div>
    </div>
  );
}
