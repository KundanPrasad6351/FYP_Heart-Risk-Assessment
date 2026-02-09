import { useState } from "react";
import axios from "axios";
import { API_BASE } from "../config";

export interface AssessmentRequest {
  name?: string;
  height_cm: number;
  weight_kg: number;
  age: number;
  sex: number;
  cp: number;
  trestbps: number;
  chol: number;
  fbs: number;
  restecg: number;
  thalach: number;
  exang: number;
  oldpeak: number;
  slope: number;
  ca: number;
  thal: number;
}

export interface PredictionResponse {
  prediction: number;
  probability: number;
  risk_category: "Low" | "Moderate" | "High";
  bmi: number | null;
  bmi_category: string | null;
}

export function usePredict() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(payload: AssessmentRequest) {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API_BASE}/predict`, payload);
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || "Request failed");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  return { loading, data, error, submit };
}
