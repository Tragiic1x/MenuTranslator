import { useEffect, useState } from "react";
import { translateMenu } from "./api.js";
import DishCard from "./DishCard.jsx";
import { LANGUAGES, loadLanguage, saveLanguage } from "./languages.js";
import { shrinkPhoto } from "./shrinkPhoto.js";

export default function App() {
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [dishes, setDishes] = useState([]);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState(loadLanguage);

  // Free the old preview's memory when the photo changes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function choosePhoto(event) {
    const file = event.target.files[0];
    event.target.value = ""; // lets you pick the same photo again
    if (!file) return;
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
    setStatus("idle");
    setDishes([]);
  }

  function chooseLanguage(event) {
    const chosen = LANGUAGES.find((option) => option.name === event.target.value);
    setLanguage(chosen);
    saveLanguage(chosen);
    // Old results are in the old language, so offer to translate again.
    setStatus("idle");
    setDishes([]);
  }

  async function translate() {
    setStatus("loading");
    try {
      setDishes(await translateMenu(await shrinkPhoto(photo), language));
      setStatus("done");
    } catch (problem) {
      setError(problem.message);
      setStatus("error");
    }
  }

  const loading = status === "loading";

  return (
    <main>
      <h1>Menu Translator</h1>
      <p className="intro">Take a photo of a menu to see each dish translated and explained.</p>

      <label className="language">
        Translate into
        <select value={language.name} onChange={chooseLanguage} disabled={loading}>
          {LANGUAGES.map((option) => (
            <option key={option.name} value={option.name}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {previewUrl && <img className="preview" src={previewUrl} alt="Your menu" />}

      <label className={`button ${photo ? "secondary" : ""}`} aria-disabled={loading}>
        {photo ? "Choose a different photo" : "Take or choose a photo"}
        <input type="file" accept="image/*" onChange={choosePhoto} disabled={loading} />
      </label>

      {photo && status !== "done" && (
        <button className="button" onClick={translate} disabled={loading}>
          {loading ? "Reading the menu…" : "Translate menu"}
        </button>
      )}

      <div aria-live="polite">
        {loading && <p className="note">This can take up to a minute.</p>}
        {status === "error" && <p className="error">{error}</p>}
        {status === "done" && (
          <h2>
            {dishes.length === 0
              ? "No dishes found"
              : `${dishes.length} ${dishes.length === 1 ? "dish" : "dishes"}`}
          </h2>
        )}
      </div>

      {status === "done" && dishes.length > 0 && (
        <>
          <ul>
            {dishes.map((dish, index) => (
              <DishCard key={index} dish={dish} language={language} />
            ))}
          </ul>
          <p className="note">Translated by AI, so it can make mistakes.</p>
        </>
      )}

      {status !== "done" && (
        <p className="note">
          Photos are sent to Google Gemini, which may use them to improve its products.
          Only photograph the menu.
        </p>
      )}
    </main>
  );
}
