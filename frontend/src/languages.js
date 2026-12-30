// name is sent to the back end. Keep in step with backend/app/schemas.py.
export const LANGUAGES = [
  { name: "English", code: "en", label: "English" },
  { name: "Arabic", code: "ar", label: "العربية" },
  { name: "Bengali", code: "bn", label: "বাংলা" },
  { name: "Chinese (Simplified)", code: "zh-Hans", label: "简体中文" },
  { name: "Chinese (Traditional)", code: "zh-Hant", label: "繁體中文" },
  { name: "Dutch", code: "nl", label: "Nederlands" },
  { name: "Filipino", code: "fil", label: "Filipino" },
  { name: "French", code: "fr", label: "Français" },
  { name: "German", code: "de", label: "Deutsch" },
  { name: "Greek", code: "el", label: "Ελληνικά" },
  { name: "Gujarati", code: "gu", label: "ગુજરાતી" },
  { name: "Hebrew", code: "he", label: "עברית" },
  { name: "Hindi", code: "hi", label: "हिन्दी" },
  { name: "Indonesian", code: "id", label: "Bahasa Indonesia" },
  { name: "Italian", code: "it", label: "Italiano" },
  { name: "Japanese", code: "ja", label: "日本語" },
  { name: "Korean", code: "ko", label: "한국어" },
  { name: "Malay", code: "ms", label: "Bahasa Melayu" },
  { name: "Persian", code: "fa", label: "فارسی" },
  { name: "Polish", code: "pl", label: "Polski" },
  { name: "Portuguese", code: "pt", label: "Português" },
  { name: "Punjabi", code: "pa", label: "ਪੰਜਾਬੀ" },
  { name: "Romanian", code: "ro", label: "Română" },
  { name: "Russian", code: "ru", label: "Русский" },
  { name: "Spanish", code: "es", label: "Español" },
  { name: "Swahili", code: "sw", label: "Kiswahili" },
  { name: "Swedish", code: "sv", label: "Svenska" },
  { name: "Tamil", code: "ta", label: "தமிழ்" },
  { name: "Thai", code: "th", label: "ไทย" },
  { name: "Turkish", code: "tr", label: "Türkçe" },
  { name: "Ukrainian", code: "uk", label: "Українська" },
  { name: "Urdu", code: "ur", label: "اردو" },
  { name: "Vietnamese", code: "vi", label: "Tiếng Việt" },
];

const STORAGE_KEY = "menu-language";

// Remember the choice, so you do not have to pick it at every restaurant.
export function loadLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.find((language) => language.name === saved) ?? LANGUAGES[0];
  } catch {
    return LANGUAGES[0]; // storage can be blocked by the browser
  }
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(STORAGE_KEY, language.name);
  } catch {
    // The app still works, it just will not remember.
  }
}
