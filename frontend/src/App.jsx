import { ArrowLeft, Camera, CircleAlert, Images, ScanSearch, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { translateMenu } from "./api.js";
import DishCard from "./DishCard.jsx";
import LanguagePicker from "./LanguagePicker.jsx";
import { loadLanguage, saveLanguage } from "./languages.js";
import Message from "./Message.jsx";
import PhotoButton from "./PhotoButton.jsx";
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

function countDishes(count) {
  if (count === 0) return "No dishes found";
  return count === 1 ? "1 dish" : `${count} dishes`;
}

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

  function choosePhoto(file) {
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
    setStatus("idle");
    window.scrollTo(0, 0);
  }

  function startOver() {
    setPhoto(null);
    setPreviewUrl(null);
    setStatus("idle");
    window.scrollTo(0, 0);
  }

  function chooseLanguage(chosen) {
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
  const badPhoto = done ? BAD_PHOTO[menu.photo_status] : null;
  const showDishes = done && !badPhoto;
  const needsNewPhoto = badPhoto || (failed && !error.canRetry);

  return (
    <main>
      <header>
        {photo ? (
          <button className="pill back" onClick={startOver} disabled={loading}>
            <ArrowLeft size={18} aria-hidden="true" />
            New photo
          </button>
        ) : (
          <span className="brand">
            <UtensilsCrossed size={20} aria-hidden="true" />
            Menu Translator
          </span>
        )}
        <LanguagePicker language={language} onChange={chooseLanguage} disabled={loading} />
      </header>

      {!photo && (
        <>
          <h1>What's on the menu?</h1>
          <p className="intro">Take a photo to see each dish translated and explained.</p>
          <PhotoButton camera className="scan" onPhoto={choosePhoto}>
            <span className="scan-icon">
              <Camera size={36} aria-hidden="true" />
            </span>
            <span className="button primary">Take a photo</span>
          </PhotoButton>
          <PhotoButton className="button secondary" onPhoto={choosePhoto}>
            <Images size={20} aria-hidden="true" />
            Choose from gallery
          </PhotoButton>
        </>
      )}

      {photo && (
        <div className={`photo ${done ? "small" : ""} ${loading ? "reading" : ""}`}>
          <img src={previewUrl} alt="Your menu" />
        </div>
      )}

      {/* Screen readers announce whatever changes in here. */}
      <div aria-live="polite">
        {loading && (
          <div className="loading">
            <h1>Reading the menu…</h1>
            <p className="intro">This can take up to a minute.</p>
          </div>
        )}
        {failed && (
          <Message icon={CircleAlert} title="That didn't work">
            {error.message}
          </Message>
        )}
        {badPhoto && (
          <Message icon={ScanSearch} title={badPhoto.title}>
            {badPhoto.advice}
          </Message>
        )}
        {showDishes && <h1>{countDishes(menu.dishes.length)}</h1>}
        {showDishes && menu.photo_status === "partly_readable" && (
          <p className="notice">
            Part of this photo was hard to read, so some dishes may be missing.
          </p>
        )}
      </div>

      {photo && !loading && !done && !needsNewPhoto && (
        <button className="button primary" onClick={translate}>
          {failed ? "Try again" : "Translate menu"}
        </button>
      )}

      {needsNewPhoto && (
        <button className="button primary" onClick={startOver}>
          Use another photo
        </button>
      )}

      {showDishes && menu.dishes.length > 0 && (
        <>
          <ul>
            {menu.dishes.map((dish, index) => (
              <DishCard key={index} dish={dish} language={language} />
            ))}
          </ul>
          <p className="note">Translated by AI, so it can make mistakes.</p>
        </>
      )}

      {!done && !loading && (
        <p className="note">
          Photos are sent to Google Gemini, which may use them to improve its products.
          Only photograph the menu.
        </p>
      )}
    </main>
  );
}
