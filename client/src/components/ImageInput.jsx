// The hidden half of an image picker. Follow it with <label htmlFor={id}>, which people
// see and tap. It is a "peer", so that label can show keyboard focus.
// Naming the types makes iPhones turn their own photo format into JPG.
const ImageInput = ({ id, label, onPick, disabled }) => {
  const pick = (e) => {
    // Closing the file window without choosing keeps the current picture.
    if (e.target.files[0]) onPick(e.target.files[0]);
    e.target.value = ""; // so the same file can be chosen again
  };
  return <input id={id} type="file" accept="image/jpeg,image/png,image/webp" aria-label={label} className="peer sr-only" disabled={disabled} onChange={pick} />;
};

export default ImageInput;
