import React, { useMemo, useState } from "react";
import { Card } from "./components/Card";
import { InputField } from "./components/InputField";
import { NumberInput } from "./components/NumberInput";
import { Select } from "./components/Select";
import { usePredict } from "./hooks/usePredict";
import { useHistory } from "./hooks/useHistory";

const yesNo = [
  { value: 0, label: "No" },
  { value: 1, label: "Yes" },
];

const sexOptions = [
  { value: 0, label: "Female" },
  { value: 1, label: "Male" },
];

export default function App() {
  const { loading, data, error, submit } = usePredict();
  const {
    loading: historyLoading,
    records,
    fetchHistory,
    error: historyError,
  } = useHistory();

  // Default values tuned for Framingham-style inputs
  const [form, setForm] = useState({
    name: "",
    height_cm: 170,
    weight_kg: 70,
    age: 45,
    sex: 1,
    currentSmoker: 0,
    cigsPerDay: 0,
    BPMeds: 0,
    prevalentStroke: 0,
    prevalentHyp: 0,
    diabetes: 0,
    totChol: 200,
    sysBP: 120,
    diaBP: 80,
    heartRate: 75,
    glucose: 90,
    // for filtering history only (not sent to API)
    historyFilter: "",
  });

  const riskAccent = useMemo(() => {
    if (!data) return "green";
    return data.risk_category === "High"
      ? "red"
      : data.risk_category === "Moderate"
      ? "yellow"
      : "green";
  }, [data]);

  function handleChange(field: string, value: number | string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { historyFilter, ...payload } = form as any;
    submit({ ...payload, name: payload.name || undefined });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-slate-100">
      <header className="mx-auto max-w-6xl px-6 py-12 text-center space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1 text-sm font-semibold text-indigo-700">
          ❤️ Heart Health AI
        </span>
        <h1 className="text-4xl font-bold text-slate-900">
          Fast, educational risk insights
        </h1>
        <p className="text-slate-500">
          Powered by your FastAPI backend (Framingham dataset). For educational
          use only—consult medical professionals for real decisions.
        </p>
      </header>

      <main className="mx-auto flex flex-col gap-8 px-6 pb-16 max-w-6xl">
        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          {/* ================= Risk Assessment Form ================= */}
          <Card
            title="Risk Assessment"
            subtitle="Fill out the patient details and submit to the AI backend."
          >
            <form className="grid gap-4" onSubmit={handleSubmit}>
              {/* Demographics */}
              <div className="grid gap-4 md:grid-cols-2">
                <InputField label="Patient Name">
                  <input
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Optional, for history"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2"
                  />
                </InputField>
                <InputField label="Age">
                  <NumberInput
                    value={form.age}
                    min={18}
                    max={90}
                    onChange={(e) =>
                      handleChange("age", Number(e.target.value))
                    }
                  />
                </InputField>
                <InputField label="Height (cm)">
                  <NumberInput
                    value={form.height_cm}
                    min={100}
                    max={250}
                    onChange={(e) =>
                      handleChange("height_cm", Number(e.target.value))
                    }
                  />
                </InputField>
                <InputField label="Weight (kg)">
                  <NumberInput
                    value={form.weight_kg}
                    min={30}
                    max={200}
                    step={0.5}
                    onChange={(e) =>
                      handleChange("weight_kg", Number(e.target.value))
                    }
                  />
                </InputField>
              </div>

              {/* Risk Factors */}
              <div className="grid gap-4 md:grid-cols-3">
                <InputField label="Sex">
                  <Select
                    value={form.sex}
                    onChange={(e) =>
                      handleChange("sex", Number(e.target.value))
                    }
                    options={sexOptions}
                  />
                </InputField>

                <InputField label="Current Smoker">
                  <Select
                    value={form.currentSmoker}
                    onChange={(e) =>
                      handleChange("currentSmoker", Number(e.target.value))
                    }
                    options={yesNo}
                  />
                </InputField>

                <InputField label="Cigarettes per Day">
                  <NumberInput
                    value={form.cigsPerDay}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(e) =>
                      handleChange("cigsPerDay", Number(e.target.value))
                    }
                  />
                </InputField>

                <InputField label="On BP Medication (BPMeds)">
                  <Select
                    value={form.BPMeds}
                    onChange={(e) =>
                      handleChange("BPMeds", Number(e.target.value))
                    }
                    options={yesNo}
                  />
                </InputField>

                <InputField label="Prevalent Stroke">
                  <Select
                    value={form.prevalentStroke}
                    onChange={(e) =>
                      handleChange("prevalentStroke", Number(e.target.value))
                    }
                    options={yesNo}
                  />
                </InputField>

                <InputField label="Prevalent Hypertension">
                  <Select
                    value={form.prevalentHyp}
                    onChange={(e) =>
                      handleChange("prevalentHyp", Number(e.target.value))
                    }
                    options={yesNo}
                  />
                </InputField>

                <InputField label="Diabetes">
                  <Select
                    value={form.diabetes}
                    onChange={(e) =>
                      handleChange("diabetes", Number(e.target.value))
                    }
                    options={yesNo}
                  />
                </InputField>
              </div>

              {/* Clinical Measurements */}
              <div className="grid gap-4 md:grid-cols-3">
                <InputField label="Total Cholesterol (mg/dL)">
                  <NumberInput
                    value={form.totChol}
                    min={100}
                    max={700}
                    onChange={(e) =>
                      handleChange("totChol", Number(e.target.value))
                    }
                  />
                </InputField>

                <InputField label="Systolic BP (sysBP)">
                  <NumberInput
                    value={form.sysBP}
                    min={80}
                    max={250}
                    onChange={(e) =>
                      handleChange("sysBP", Number(e.target.value))
                    }
                  />
                </InputField>

                <InputField label="Diastolic BP (diaBP)">
                  <NumberInput
                    value={form.diaBP}
                    min={40}
                    max={150}
                    onChange={(e) =>
                      handleChange("diaBP", Number(e.target.value))
                    }
                  />
                </InputField>

                <InputField label="Heart Rate (bpm)">
                  <NumberInput
                    value={form.heartRate}
                    min={40}
                    max={220}
                    onChange={(e) =>
                      handleChange("heartRate", Number(e.target.value))
                    }
                  />
                </InputField>

                <InputField label="Fasting Glucose (mg/dL)">
                  <NumberInput
                    value={form.glucose}
                    min={40}
                    max={400}
                    onChange={(e) =>
                      handleChange("glucose", Number(e.target.value))
                    }
                  />
                </InputField>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 text-white font-semibold shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:bg-slate-300"
                disabled={loading}
              >
                {loading ? "Analyzing..." : "Predict 10-Year CHD Risk"}
              </button>

              {error && <p className="text-sm text-rose-500">{error}</p>}
            </form>
          </Card>

          {/* ================= Result Card ================= */}
          <Card
            title="Result"
            subtitle="AI estimation (Framingham Ten-Year CHD risk)"
            accent={riskAccent as any}
          >
            {!data ? (
              <p className="text-slate-500 text-sm">
                Submit the form to see predictions.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500">Risk Category</p>
                  <p className="text-2xl font-semibold">{data.risk_category}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">
                    Probability of 10-Year CHD
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="h-3 flex-1 rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500"
                        style={{
                          width: `${Math.min(100, data.probability * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-semibold">
                      {(data.probability * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                {data.bmi && (
                  <div className="flex gap-4 text-sm">
                    <div>
                      <p className="text-slate-500">BMI</p>
                      <p className="text-lg font-semibold">
                        {data.bmi.toFixed(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Category</p>
                      <p className="text-lg font-semibold">
                        {data.bmi_category}
                      </p>
                    </div>
                  </div>
                )}
                <p className="text-xs text-slate-400">
                  Educational use only. Always consult a licensed medical
                  professional for diagnosis or treatment.
                </p>
              </div>
            )}
          </Card>
        </section>

        {/* ================= History Section ================= */}
        <section className="grid gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">History</h2>
              <p className="text-sm text-slate-500">
                Records saved by the backend (local CSV from Framingham inputs).
              </p>
            </div>
            <div className="flex gap-3">
              <input
                placeholder="Filter by name"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2"
                onChange={(e) => handleChange("historyFilter", e.target.value)}
              />
              <button
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:border-indigo-300"
                onClick={() =>
                  fetchHistory((form as any).historyFilter || undefined)
                }
                disabled={historyLoading}
              >
                {historyLoading ? "Loading..." : "Refresh"}
              </button>
            </div>
          </div>

          {historyError && (
            <p className="text-sm text-rose-500">{historyError}</p>
          )}

          <div className="overflow-auto rounded-2xl bg-white shadow-xl">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "timestamp",
                    "name",
                    "age",
                    "sex",
                    "sysBP",
                    "totChol",
                    "heartRate",
                    "prob_heart_disease",
                    "risk_category",
                  ].map((col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left font-semibold uppercase tracking-wide text-xs"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!records.length && !historyLoading ? (
                  <tr>
                    <td
                      className="px-4 py-6 text-center text-slate-400"
                      colSpan={9}
                    >
                      No history yet. Run a prediction first.
                    </td>
                  </tr>
                ) : (
                  records.map((row: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3">{row.timestamp}</td>
                      <td className="px-4 py-3">{row.name}</td>
                      <td className="px-4 py-3">{row.age}</td>
                      <td className="px-4 py-3">
                        {row.sex === 1 ? "Male" : "Female"}
                      </td>
                      <td className="px-4 py-3">{row.sysBP}</td>
                      <td className="px-4 py-3">{row.totChol}</td>
                      <td className="px-4 py-3">{row.heartRate}</td>
                      <td className="px-4 py-3">
                        {(row.prob_heart_disease * 100).toFixed(1)}%
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            row.risk_category === "High"
                              ? "rounded-full bg-rose-100 px-2 py-1 text-rose-700 text-xs font-semibold"
                              : row.risk_category === "Moderate"
                              ? "rounded-full bg-amber-100 px-2 py-1 text-amber-700 text-xs font-semibold"
                              : "rounded-full bg-emerald-100 px-2 py-1 text-emerald-700 text-xs font-semibold"
                          }
                        >
                          {row.risk_category}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="py-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Heart Health Risk Assistant · Educational
        use only
      </footer>
    </div>
  );
}
