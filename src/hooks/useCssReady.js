import { useState, useEffect } from "react";

const CSS_CANARY = "--bulma-info-h";

function isCssLoaded() {
  return !!getComputedStyle(document.documentElement).getPropertyValue(CSS_CANARY).trim();
}

export default function useCssReady() {
  const [ready, setReady] = useState(isCssLoaded);

  useEffect(() => {
    if (ready) return;
    let cancelled = false;
    function check() {
      if (cancelled) return;
      if (isCssLoaded()) {
        setReady(true);
      } else {
        requestAnimationFrame(check);
      }
    }
    requestAnimationFrame(check);
    return () => { cancelled = true; };
  }, [ready]);

  return ready;
}
