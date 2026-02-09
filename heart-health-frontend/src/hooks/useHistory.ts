import { useState } from "react";
import axios from "axios";
import { API_BASE } from "../config.ts";

export function useHistory() {
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function fetchHistory(name?: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API_BASE}/history`, {
        params: name ? { name } : undefined,
      });
      setRecords(res.data || []);
    } catch (err: any) {
      setError(
        err.response?.data?.detail || err.message || "Could not load history"
      );
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }

  return { loading, records, error, fetchHistory };
}
