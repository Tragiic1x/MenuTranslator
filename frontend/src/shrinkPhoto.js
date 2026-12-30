const MAX_SIDE = 2000;

// Phone photos can be over 10 MB. Redraw the photo smaller and save it as a
// JPEG, so it uploads quickly but small menu text stays readable.
export async function shrinkPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
    const scale = Math.min(1, MAX_SIDE / longestSide);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);

    const context = canvas.getContext("2d");
    context.fillStyle = "white"; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("Could not convert the photo");
    return blob;
  } catch {
    throw new Error("This file could not be opened as a photo. Please try another.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
