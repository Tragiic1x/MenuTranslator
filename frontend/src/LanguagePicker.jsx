import { ChevronDown } from "lucide-react";
import { LANGUAGES } from "./languages.js";

export default function LanguagePicker({ language, onChange, disabled }) {
  function handleChange(event) {
    onChange(LANGUAGES.find((option) => option.name === event.target.value));
  }

  return (
    <div className="language">
      <select
        aria-label="Translate into"
        value={language.name}
        onChange={handleChange}
        disabled={disabled}
      >
        {LANGUAGES.map((option) => (
          <option key={option.name} value={option.name}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={18} aria-hidden="true" />
    </div>
  );
}
