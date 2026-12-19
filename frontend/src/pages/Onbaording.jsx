
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMPDistricts } from "../Services/LocationServices";
import { registerFarmer } from "../Services/farmerService";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  UserRound,
  Sprout,
  BellRing,
} from "lucide-react";

import Logo from "../components/Logo";
import LangToggle from "../components/LangToggle";
const crops = [
  { id: "wheat", en: "Wheat", hi: "गेहूँ", emoji: "🌾" },
  { id: "gram", en: "Gram", hi: "चना", emoji: "🫘" },
  { id: "peas", en: "Peas", hi: "मटर", emoji: "🫛" },
  { id: "potato", en: "Potato", hi: "आलू", emoji: "🥔" },
  { id: "mustard", en: "Mustard", hi: "सरसों", emoji: "🌼" },
  { id: "other", en: "Other", hi: "अन्य", emoji: "🌱" },
];

export default function Onboarding() {
  const navigate = useNavigate();
const [saving, setSaving] = useState(false);

  const [districts, setDistricts] = useState([]);
  const [loadingDistricts, setLoadingDistricts] = useState(true);
  const [locationError, setLocationError] = useState("");

  const [lang, setLang] = useState("hi");
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    village: "",
    district: "",
    state: "IN26",
    crops: [],
    alertTime: "evening",
    password: "",
confirmPassword: ""
  });

  // Load Madhya Pradesh districts
  useEffect(() => {
    async function loadDistricts() {
      try {
        const data = await fetchMPDistricts();

        if (!Array.isArray(data)) {
          throw new Error("District API did not return an array");
        }

        setDistricts(data);
      } catch (error) {
        console.error("District loading error:", error);
        setLocationError(
          "Unable to load districts. Please refresh and try again."
        );
      } finally {
        setLoadingDistricts(false);
      }
    }

    loadDistricts();
  }, []);

  const content = {
    hi: {
      heading: [
        "किसान की जानकारी",
        "अपनी फसल चुनें",
        "अलर्ट की पसंद",
      ],
      subtitle:
        "आपकी जानकारी से आपको सही चेतावनी देने में मदद मिलेगी।",
      name: "पूरा नाम",
      mobile: "मोबाइल नंबर",
      village: "गाँव का नाम",
      district: "जिला",
      chooseDistrict: "जिला चुनें",
      crops: "आप कौन सी फसल उगाते हैं?",
      cropHint: "एक या एक से अधिक फसलें चुनें।",
      alertTime: "आप अलर्ट कब पाना चाहते हैं?",
      evening: "शाम को",
      morning: "सुबह",
      both: "दोनों समय",
      next: "आगे बढ़ें",
      back: "पीछे",
      finish: "आगे बढ़ें",
      required: "कृपया सभी जरूरी जानकारी भरें।",
      mobileError: "10 अंकों का मोबाइल नंबर दर्ज करें।",
      cropError: "कम से कम एक फसल चुनें।",
    },

    en: {
      heading: [
        "Farmer Details",
        "Select Your Crops",
        "Alert Preferences",
      ],
      subtitle:
        "Your details will help us provide relevant frost warnings.",
      name: "Full Name",
      mobile: "Mobile Number",
      village: "Village Name",
      district: "District",
      chooseDistrict: "Choose district",
      crops: "Which crops do you grow?",
      cropHint: "Select one or more crops.",
      alertTime: "When would you like to receive alerts?",
      evening: "Evening",
      morning: "Morning",
      both: "Both",
      next: "Continue",
      back: "Back",
      finish: "Continue",
      required: "Please fill in all required details.",
      mobileError: "Enter a valid 10-digit mobile number.",
      cropError: "Please select at least one crop.",
    },
  };

  const t = content[lang];

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Select or deselect crops
  const toggleCrop = (id) => {
    update(
      "crops",
      form.crops.includes(id)
        ? form.crops.filter((crop) => crop !== id)
        : [...form.crops, id]
    );
  };

  // Next step validation
  
const next = async () => {
  setError("");

  if (step === 0) {
    if (
      !form.name.trim() ||
      !form.mobile ||
      !form.village.trim() ||
      !form.district
    ) {
      setError(t.required);
      return;
    }

    if (!/^\d{10}$/.test(form.mobile)) {
      setError(t.mobileError);
      return;
    }
    if (form.password.length < 8) {
  setError("Password must be at least 8 characters.");
  return;
}

if (form.password !== form.confirmPassword) {
  setError("Passwords do not match.");
  return;
}
  }

  if (step === 1 && form.crops.length === 0) {
    setError(t.cropError);
    return;
  }

  if (step < 2) {
    setStep((prev) => prev + 1);
    return;
  }

  try {
    setSaving(true);

    const result = await registerFarmer({
      ...form,
    });

    sessionStorage.setItem(
      "paalaFarmer",
      JSON.stringify({
        ...form,
        farmerId: result.farmerId,
        lang,
      })
    );

    navigate("/dashboard");
  } catch (error) {
    console.error("Registration failed:", error);
    setError(
      error.message || "Registration failed. Please try again."
    );
  } finally {
    setSaving(false);
  }
};


  const steps = [
    { icon: UserRound, label: t.heading[0] },
    { icon: Sprout, label: t.heading[1] },
    { icon: BellRing, label: t.heading[2] },
  ];

  const inputClass =
    "w-full rounded-2xl border border-forest-200 bg-white px-4 py-3.5 text-ink outline-none transition focus:border-forest-600 focus:ring-2 focus:ring-forest-600/15";

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="border-b border-forest-100 bg-surface/90">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-5 py-4">
          <Logo size="sm" />
          <LangToggle lang={lang} setLang={setLang} />
        </div>
      </header>

      <main className="mx-auto max-w-xl px-5 py-10">
        {/* Page heading */}
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold text-forest-800">
            {lang === "hi" ? "अपना खेत जोड़ें" : "Register Your Farm"}
          </h1>

          <p className="mt-2 text-sm text-ink/60">
            {t.subtitle}
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map(({ icon: Icon, label }, i) => (
              <div
                key={label}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                    i <= step
                      ? "bg-forest-800 text-white"
                      : "bg-white text-ink/30"
                  }`}
                >
                  {i < step ? (
                    <Check size={20} />
                  ) : (
                    <Icon size={20} />
                  )}
                </div>

                <span
                  className={`text-center text-xs font-semibold ${
                    i <= step
                      ? "text-forest-800"
                      : "text-ink/40"
                  }`}
                >
                  {label}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 h-2 rounded-full bg-forest-100">
            <div
              className="h-2 rounded-full bg-forest-600 transition-all"
              style={{
                width: `${((step + 1) / 3) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Form card */}
        <div className="rounded-3xl border border-forest-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-forest-800">
            {t.heading[step]}
          </h2>

          {/* STEP 1: Farmer Details */}
          {step === 0 && (
            <div className="mt-6 space-y-4">
              <label className="block text-sm font-semibold text-ink">
                {t.name}

                <input
                  className={`${inputClass} mt-2`}
                  placeholder={
                    lang === "hi"
                      ? "अपना नाम लिखें"
                      : "Enter your name"
                  }
                  value={form.name}
                  onChange={(e) =>
                    update("name", e.target.value)
                  }
                />
              </label>

              <label className="block text-sm font-semibold text-ink">
                {t.mobile}

                <input
                  className={`${inputClass} mt-2`}
                  placeholder="9876543210"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) =>
                    update(
                      "mobile",
                      e.target.value.replace(/\D/g, "")
                    )
                  }
                />
              </label>
              
<label className="block text-sm font-semibold text-ink">
  Password
  <input
    type="password"
    className={`${inputClass} mt-2`}
    value={form.password}
    onChange={(e) => update("password", e.target.value)}
    placeholder="Create password"
    autoComplete="new-password"
  />
</label>

<label className="block text-sm font-semibold text-ink">
  Confirm Password
  <input
    type="password"
    className={`${inputClass} mt-2`}
    value={form.confirmPassword}
    onChange={(e) =>
      update("confirmPassword", e.target.value)
    }
    placeholder="Confirm password"
    autoComplete="new-password"
  />
</label>

              <label className="block text-sm font-semibold text-ink">
                {lang === "hi" ? "राज्य" : "State"}

                <input
                  className={`${inputClass} mt-2 bg-surface`}
                  value={
                    lang === "hi"
                      ? "मध्य प्रदेश"
                      : "Madhya Pradesh"
                  }
                  readOnly
                />
              </label>

              <label className="block text-sm font-semibold text-ink">
                {t.district}

                <select
                  className={`${inputClass} mt-2`}
                  value={form.district}
                  disabled={
                    loadingDistricts || districts.length === 0
                  }
                  onChange={(e) =>
                    update("district", e.target.value)
                  }
                >
                  <option value="">
                    {loadingDistricts
                      ? "Loading districts..."
                      : t.chooseDistrict}
                  </option>

                  {districts.map((district) => (
                    <option
                      key={district.id}
                      value={district.id}
                    >
                      {lang === "hi"
                        ? district.name_local || district.name_en
                        : district.name_en}
                    </option>
                  ))}
                </select>

                {locationError && (
                  <span className="mt-2 block text-xs text-red-600">
                    {locationError}
                  </span>
                )}
              </label>

              <label className="block text-sm font-semibold text-ink">
                {t.village}

                <input
                  className={`${inputClass} mt-2`}
                  placeholder={
                    lang === "hi"
                      ? "गाँव का नाम लिखें"
                      : "Enter village name"
                  }
                  value={form.village}
                  onChange={(e) =>
                    update("village", e.target.value)
                  }
                />
              </label>
            </div>
          )}

          {/* STEP 2: Crop Selection */}
          {step === 1 && (
            <div className="mt-5">
              <p className="text-sm text-ink/60">
                {t.cropHint}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {crops.map((crop) => {
                  const selected = form.crops.includes(crop.id);

                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => toggleCrop(crop.id)}
                      className={`relative rounded-2xl border-2 p-5 transition ${
                        selected
                          ? "border-forest-600 bg-forest-50"
                          : "border-forest-100 bg-white"
                      }`}
                    >
                      {selected && (
                        <Check
                          className="absolute right-3 top-3 text-forest-700"
                          size={18}
                        />
                      )}

                      <div className="text-3xl">
                        {crop.emoji}
                      </div>

                      <p className="mt-2 font-bold text-forest-800">
                        {lang === "hi" ? crop.hi : crop.en}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Alert Preferences */}
          {step === 2 && (
            <div className="mt-6">
              <p className="mb-4 text-sm font-semibold text-ink">
                {t.alertTime}
              </p>

              <div className="space-y-3">
                {[
                  { id: "evening", label: t.evening },
                  { id: "morning", label: t.morning },
                  { id: "both", label: t.both },
                ].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() =>
                      update("alertTime", option.id)
                    }
                    className={`w-full rounded-2xl border-2 p-4 text-left font-semibold ${
                      form.alertTime === option.id
                        ? "border-forest-600 bg-forest-50 text-forest-800"
                        : "border-forest-100 text-ink/70"
                    }`}
                  >
                    <span className="mr-3">
                      {form.alertTime === option.id
                        ? "●"
                        : "○"}
                    </span>

                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Validation error */}
          {error && (
            <p className="mt-4 text-sm font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="mt-5 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((prev) => prev - 1);
              }}
              className="flex items-center gap-2 rounded-2xl border-2 border-forest-200 bg-white px-5 py-4 font-semibold text-forest-800"
            >
              <ArrowLeft size={18} />
              {t.back}
            </button>
          )}

         <button
  type="button"
  onClick={next}
  disabled={saving}
  className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-forest-600 px-6 py-4 font-bold text-white transition hover:bg-forest-800 disabled:opacity-60"
>
  {saving
    ? (lang === "hi" ? "सेव हो रहा है..." : "Saving...")
    : t.finish}
  <ArrowRight size={20} />
</button>
        </div>
      </main>
    </div>
  );
}
