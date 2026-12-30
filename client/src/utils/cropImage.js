// Loads a picture, or fails when this browser can't show it.
const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The picture can't be opened"));
    image.src = url;
  });

// Whether a chosen file is really a picture. Asks the browser, because a file's name can be wrong.
export const canOpen = async (file) => {
  const url = URL.createObjectURL(file);
  try {
    await loadImage(url);
    return true;
  } catch {
    return false;
  } finally {
    URL.revokeObjectURL(url);
  }
};
export const CANT_OPEN = "That file can't be opened. Choose a JPG, PNG or WebP picture.";

// Cuts out one area (in the picture's own pixels) and returns a small JPG, ready to upload.
export const cropImage = async (url, area, maxSize) => {
  const image = await loadImage(url);
  const scale = Math.min(1, maxSize / Math.max(area.width, area.height)); // never makes it bigger
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);

  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // JPG has no see-through parts
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
  if (!blob) throw new Error("The picture couldn't be cropped");
  return new File([blob], "picture.jpg", { type: "image/jpeg" });
};
