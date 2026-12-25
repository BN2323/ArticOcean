import { useEffect } from "react";

// Names the browser tab, so open tabs and history are easy to tell apart.
export const useTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | ArticOcean` : "ArticOcean";
  }, [title]);
};
