import { useEffect, useState } from "react";
import { translateMenu } from "./api.js";
import DishCard from "./DishCard.jsx";
import { LANGUAGES, loadLanguage, saveLanguage } from "./languages.js";
import { shrinkPhoto } from "./shrinkPhoto.js";

// Shown instead of the dishes when the photo cannot be used.
const BAD_PHOTO = {
  not_a_menu: {
    title: "This doesn't look like a menu",
    advice: "Try a photo that shows the dish names.",
  },
  unreadable: {
    title: "The menu is too hard to read",
    advice: "Hold your phone steady, find more light and move closer.",
  },
};

export default function App() {
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [menu, setMenu] = useState(null); // the back end's answer
  const [error, setError] = useState(null); // { message, canRetry }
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
  }

  function chooseLanguage(event) {
    const chosen = LANGUAGES.find((option) => option.name === event.target.value);
    setLanguage(chosen);
    saveLanguage(chosen);
    // Old results are in the old language, so offer to translate again.
    setStatus("idle");
  }

  async function translate() {
    setStatus("loading");
    try {
      setMenu(await translateMenu(await shrinkPhoto(photo), language));
      setStatus("done");
    } catch (problem) {
      setError({ message: problem.message, canRetry: problem.canRetry ?? false });
      setStatus("error");
    }
  }

  const loading = status === "loading";
  const failed = status === "error";
  const done = status === "done";
  const dishes = done ? menu.dishes : [];
  const badPhoto = done ? BAD_PHOTO[menu.photo_status] : null;
  const showTranslateButton = photo && !done && (!failed || error.canRetry);
  const buttonText = failed ? "Try again" : "Translate menu";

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

      {showTranslateButton && (
        <button className="button" onClick={translate} disabled={loading}>
          {loading ? "Reading the menu…" : buttonText}
        </button>
      )}

      <div aria-live="polite">
        {loading && <p className="note">This can take up to a minute.</p>}
        {failed && <p className="error">{error.message}</p>}
        {badPhoto && (
          <>
            <h2>{badPhoto.title}</h2>
            <p>{badPhoto.advice}</p>
          </>
        )}
        {done && !badPhoto && (
          <h2>
            {dishes.length === 0
              ? "No dishes found"
              : `${dishes.length} ${dishes.length === 1 ? "dish" : "dishes"}`}
          </h2>
        )}
        {done && menu.photo_status === "partly_readable" && (
          <p className="unclear">
            Part of this photo was hard to read, so some dishes may be missing.
          </p>
        )}
      </div>

      {dishes.length > 0 && (
        <>
          <ul>
            {dishes.map((dish, index) => (
              <DishCard key={index} dish={dish} language={language} />
            ))}
          </ul>
          <p className="note">Translated by AI, so it can make mistakes.</p>
        </>
      )}

      {!done && (
        <p className="note">
          Photos are sent to Google Gemini, which may use them to improve its products.
          Only photograph the menu.
        </p>
      )}
    </main>
  );
}
