export default function LangToggle({ lang, setLang }) {
  return (
    <button
      onClick={() => setLang(lang === "hi" ? "en" : "hi")}
      className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-xs font-bold text-forest-800 transition hover:border-forest-400"
    >
      {lang === "hi" ? "English" : "हिंदी"}
    </button>
  );
}