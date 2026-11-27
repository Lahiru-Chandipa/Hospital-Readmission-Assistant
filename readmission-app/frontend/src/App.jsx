import { useEffect, useRef, useState } from "react";
import { predict, getHistory, getModelInfo } from "./api/predictionApi";
import { EMPTY_PATIENT, EXAMPLE_PATIENTS } from "./constants/patientTemplates";
import { getFormProgress } from "./utils/formProgress";
import AppHeader from "./components/layout/AppHeader";
import PatientForm from "./components/form/PatientForm";
import FormActionBar from "./components/form/FormActionBar";
import ResultPanel from "./components/prediction/ResultPanel";
import HistoryTable from "./components/prediction/HistoryTable";

export default function App() {
  const [form, setForm] = useState(EMPTY_PATIENT);
  const [submittedForm, setSubmittedForm] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [modelInfo, setModelInfo] = useState(null);
  const [online, setOnline] = useState(true);
  const [sessionPatients, setSessionPatients] = useState({});

  // Theme state: dark / light
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("app_theme") ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });

  const resultRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("app_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const setField = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    getModelInfo()
      .then((info) => {
        setModelInfo(info);
        setOnline(true);
      })
      .catch(() => setOnline(false));

    getHistory()
      .then(setHistory)
      .catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    // Check completion progress
    const progress = getFormProgress(form);
    if (!progress.isComplete) {
      setError(`Please complete all required fields before calculating risk. Missing: ${progress.missingLabels.slice(0, 3).join(", ")}${progress.missing.length > 3 ? "..." : ""}`);
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setLoading(true);
    setError("");
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

    try {
      const predResult = await predict(form);
      setResult(predResult);
      setSubmittedForm(form);
      setOnline(true);

      // Save form in session memory for easy reloading from history
      const key = form.encounter_id || predResult.encounter_id || `rec-${Date.now()}`;
      setSessionPatients((prev) => ({ ...prev, [key]: { ...form } }));

      // Fetch fresh history
      const freshHistory = await getHistory();
      setHistory(freshHistory);
    } catch (err) {
      setResult(null);
      setError(err.message || "Failed to calculate prediction");
    } finally {
      setLoading(false);
    }
  }

  function loadPatient(patient) {
    setForm(patient);
    setResult(null);
    setSubmittedForm(null);
    setError("");
  }

  function handleReloadFromHistory(key) {
    if (sessionPatients[key]) {
      loadPatient(sessionPatients[key]);
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const hasPatientInSession = (key) => Boolean(sessionPatients[key]);

  const stale = result !== null && submittedForm !== null && JSON.stringify(form) !== JSON.stringify(submittedForm);

  return (
    <>
      <AppHeader
        modelInfo={modelInfo}
        online={online}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="page">
        <div ref={resultRef} className="result-anchor">
          <ResultPanel
            loading={loading}
            error={error}
            result={result}
            stale={stale}
            modelInfo={modelInfo}
          />
        </div>

        <PatientForm
          form={form}
          onFieldChange={setField}
          onSubmit={handleSubmit}
        />

        <HistoryTable
          history={history}
          onReloadPatient={handleReloadFromHistory}
          hasPatientInSession={hasPatientInSession}
        />
      </main>

      <FormActionBar
        form={form}
        loading={loading}
        examples={EXAMPLE_PATIENTS}
        onLoadExample={loadPatient}
        onClear={() => loadPatient(EMPTY_PATIENT)}
      />
    </>
  );
}
