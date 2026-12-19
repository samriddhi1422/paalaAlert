
import { useEffect, useState} from "react";
import { getFarmerAlerts } from "../Services/alertService";
import { ArrowLeft, History, Volume2, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Alerts() {
  const navigate = useNavigate();

  const farmer = JSON.parse(
    sessionStorage.getItem("paalaFarmer") || "null"
  );

  const lang = farmer?.lang || "en";

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAlerts() {
      if (!farmer?.farmerId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getFarmerAlerts(farmer.farmerId);

        if (!cancelled) setAlerts(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAlerts();

    return () => {
      cancelled = true;
    };
  }, [farmer?.farmerId]);

  const getRiskStyle = (level) => {
    switch (level?.toUpperCase()) {
      case "HIGH":
        return "bg-red-100 text-red-700";
      case "MODERATE":
        return "bg-amber-100 text-amber-700";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      lang === "hi" ? "hi-IN" : "en-IN",
      { day: "numeric", month: "short", year: "numeric" }
    );
  };
  return (
    <div className="min-h-screen bg-[#f7f8f2] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <button
  onClick={() => navigate("/dashboard")}
  className="mb-5 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-forest-700 hover:bg-forest-100 transition"
>
  <ArrowLeft size={18} />
  {lang === "hi" ? "वापस जाएं" : "Back to Dashboard"}
</button>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-forest-800 sm:text-3xl">
            {lang === "hi" ? "अलर्ट इतिहास" : "Alert History"}
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            {lang === "hi"
              ? "आपके पिछले मौसम और फसल अलर्ट"
              : "Your previous weather and crop alerts"}
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-3xl bg-white shadow-card"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-red-50 p-5 text-center text-red-700">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="mt-3 block w-full font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : !farmer ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-card">
            <Bell className="mx-auto mb-3 h-8 w-8 text-forest-600" />
            Please register to view your alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-card">
            <Bell className="mx-auto mb-3 h-8 w-8 text-forest-600" />
            <h3 className="font-bold text-forest-800">
              {lang === "hi" ? "अभी कोई अलर्ट नहीं" : "No alerts yet"}
            </h3>
            <p className="mt-1 text-sm text-ink/55">
              {lang === "hi"
                ? "नए अलर्ट यहाँ दिखाई देंगे।"
                : "Your generated alerts will appear here."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => {
              const risk = alert.assessment?.meteorologicalRisk?.level;
              const advisory = alert.advisory;

              return (
                <div
                  key={alert.alertId}
                  className="rounded-3xl bg-white p-5 shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 font-display font-bold text-ink">
                        <History className="h-4 w-4 text-ink/40" />
                        {formatDate(alert.nightOf)}
                      </p>

                      <p className="mt-1 text-xs text-ink/55">
                        {alert.village}, {alert.district}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${getRiskStyle(risk)}`}
                    >
                      {risk || "UNKNOWN"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-ink/80">
                    {lang === "hi"
                      ? advisory?.overallSummaryHindi
                      : advisory?.overallSummaryEnglish}
                  </p>

                  {advisory?.advisories?.map((crop, index) => (
                    <div
                      key={`${crop.cropName}-${index}`}
                      className="mt-3 rounded-xl bg-forest-50 p-3"
                    >
                      <p className="text-sm font-bold text-forest-800">
                        {crop.cropName}
                      </p>

                      <p className="mt-1 text-sm text-ink/70">
                        {lang === "hi"
                          ? crop.explanationHindi
                          : crop.explanationEnglish}
                      </p>
                    </div>
                  ))}

                  {alert.audioKey && (
                    <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-forest-700">
                      <Volume2 className="h-4 w-4" />
                      {lang === "hi"
                        ? "ऑडियो सलाह उपलब्ध"
                        : "Audio advisory available"}
                    </div>
                  )}

                  <p className="mt-3 text-[10px] text-ink/40">
                    {lang === "hi"
                      ? "यह मौसम पूर्वानुमान पर आधारित है, वास्तविक माप नहीं।"
                      : "Based on weather forecast, not an actual field measurement."}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
