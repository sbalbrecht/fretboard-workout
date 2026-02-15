import {
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useCallback,
} from "react";
import {
  Fretboard as FretboardJS,
  GUITAR_TUNINGS,
} from "@moonwave99/fretboard.js";

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function hsl(h, s, l, a = 1) {
  return `hsl(${h}, ${s}, ${l}, ${a})`;
}

function hslPrimary(tint, alpha = 1) {
  return hsl(cssVar(`--bulma-${tint}-h`), cssVar(`--bulma-${tint}-s`), cssVar(`--bulma-${tint}-l`), alpha);
}

function defaultDotFill({ isCorrect, isWrong, isMissed, isPermanent, isPreview, isRemovable }) {
  if (isCorrect) return hslPrimary('success');
  if (isWrong) return hslPrimary('danger');
  if (isMissed) return hslPrimary('warning');
  if (isPermanent) return hslPrimary('black');
  if (isPreview) return hslPrimary('info', 0.35);
  if (isRemovable) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-light-l'));
  return hslPrimary('info');
}

function defaultDotStrokeColor({ isCorrect, isWrong, isMissed, isPermanent, isPreview, isRemovable }) {
  if (isCorrect) return hsl(cssVar('--bulma-success-h'), cssVar('--bulma-success-s'), cssVar('--bulma-success-35-l'));
  if (isWrong) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-35-l'));
  if (isMissed) return hsl(cssVar('--bulma-warning-h'), cssVar('--bulma-warning-s'), cssVar('--bulma-warning-35-l'));
  if (isPermanent) return hslPrimary('black');
  if (isPreview) return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-35-l'), 0.35);
  if (isRemovable) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-70-l'));
  return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-35-l'));
}
``
function defaultDotFontColor({ isCorrect, isWrong, isMissed, isPermanent, isRevealed, isPreview, isRemovable }) {
  if (isCorrect) return hsl(cssVar('--bulma-success-h'), cssVar('--bulma-success-s'), cssVar('--bulma-success-invert-l'));
  if (isWrong) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-invert-l'));
  if (isMissed) return hsl(cssVar('--bulma-warning-h'), cssVar('--bulma-warning-s'), cssVar('--bulma-warning-invert-l'));
  if (isPermanent) return hslPrimary(isRevealed ? 'white' : 'black');
  if (isPreview) return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-invert-l'), 0.35);
  if (isRemovable) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-invert-l'));
  return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-invert-l'));
}

const DESKTOP_PER_FRET = 60;
const MOBILE_MIN_PER_FRET = 50;
const SVG_PER_FRET = 43.75; // 700 / 16

export const Fretboard = forwardRef(
  ({ options = {}, permanentNotes = [], highlightAreas, onClick, onMouseMove, onMouseLeave, className }, ref) => {
    const containerRef = useRef(null);
    const fretboardRef = useRef(null);
    const dotsRef = useRef([]);

    const renderDots = useCallback(() => {
      if (!fretboardRef.current) return;
      const allDots = [...permanentNotes, ...dotsRef.current];
      fretboardRef.current.setDots(allDots).render();
      fretboardRef.current.wrapper.selectAll('.dot-text').attr('fill', (dot) => defaultDotFontColor(dot));
    }, [permanentNotes]);

    useEffect(() => {
      if (!containerRef.current) return;

      containerRef.current.innerHTML = "";

      const {
        tuning = GUITAR_TUNINGS.default,
        fretCount = 15,
        crop = false,
        showFretNumbers = true,
        dotSize,
        dotFill = defaultDotFill,
        dotStrokeColor = defaultDotStrokeColor,
        dotStrokeWidth,
        dotText = dot => dot.text || '',
        dotTextSize = 12,
        height,
        scaleFrets = false,
        font,
      } = options;

      const maxWidth = fretCount * DESKTOP_PER_FRET;
      const minWidth = fretCount * MOBILE_MIN_PER_FRET;
      const svgWidth = fretCount * SVG_PER_FRET;

      containerRef.current.style.setProperty('--fb-max-width', `${maxWidth}px`);
      containerRef.current.style.setProperty('--fb-min-width', `${minWidth}px`);

      const fretboard = new FretboardJS({
        el: containerRef.current,
        tuning,
        fretCount: fretCount,
        showFretNumbers,
        scaleFrets,
        highlightRadius: 5,
        highlightPadding: 11,
        highlightFill: hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-light-l')),
        font: cssVar('--bulma-family-primary'),
        crop,
        ...(dotSize !== undefined && { dotSize }),
        ...(dotFill !== undefined && { dotFill }),
        ...(dotStrokeColor !== undefined && { dotStrokeColor }),
        ...(dotStrokeWidth !== undefined && { dotStrokeWidth }),
        ...(dotText !== undefined && { dotText }),
        ...(dotTextSize !== undefined && { dotTextSize }),
        width: svgWidth,
        ...(height !== undefined && { height }),
        ...(font !== undefined && { font }),
      });

      fretboard.render();
      fretboardRef.current = fretboard;

      if (onClick) {
        fretboard.on("click", onClick);
      }

      if (onMouseMove) {
        fretboard.on("mousemove", onMouseMove);
      }

      if (onMouseLeave) {
        fretboard.on('mouseleave', onMouseLeave);
      }

      renderDots();

      if (highlightAreas && highlightAreas.length > 0) {
        fretboard.highlightAreas(...highlightAreas);
      }

      return () => {
        fretboard.removeEventListeners();
      };
    }, [options, onClick, onMouseMove, onMouseLeave, renderDots, highlightAreas]);

    useEffect(() => {
      renderDots();
    }, [permanentNotes, renderDots]);

    useImperativeHandle(
      ref,
      () => ({
        setDots: dots => {
          dotsRef.current = dots;
          renderDots();
        },
        addDots: dots => {
          dotsRef.current = [...dotsRef.current, ...dots];
          renderDots();
        },
        clear: () => {
          dotsRef.current = [];
          renderDots();
        },
        getDots: () => [...dotsRef.current],
        getFretboard: () => fretboardRef.current,
      }),
      [renderDots]
    );

    return <div ref={containerRef} className={className} style={{ overflowX: 'auto' }} />;
  }
);

Fretboard.displayName = "Fretboard";
