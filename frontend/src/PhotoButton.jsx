// A file input dressed up as a button. With `camera`, phones open the camera
// straight away. Without it, they let you pick a saved photo.
export default function PhotoButton({ camera = false, className, onPhoto, children }) {
  function handleChange(event) {
    const file = event.target.files[0];
    event.target.value = ""; // lets you pick the same photo again
    if (file) onPhoto(file);
  }

  return (
    <label className={className}>
      {children}
      <input
        className="hidden-input"
        type="file"
        accept="image/*"
        capture={camera ? "environment" : undefined}
        onChange={handleChange}
      />
    </label>
  );
}
