import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Leaf, CloudSun, BellRing, LogIn } from "lucide-react";
import Logo from "../Components/Logo";
import LangToggle from "../Components/LangToggle";

export default function Landing() {
  const navigate = useNavigate();
  const [lang, setLang] = useState("hi");

  const content = {
    hi: {
      location: "मध्य प्रदेश के किसानों के लिए",
      title: "पाले से पहले चेतावनी, फसल की बेहतर सुरक्षा।",
      description:
        "पाला अलर्ट किसानों को ठंडी रातों में पाले के संभावित खतरे के बारे में पहले से सूचित करता है, ताकि वे समय रहते अपनी फसलों की सुरक्षा कर सकें।",
      register: "नया किसान? रजिस्टर करें",
      login: "पहले से खाता है? लॉगिन करें",
      about: "पाला अलर्ट क्या है?",
      aboutText:
        "मौसम की जानकारी और आपकी फसल के आधार पर, पाला अलर्ट आपको सरल हिंदी में समय पर चेतावनी और फसल बचाने के सुझाव देता है।",
      features: [
        { title: "समय पर चेतावनी", desc: "पाले के संभावित खतरे की जानकारी पहले से पाएं।" },
        { title: "फसल के अनुसार सलाह", desc: "अपनी फसल के लिए आसान और उपयोगी सुझाव पाएं।" },
        { title: "सरल हिंदी", desc: "मौसम और खेती से जुड़ी जानकारी अपनी भाषा में समझें।" },
      ],
      footer: "किसानों की फसल सुरक्षा के लिए बनाया गया।",
    },
    en: {
      location: "Made for farmers of Madhya Pradesh",
      title: "Frost warnings before it strikes. Better crop protection.",
      description:
        "Paala Alert helps farmers stay informed about potential frost risks on cold nights, giving them time to protect their crops.",
      register: "New Farmer? Register",
      login: "Already registered? Login",
      about: "What is Paala Alert?",
      aboutText:
        "Using weather information and your crop details, Paala Alert provides timely warnings and simple crop protection suggestions in Hindi.",
      features: [
        { title: "Timely Warnings", desc: "Know about potential frost risks before they occur." },
        { title: "Crop-specific Advice", desc: "Get simple and useful suggestions for your crops." },
        { title: "Simple Language", desc: "Understand weather and farming information in your language." },
      ],
      footer: "Built to help farmers protect their crops.",
    },
  };

  const t = content[lang];
  const icons = [BellRing, Leaf, CloudSun];

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-forest-100 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo size="sm" />
          <LangToggle lang={lang} setLang={setLang} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
          <span className="rounded-full border border-forest-200 bg-white px-4 py-2 text-sm font-semibold text-forest-700">
            {t.location}
          </span>

          <h1 className="mt-7 max-w-3xl font-display text-4xl font-bold leading-tight text-forest-800 sm:text-6xl">
            {t.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink/70 sm:text-lg">
            {t.description}
          </p>

          <div className="mt-9 flex w-full max-w-md flex-col gap-3">
            <button
              onClick={() => navigate("/onboarding")}
              className="flex items-center justify-center gap-3 rounded-2xl bg-forest-600 px-8 py-4 font-display text-lg font-bold text-white shadow-lg transition hover:bg-forest-800 active:scale-95"
            >
              {t.register}
              <ArrowRight className="h-5 w-5" />
            </button>

            <button
              onClick={() => navigate("/login")}
              className="flex items-center justify-center gap-3 rounded-2xl border-2 border-forest-200 bg-white px-8 py-4 font-display text-lg font-bold text-forest-800 transition hover:bg-forest-50 active:scale-95"
            >
              <LogIn className="h-5 w-5" />
              {t.login}
            </button>
          </div>
        </section>

        <section className="pb-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-2xl font-bold text-forest-800 sm:text-3xl">
              {t.about}
            </h2>
            <p className="mt-4 leading-relaxed text-ink/70">
              {t.aboutText}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {t.features.map((feature, index) => {
              const Icon = icons[index];

              return (
                <div
                  key={feature.title}
                  className="rounded-3xl border border-forest-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-forest-800">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-ink/65">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-forest-100 bg-white py-6 text-center text-sm text-ink/50">
        © 2026 Paala Alert · {t.footer}
      </footer>
    </div>
  );
}