
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  MapPin,
  UserRound,
  Thermometer,
  Droplets,
  Cloud,
  Wind,
  RefreshCw,
  ChevronRight,
  MessageSquareWarning,
  Sprout,
  AlertTriangle,
} from "lucide-react";

import { fetchMPDistricts } from "../Services/LocationServices";
import {
  getWeather,
  calculateRisk,
  generateAdvisory,
} from "../Services/weatherService";
import { generateAudio } from "../Services/audioService";
const CROP_INFO = {
  wheat: { en: "Wheat", hi: "गेहूँ", emoji: "🌾" },
  gram: { en: "Gram", hi: "चना", emoji: "🫘" },
  peas: { en: "Peas", hi: "मटर", emoji: "🫛" },
  potato: { en: "Potato", hi: "आलू", emoji: "🥔" },
  mustard: { en: "Mustard", hi: "सरसों", emoji: "🌼" },
  other: { en: "Other", hi: "अन्य", emoji: "🌱" },
};

const RISK_STYLES = {
  LOW: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    dot: "bg-green-500",
    en: "Low Risk",
    hi: "कम जोखिम",
  },
  WATCH: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    border: "border-yellow-200",
    dot: "bg-yellow-500",
    en: "Watch",
    hi: "निगरानी रखें",
  },
  MODERATE: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
    en: "Moderate Risk",
    hi: "मध्यम जोखिम",
  },
  HIGH: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
    en: "High Risk",
    hi: "अधिक जोखिम",
  },
  EXTREME: {
    bg: "bg-red-100",
    text: "text-red-800",
    border: "border-red-300",
    dot: "bg-red-700",
    en: "Extreme Risk",
    hi: "अत्यधिक जोखिम",
  },
  UNKNOWN: {
    bg: "bg-gray-100",
    text: "text-gray-700",
    border: "border-gray-200",
    dot: "bg-gray-500",
    en: "Unknown",
    hi: "अज्ञात",
  },
};

function getCropInfo(cropId) {
  return CROP_INFO[cropId] || {
    en: cropId,
    hi: cropId,
    emoji: "🌱",
  };
}

function getHourlyValue(hourly, key, index) {
  const value = hourly?.[key]?.[index];
  return typeof value === "number" ? value : null;
}

function getMinimumHour(weather, assessment) {
  const hourly = weather?.hourly;
  const temperatures = hourly?.temperature_2m || [];

  if (!temperatures.length) return null;

  const minimum = assessment?.minimum?.assessedMinC;

  let index = -1;

  if (typeof minimum === "number") {
    index = temperatures.findIndex((value) => value === minimum);
  }

  if (index < 0) {
    const valid = temperatures
      .map((value, i) => ({ value, i }))
      .filter((item) => typeof item.value === "number");

    if (!valid.length) return null;

    index = valid.reduce(
      (lowest, item) =>
        item.value < lowest.value ? item : lowest
    ).i;
  }

  return {
    temperatureC: getHourlyValue(hourly, "temperature_2m", index),
    humidityPercent: getHourlyValue(hourly, "relative_humidity_2m", index),
    cloudCoverPercent: getHourlyValue(hourly, "cloud_cover", index),
    windSpeedKmh: getHourlyValue(hourly, "wind_speed_10m", index),
    time: hourly.time?.[index] || null,
  };
}

function formatTime(value, lang) {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}

function MetricCard({ icon: Icon, label, value, unit }) {
  return (
    <div className="rounded-2xl bg-surface p-4">
      <div className="flex items-center gap-2 text-ink/50">
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="mt-2 font-display text-2xl font-bold text-forest-800">
        {value == null ? "--" : value}
        {value != null && unit && (
          <span className="ml-1 text-sm">{unit}</span>
        )}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const [farmer, setFarmer] = useState(null);
  const [lang, setLang] = useState("hi");

  const [weatherData, setWeatherData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [advisoryData, setAdvisoryData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);
  const [expandedCrop, setExpandedCrop] = useState(null);
 
  const [audioUrl, setAudioUrl] = useState("");
const [audioLoading, setAudioLoading] = useState(false);
const [audioError, setAudioError] = useState("");
  useEffect(() => {
    try {
      const savedFarmer = sessionStorage.getItem("paalaFarmer");

      if (!savedFarmer) {
        setError("Farmer registration details were not found. Please register again.");
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(savedFarmer);

      if (!parsed.village || !parsed.district || !Array.isArray(parsed.crops)) {
        throw new Error("Your saved farmer profile is incomplete.");
      }

      setFarmer(parsed);
      setLang(parsed.lang || "hi");
    } catch (err) {
      setError(err.message || "Unable to read farmer details.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!farmer) return;

    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError("");
      setWeatherData(null);
      setRiskData(null);
      setAdvisoryData(null);

      try {
        // Resolve saved district ID to its English name.
        const districts = await fetchMPDistricts();

        const selectedDistrict = districts.find(
          (district) => district.id === farmer.district
        );

        if (!selectedDistrict) {
          throw new Error("Could not resolve your registered district.");
        }

        // 1. Get actual village weather.
        const weather = await getWeather(
          farmer.village,
          selectedDistrict.name_en
        );

        if (cancelled) return;
        setWeatherData(weather);

        // 2. Calculate frost risk using the existing Lambda.
        const assessment = await calculateRisk(weather);

        if (cancelled) return;
        setRiskData(assessment);

        // 3. Convert registered crop IDs to readable names.
        const registeredCrops = farmer.crops.map((cropId) => ({
          id: cropId,
          name: getCropInfo(cropId).en,
        }));

        if (!registeredCrops.length) {
          throw new Error("No registered crops were found.");
        }

        // 4. Generate advisory for exactly the registered crops.
        const advisory = await generateAdvisory(
          weather.location,
          assessment,
          registeredCrops
        );

        if (cancelled) return;
        setAdvisoryData(advisory);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (!cancelled) {
          setError(err.message || "Unable to load your farm report.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [farmer, refreshCount]);

  const currentRisk =
    riskData?.meteorologicalRisk?.level?.toUpperCase() || "UNKNOWN";

  const riskStyle = RISK_STYLES[currentRisk] || RISK_STYLES.UNKNOWN;

  const minimumHour = useMemo(
    () => getMinimumHour(weatherData, riskData),
    [weatherData, riskData]
  );

  const advisories = advisoryData?.advisory?.advisories || [];

  const labels = {
    greeting: lang === "hi" ? "नमस्ते" : "Namaste",
    location: lang === "hi" ? "आपका खेत" : "Your farm",
    frostRisk: lang === "hi" ? "आज रात का पाला जोखिम" : "Overnight Frost Risk",
    forecast: lang === "hi" ? "गांव के मौसम के पूर्वानुमान पर आधारित" : "Based on village weather forecast",
    minimum: lang === "hi" ? "न्यूनतम तापमान" : "Minimum temperature",
    humidity: lang === "hi" ? "नमी" : "Humidity",
    cloud: lang === "hi" ? "बादल" : "Cloud cover",
    wind: lang === "hi" ? "हवा की गति" : "Wind speed",
    advisoryTitle: lang === "hi" ? "आज की कृषि सलाह" : "Today's Crop Advisory",
    cropsTitle: lang === "hi" ? "आपकी फसलें" : "Your Crops",
    refresh: lang === "hi" ? "मौसम अपडेट करें" : "Refresh weather",
    feedbackQ: lang === "hi" ? "क्या आज सुबह आपके खेत में पाला पड़ा?" : "Did frost occur in your field?",
    feedback: lang === "hi" ? "अपनी जानकारी साझा करें" : "Share your observation",
    disclaimer: lang === "hi"
      ? "यह मौसम-आधारित प्रारंभिक चेतावनी है, पाले की पुष्टि या गारंटी नहीं। स्थानीय कृषि सलाह का पालन करें।"
      : "This is an early weather-based screening alert, not confirmation or a guarantee of frost. Follow local agricultural guidance.",
  };

  if (!farmer && loading) {
    return (
      <main className="min-h-screen bg-surface p-6">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-10 w-1/2 rounded-xl bg-forest-100" />
          <div className="h-64 rounded-3xl bg-white" />
          <div className="h-40 rounded-3xl bg-white" />
        </div>
      </main>
    );
  }

  if (!farmer && error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface p-5">
        <div className="max-w-md rounded-3xl bg-white p-7 text-center shadow-card">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
          <h1 className="mt-4 text-xl font-bold text-forest-800">
            {lang === "hi" ? "किसान की जानकारी नहीं मिली" : "Farmer profile not found"}
          </h1>
          <p className="mt-2 text-sm text-ink/60">{error}</p>
          <Link
            to="/onboarding"
            className="mt-5 inline-block rounded-2xl bg-forest-600 px-6 py-3 font-bold text-white"
          >
            {lang === "hi" ? "पंजीकरण करें" : "Register"}
          </Link>
        </div>
      </main>
    );
  }

  const handleGenerateAudio = async () => {
  try {
    setAudioLoading(true);
    setAudioError("");
    setAudioUrl("");

    const advisory = advisoryData?.advisory;

    const voiceText = [
      advisory?.overallSummaryHindi,
      ...(advisory?.advisories || []).map(
        (item) => item.voiceScriptHindi
      ),
    ]
      .filter(Boolean)
      .join(" ");

    if (!voiceText.trim()) {
      throw new Error("Hindi advisory is not available.");
    }

    const result = await generateAudio(
      voiceText,
      farmer.farmerId,
      advisoryData.nightOf
    );

    setAudioUrl(result.audioUrl);
  } catch (error) {
    setAudioError(error.message);
  } finally {
    setAudioLoading(false);
  }
};

  return (
    <main className="min-h-screen bg-surface">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {/* Dashboard header */}
        <header className="mb-6 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-bold text-forest-800 sm:text-3xl">
              {labels.greeting}, {farmer?.name}!
            </h1>

            <p className="mt-1 flex items-center gap-1 text-sm font-medium text-ink/60">
              <MapPin className="h-4 w-4 shrink-0" />
              {farmer?.village}, {farmer?.district}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => setLang((previous) => previous === "hi" ? "en" : "hi")}
              className="rounded-xl border border-forest-200 bg-white px-3 py-2 text-sm font-bold text-forest-800"
              aria-label="Change language"
            >
              {lang === "hi" ? "EN" : "हिं"}
            </button>

            <Link
              to="/alerts"
              aria-label="Alerts"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-forest-200 bg-white text-forest-800 shadow-sm"
            >
              <Bell className="h-5 w-5" />
            </Link>

            <Link
              to="/profile"
              aria-label="Profile"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-forest-200 bg-white text-forest-800 shadow-sm"
            >
              <UserRound className="h-5 w-5" />
            </Link>
          </div>
        </header>

        {loading ? (
          <div className="space-y-4">
            <div className="h-72 animate-pulse rounded-3xl bg-white shadow-card" />
            <div className="h-44 animate-pulse rounded-3xl bg-white shadow-card" />
            <div className="h-40 animate-pulse rounded-3xl bg-white shadow-card" />
            <p className="text-center text-sm text-ink/50">
              {lang === "hi"
                ? "आपके खेत की मौसम रिपोर्ट तैयार हो रही है..."
                : "Preparing your farm weather report..."}
            </p>
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-100 bg-white p-6 text-center shadow-card">
            <AlertTriangle className="mx-auto h-9 w-9 text-red-500" />
            <h2 className="mt-3 font-display text-lg font-bold text-forest-800">
              {lang === "hi" ? "रिपोर्ट लोड नहीं हो सकी" : "Could not load report"}
            </h2>
            <p className="mt-2 text-sm text-red-600">{error}</p>
            <button
              onClick={() => setRefreshCount((count) => count + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-forest-600 px-5 py-3 font-bold text-white"
            >
              <RefreshCw className="h-4 w-4" />
              {lang === "hi" ? "फिर कोशिश करें" : "Try again"}
            </button>
          </div>
        ) : (
          <div className="animate-fade-up space-y-6">
            {/* Frost risk card */}
            <section>
              <div className="rounded-3xl border border-forest-100 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink/60">
                      {labels.frostRisk}
                    </p>
                    <p className="mt-1 text-xs text-ink/50">
                      {labels.forecast}
                    </p>
                  </div>

                  <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${riskStyle.bg} ${riskStyle.text} ${riskStyle.border}`}>
                    <span className={`h-2 w-2 rounded-full ${riskStyle.dot}`} />
                    {lang === "hi" ? riskStyle.hi : riskStyle.en}
                  </span>
                </div>

                <div className="mt-6">
                  <p className="font-display text-5xl font-bold text-forest-800">
                    {riskData?.minimum?.assessedMinC ?? "--"}
                    {riskData?.minimum?.assessedMinC != null ? "°C" : ""}
                  </p>
                  <p className="mt-2 text-xs text-ink/50">
                    {labels.minimum}
                    {riskData?.minimum?.approximateTime
                      ? ` · ${formatTime(riskData.minimum.approximateTime, lang)}`
                      : ""}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <MetricCard
                    icon={Thermometer}
                    label={lang === "hi" ? "न्यूनतम तापमान" : "Minimum temperature"}
                    value={minimumHour?.temperatureC}
                    unit="°C"
                  />
                  <MetricCard
                    icon={Droplets}
                    label={labels.humidity}
                    value={minimumHour?.humidityPercent}
                    unit="%"
                  />
                  <MetricCard
                    icon={Cloud}
                    label={labels.cloud}
                    value={minimumHour?.cloudCoverPercent}
                    unit="%"
                  />
                  <MetricCard
                    icon={Wind}
                    label={labels.wind}
                    value={minimumHour?.windSpeedKmh}
                    unit="km/h"
                  />
                </div>
                 
                <div className="mt-4 rounded-2xl bg-forest-50 p-4">
                  <p className="text-sm font-semibold leading-relaxed text-forest-800">
                    {riskData?.guidance?.message ||
                      riskData?.guidance?.summary ||
                      riskData?.meteorologicalRisk?.rule ||
                      (lang === "hi"
                        ? "मौसम आकलन उपलब्ध है। पूरी रिपोर्ट में जोखिम का कारण देखें।"
                        : "Weather assessment is available. Review the report for its risk explanation.")}
                  </p>
                </div>

                <button
                  onClick={() => setRefreshCount((count) => count + 1)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-forest-200 bg-white py-3 text-sm font-bold text-forest-800 transition hover:bg-forest-50"
                >
                  <RefreshCw className="h-4 w-4" />
                  {labels.refresh}
                </button>
              </div>
            </section>

            {/* Crop advisories from Groq */}
            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-forest-800">
                {labels.advisoryTitle}
              </h2>
            <div className="mt-4 rounded-2xl  bg-white p-4  sm:p-5 mb-2">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"
      >
        🔊
      </span>
      <div>
        <h3 className="text-base font-semibold text-stone-900">
          सुनें आज की फसल सलाह
        </h3>
        <p className="text-xs text-stone-600">
          {audioUrl
            ? "हिंदी ऑडियो तैयार है — नीचे से चलाएं"
            : "ऑडियो बनाने के लिए बटन दबाएं"}
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={handleGenerateAudio}
      disabled={audioLoading}
      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {audioLoading ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
          />
          <span>Audio तैयार हो रहा है...</span>
        </>
      ) : (
        <span>{audioUrl ? "↻ दोबारा बनाएं" : "Listen in Hindi"}</span>
      )}
    </button>
  </div>

  {audioUrl && (
    <div className="mt-4 rounded-xl  bg-white p-2">
      <audio
        className="block h-10 w-full"
        controls
        preload="metadata"
        src={audioUrl}
      />
    </div>
  )}

  {audioError && (
    <div
      role="alert"
      className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      <span aria-hidden="true">⚠️</span>
      <span>{audioError}</span>
    </div>
  )}
</div>

              <div className="space-y-3">
                {advisories.map((item) => {
                  const crop = farmer.crops.find(
                    (cropId) =>
                      getCropInfo(cropId).en.toLowerCase() ===
                      item.cropName.toLowerCase()
                  );

                  const cropInfo = crop ? getCropInfo(crop) : {
                    en: item.cropName,
                    hi: item.cropName,
                    emoji: "🌱",
                  };

                  const itemRisk =
                    RISK_STYLES[item.riskLevel] || RISK_STYLES.UNKNOWN;

                  const expanded = expandedCrop === item.cropName;

                  return (
                    <article
                      key={item.cropName}
                      className="rounded-3xl bg-white p-5 shadow-card"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCrop(expanded ? null : item.cropName)
                        }
                        className="flex w-full items-center justify-between gap-3 text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-2xl">
                            {cropInfo.emoji}
                          </div>

                          <div>
                            <p className="font-display font-bold text-ink">
                              {lang === "hi" ? cropInfo.hi : cropInfo.en}
                            </p>
                            <span className={`mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${itemRisk.bg} ${itemRisk.text} ${itemRisk.border}`}>
                              {lang === "hi" ? itemRisk.hi : itemRisk.en}
                            </span>
                          </div>
                          
                        </div>

                        <ChevronRight
                          className={`h-5 w-5 text-ink/40 transition ${expanded ? "rotate-90" : ""}`}
                        />
                      </button>

                      <p className="mt-4 text-sm leading-relaxed text-ink/80">
                        {lang === "hi"
                          ? item.explanationHindi
                          : item.explanationEnglish}
                      </p>

                      {expanded && (
                        <div className="mt-4 space-y-3 border-t border-forest-100 pt-4">
                          <h3 className="font-bold text-forest-800">
                            {lang === "hi" ? "सलाह" : "Advisory"}
                          </h3>

                          <p className="text-sm leading-relaxed text-ink/80">
                            {lang === "hi"
                              ? item.voiceScriptHindi
                              : item.voiceScriptEnglish}
                          </p>

                          {(lang === "hi"
                            ? item.precautionsHindi
                            : item.precautionsEnglish
                          )?.length > 0 && (
                            <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">
                              {(lang === "hi"
                                ? item.precautionsHindi
                                : item.precautionsEnglish
                              ).map((precaution, index) => (
                                <li key={index}>{precaution}</li>
                              ))}
                            </ul>
                          )}

                          {item.guidanceLimitations && (
                            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                              {item.guidanceLimitations}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>

              {advisoryData?.advisory?.disclaimer && (
                <p className="mt-3 text-xs leading-relaxed text-ink/50">
                  {advisoryData.advisory.disclaimer}
                </p>
              )}
            </section>

            {/* Registered crops */}
            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-forest-800">
                {labels.cropsTitle}
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                {farmer.crops.map((cropId) => {
                  const crop = getCropInfo(cropId);

                  return (
                    <div
                      key={cropId}
                      className="flex items-center justify-between gap-3 rounded-3xl bg-white p-5 shadow-card"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-2xl">
                          {crop.emoji}
                        </div>
                        <p className="font-display text-base font-bold text-ink">
                          {lang === "hi" ? crop.hi : crop.en}
                        </p>
                      </div>
                      <Sprout className="h-5 w-5 text-forest-600" />
                    </div>
                  );
                })}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-ink/50">
                {lang === "hi"
                  ? "दिखाई गई फसलें आपके पंजीकरण के समय चुनी गई फसलें हैं। गांव-स्तरीय मौसम जोखिम सभी फसलों के लिए समान हो सकता है।"
                  : "These are the crops selected during registration. Village-level meteorological risk may be the same across crops."}
              </p>
            </section>

            {/* Farmer feedback */}
            <Link
              to="/feedback"
              className="flex items-center gap-3.5 rounded-3xl bg-forest-800 p-5 shadow-card transition hover:shadow-lifted"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-amber-400">
                <MessageSquareWarning className="h-6 w-6" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-bold text-white">
                  {labels.feedbackQ}
                </p>
                <p className="mt-0.5 text-xs text-white/60">
                  {labels.feedback}
                </p>
              </div>

              <ChevronRight className="h-5 w-5 shrink-0 text-white/50" />
            </Link>

            <p className="text-center text-xs leading-relaxed text-ink/50">
              {labels.disclaimer}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
