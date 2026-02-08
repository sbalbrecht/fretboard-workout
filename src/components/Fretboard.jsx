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

export const Fretboard = forwardRef(
  ({ options = {}, permanentNotes = [], highlightAreas, onClick, onMouseMove, onMouseLeave, className }, ref) => {
    const containerRef = useRef(null);
    const fretboardRef = useRef(null);
    const dotsRef = useRef([]);

    const renderDots = useCallback(() => {
      if (!fretboardRef.current) return;
      const allDots = [...permanentNotes, ...dotsRef.current];
      fretboardRef.current.setDots(allDots).render();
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
        dotFill = '#222',
        dotStrokeColor = '#222',
        dotStrokeWidth,
        dotText,
        dotTextSize,
        width,
        height,
        scaleFrets = true,
        font,
      } = options;

      const fretboard = new FretboardJS({
        el: containerRef.current,
        tuning,
        fretCount: fretCount,
        showFretNumbers,
        scaleFrets,
        highlightRadius: 5,
        highlightFill: 'PaleTurquoise',
        crop: crop ?? false,
        ...(dotSize !== undefined && { dotSize }),
        ...(dotFill !== undefined && { dotFill }),
        ...(dotStrokeColor !== undefined && { dotStrokeColor }),
        ...(dotStrokeWidth !== undefined && { dotStrokeWidth }),
        ...(dotText !== undefined && { dotText }),
        ...(dotTextSize !== undefined && { dotTextSize }),
        ...(width !== undefined && { width }),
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

    return <div ref={containerRef} className={className} />;
  }
);

Fretboard.displayName = "Fretboard";
