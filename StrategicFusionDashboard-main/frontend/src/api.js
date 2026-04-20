const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "http://localhost:8080";

export async function fetchIntel({ bbox, sourceTypes, start, end }) {
  const params = new URLSearchParams();
  // backend supports only one source_type; fetch multiple by multiple requests client-side
  const types = sourceTypes?.length ? sourceTypes : ["OSINT", "HUMINT", "IMINT"];

  const requests = types.map(async (t) => {
    const p = new URLSearchParams(params);
    p.set("source_type", t);
    if (start) p.set("start", start);
    if (end) p.set("end", end);
    if (bbox) p.set("bbox", bbox.join(","));
    p.set("limit", "20000");
    const r = await fetch(`${API_BASE_URL}/api/intel?${p.toString()}`);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    return data.items || [];
  });

  const all = (await Promise.all(requests)).flat();
  // Deduplicate by _id
  const seen = new Set();
  const dedup = [];
  for (const it of all) {
    const id = it.id || it._id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    dedup.push(it);
  }
  return dedup;
}

export function openStream({ onIntelCreated }) {
  const es = new EventSource(`${API_BASE_URL}/api/stream`);
  es.addEventListener("intel.created", (evt) => {
    try {
      const doc = JSON.parse(evt.data);
      onIntelCreated?.(doc);
    } catch {
      // ignore
    }
  });
  return () => es.close();
}

export async function ingestJson(items) {
  const r = await fetch(`${API_BASE_URL}/api/ingest/json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(items),
  });
  if (!r.ok) throw new Error(await r.text());
  return await r.json();
}

export async function ingestFile({ file, source_type }) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("source_type", source_type);
  const r = await fetch(`${API_BASE_URL}/api/ingest/file`, { method: "POST", body: fd });
  if (!r.ok) throw new Error(await r.text());
  return await r.json();
}

export async function ingestImage({ file, latitude, longitude, timestamp, metadata }) {
  const fd = new FormData();
  fd.append("image", file);
  fd.append("latitude", String(latitude));
  fd.append("longitude", String(longitude));
  if (timestamp) fd.append("timestamp", timestamp);
  if (metadata) fd.append("metadata", JSON.stringify(metadata));
  const r = await fetch(`${API_BASE_URL}/api/ingest/image`, { method: "POST", body: fd });
  if (!r.ok) throw new Error(await r.text());
  return await r.json();
}

