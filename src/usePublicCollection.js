import { useEffect, useMemo, useState } from "react";
import { firebaseEnabled, watchCollection } from "./firebase";

export default function usePublicCollection(collectionName, fallback = []) {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(firebaseEnabled);

  useEffect(() => {
    if (!firebaseEnabled) return undefined;
    return watchCollection(collectionName, (items) => {
      setRecords(items);
      setError("");
      setLoading(false);
    }, (loadError) => {
      setError(loadError instanceof Error ? loadError.message : "Unable to load public content.");
      setLoading(false);
    });
  }, [collectionName]);

  const data = useMemo(() => {
    if (!records.length) return fallback;
    const recordsById = new Map(records.map((record) => {
      if (collectionName !== "events") return [record.id, record];
      const eventDate = record.eventDate || record.dateISO;
      if (typeof eventDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return [record.id, record];
      const past = new Date(`${eventDate}T23:59:59`) < new Date();
      return [record.id, { ...record, status: past ? "past" : "upcoming" }];
    }));
    const merged = fallback.map((item) => recordsById.get(item.id) ? { ...item, ...recordsById.get(item.id) } : item);
    const fallbackIds = new Set(fallback.map((item) => item.id));
    const data = [...merged, ...records.filter((item) => !fallbackIds.has(item.id))];
    return collectionName === "teamMembers"
      ? data
      : data.filter((item) => item.published !== false);
  }, [collectionName, fallback, records]);

  return { data, error, loading };
}
