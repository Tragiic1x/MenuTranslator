function Price({ dish }) {
  if (dish.price_status === "not_shown") return null;
  if (dish.price_status === "unclear") {
    return <span className="pill unclear">Price unclear</span>;
  }
  return <span className="pill price">{dish.price_text}</span>;
}

export default function DishCard({ dish, language }) {
  const alreadyTranslated = dish.translated_name === dish.original_name;

  return (
    <li className="card">
      <div className="dish-top">
        {dish.translated_name ? (
          <h3 lang={language.code} dir="auto">
            {dish.translated_name}
          </h3>
        ) : (
          <h3>Translation unclear</h3>
        )}
        <Price dish={dish} />
      </div>
      {/* Keep the original so you can point at it when ordering. */}
      {!alreadyTranslated && (
        <p className="original" dir="auto">
          {dish.original_name || "Name not readable"}
        </p>
      )}
      {dish.explanation && (
        <p className="explanation" lang={language.code} dir="auto">
          {dish.explanation}
        </p>
      )}
      {dish.name_unclear && (
        <p className="notice">This name was hard to read. Ask the staff to confirm it.</p>
      )}
    </li>
  );
}
