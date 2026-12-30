// name is sent to the back end. Keep in step with backend/app/schemas.py.
export const LANGUAGES = [
  { name: "English", code: "en", label: "English" },
  { name: "Arabic", code: "ar", label: "العربية" },
  { name: "Bengali", code: "bn", label: "বাংলা" },
  { name: "Chinese (Simplified)", code: "zh-Hans", label: "简体中文" },
  { name: "French", code: "fr", label: "Français" },
  { name: "German", code: "de", label: "Deutsch" },
  { name: "Hindi", code: "hi", label: "हिन्दी" },
  { name: "Italian", code: "it", label: "Italiano" },
  { name: "Japanese", code: "ja", label: "日本語" },
  { name: "Korean", code: "ko", label: "한국어" },
  { name: "Portuguese", code: "pt", label: "Português" },
  { name: "Spanish", code: "es", label: "Español" },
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
