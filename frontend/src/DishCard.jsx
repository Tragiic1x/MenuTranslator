function Price({ dish }) {
  if (dish.price_status === "not_shown") return null;
  if (dish.price_status === "unclear") {
    return <span className="unclear">Price unclear</span>;
  }
  return <span className="price">{dish.price_text}</span>;
}

export default function DishCard({ dish }) {
  return (
    <li className="dish">
      <div className="dish-top">
        <h3>{dish.english_name ?? "Translation unclear"}</h3>
        <Price dish={dish} />
      </div>
      {/* Keep the original so you can point at it when ordering. */}
      <p className="original">{dish.original_name || "Name not readable"}</p>
      {dish.explanation && <p>{dish.explanation}</p>}
      {dish.name_unclear && (
        <p className="unclear">This name was hard to read. Ask the staff to confirm it.</p>
      )}
    </li>
  );
}
