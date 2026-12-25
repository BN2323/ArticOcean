import { useEffect, useRef } from "react";
import ReactQuill from "react-quill";

// Only what the published page can show. The title is already the main heading.
const MODULES = {
  toolbar: [[{ header: [2, 3, false] }], ["bold", "italic", "link"], [{ list: "ordered" }, { list: "bullet" }, "blockquote"]],
};

// Quill draws its toolbar without names, so screen readers would only say "button".
const NAMES = {
  "button.ql-bold": "Bold",
  "button.ql-italic": "Italic",
  "button.ql-link": "Add link",
  'button.ql-list[value="ordered"]': "Numbered list",
  'button.ql-list[value="bullet"]': "Bulleted list",
  "button.ql-blockquote": "Quote",
  ".ql-header .ql-picker-label": "Text style",
  '.ql-header .ql-picker-item[data-value="2"]': "Heading 2",
  '.ql-header .ql-picker-item[data-value="3"]': "Heading 3",
  ".ql-header .ql-picker-item:not([data-value])": "Normal",
};

const ArticleEditor = ({ value, onChange }) => {
  const box = useRef(null);

  useEffect(() => {
    for (const [selector, name] of Object.entries(NAMES)) {
      const control = box.current.querySelector(selector);
      control?.setAttribute("aria-label", name);
      control?.setAttribute("title", name);
    }
    const text = box.current.querySelector(".ql-editor");
    text?.setAttribute("role", "textbox");
    text?.setAttribute("aria-multiline", "true");
    text?.setAttribute("aria-label", "Article text");
  }, []);

  return (
    <div ref={box} className="editor mt-4">
      <ReactQuill
        modules={MODULES}
        value={value}
        onChange={(content, _delta, source) => onChange(content, source === "user")}
        placeholder="Start with what you most want people to know"
      />
    </div>
  );
};

export default ArticleEditor;
