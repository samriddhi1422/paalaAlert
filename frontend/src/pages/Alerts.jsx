
import { useEffect, useState } from "react";
import { getFarmerAlerts } from "../Services/alertService";
import {
  ArrowLeft,
  History,
  Volume2,
  Bell,
  AlertTriangle,
  Sprout,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import LangToggle from "../Components/LangToggle";

export default function Alerts() {
  const navigate = useNavigate();

  const farmer = JSON.parse(
    sessionStorage.getItem("paalaFarmer") || "null"
  );

  const [lang, setLang] = useState(farmer?.lang || "hi");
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
        setError("");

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
      case "EXTREME":
        return "bg-red-100 text-red-700";
      case "MODERATE":
        return "bg-amber-100 text-amber-700";
      case "WATCH":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-green-100 text-green-700";
    }
  };

  const riskLabel = (level) => {
    if (lang === "en") return level || "UNKNOWN";

    const labels = {
      LOW: "कम जोखिम",
      WATCH: "निगरानी रखें",
      MODERATE: "मध्यम जोखिम",
      HIGH: "अधिक जोखिम",
      EXTREME: "अत्यधिक जोखिम",
      UNKNOWN: "अज्ञात",
    };

    return labels[level?.toUpperCase()] || "अज्ञात";
  };

  const formatDate = (date) => {
    if (!date) {
      return lang === "hi" ? "तारीख उपलब्ध नहीं" : "Date unavailable";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      lang === "hi" ? "hi-IN" : "en-IN",
      { day: "numeric", month: "short", year: "numeric" }
    );
  };

  const labels = {
    title: lang === "hi" ? "अलर्ट इतिहास" : "Alert History",
    subtitle:
      lang === "hi"
        ? "आपके पिछले मौसम और फसल अलर्ट"
        : "Your previous weather and crop alerts",
    back: lang === "hi" ? "वापस जाएं" : "Back to Dashboard",
    noAlerts: lang === "hi" ? "अभी कोई अलर्ट नहीं" : "No alerts yet",
    noAlertsDescription:
      lang === "hi"
        ? "नए अलर्ट यहाँ दिखाई देंगे।"
        : "Your generated alerts will appear here.",
    register:
      lang === "hi"
        ? "अलर्ट देखने के लिए पहले पंजीकरण करें।"
        : "Please register to view your alerts.",
    listen:
      lang === "hi" ? "हिंदी में कृषि सलाह सुनें" : "Listen to Hindi advisory",
    unavailable:
      lang === "hi"
        ? "ऑडियो सलाह उपलब्ध नहीं है"
        : "Audio advisory unavailable",
    disclaimer:
      lang === "hi"
        ? "यह मौसम पूर्वानुमान पर आधारित है, वास्तविक माप नहीं।"
        : "Based on weather forecast, not an actual field measurement.",
    audioError:
      lang === "hi"
        ? "ऑडियो चलाने में समस्या हो रही है।"
        : "Unable to play audio.",
  };

  return (
    <div className="min-h-screen bg-[#f7f8f2] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-forest-700 transition hover:bg-forest-100"
          >
            <ArrowLeft size={18} />
            {labels.back}
          </button>

          <LangToggle lang={lang} setLang={setLang} />
        </div>

        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-forest-800 sm:text-3xl">
            {labels.title}
          </h1>

          <p className="mt-1 text-sm text-ink/55">
            {labels.subtitle}
          </p>
        </div>

        {/* Loading */}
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
            <AlertTriangle className="mx-auto mb-2" />
            {error}

            <button
              onClick={() => window.location.reload()}
              className="mt-3 block w-full font-semibold underline"
            >
              {lang === "hi" ? "पुनः प्रयास करें" : "Retry"}
            </button>
          </div>
        ) : !farmer ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-card">
            <Bell className="mx-auto mb-3 h-8 w-8 text-forest-600" />
            {labels.register}
          </div>
        ) : alerts.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-card">
            <Bell className="mx-auto mb-3 h-8 w-8 text-forest-600" />

            <h3 className="font-bold text-forest-800">
              {labels.noAlerts}
            </h3>

            <p className="mt-1 text-sm text-ink/55">
              {labels.noAlertsDescription}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => {
              const risk =
                alert.assessment?.meteorologicalRisk?.level;

              const advisory = alert.advisory;

              const audioUrl = alert.audioUrl;

              return (
                <article
                  key={alert.alertId}
                  className="rounded-3xl bg-white p-5 shadow-card"
                >
                  {/* Alert heading */}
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
                      {riskLabel(risk)}
                    </span>
                  </div>

                  {/* Overall advisory */}
                  <p className="mt-4 text-sm leading-relaxed text-ink/80">
                    {lang === "hi"
                      ? advisory?.overallSummaryHindi
                      : advisory?.overallSummaryEnglish}
                  </p>

                  {/* Crop advisories */}
                  {advisory?.advisories?.map((crop, index) => (
                    <div
                      key={`${crop.cropName}-${index}`}
                      className="mt-3 rounded-xl bg-forest-50 p-3"
                    >
                      <p className="flex items-center gap-2 text-sm font-bold text-forest-800">
                        <Sprout size={16} />
                        {crop.cropName}
                      </p>

                      <p className="mt-1 text-sm text-ink/70">
                        {lang === "hi"
                          ? crop.explanationHindi
                          : crop.explanationEnglish}
                      </p>
                    </div>
                  ))}

                  {/* Audio advisory */}
                  <div className="mt-4 rounded-2xl bg-forest-50 p-4">
                    {audioUrl ? (
                      <>
                        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-forest-800">
                          <Volume2 size={18} />
                          {labels.listen}
                        </div>

                        <audio
                          controls
                          preload="none"
                          className="w-full"
                          src={audioUrl}
                        >
                          Your browser does not support audio playback.
                        </audio>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-ink/55">
                        <Volume2 size={18} />
                        {labels.unavailable}
                      </div>
                    )}
                  </div>

                  {/* Disclaimer */}
                  <p className="mt-3 text-[10px] text-ink/40">
                    {labels.disclaimer}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
