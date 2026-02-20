import {
  useState,
  useRef,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useCallback,
  useMemo,
} from "react";
import {
  Fretboard as FretboardJS,
  GUITAR_TUNINGS,
} from "@moonwave99/fretboard.js";
import { canHover } from "../utils/device";
import { equalsNote } from "../utils/music";

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function hsl(h, s, l, a = 1) {
  return `hsl(${h}, ${s}, ${l}, ${a})`;
}

function hslPrimary(tint, alpha = 1) {
  return hsl(cssVar(`--bulma-${tint}-h`), cssVar(`--bulma-${tint}-s`), cssVar(`--bulma-${tint}-l`), alpha);
}

function defaultDotFill({ isInvisible, isCorrect, isWrong, isMissed, isPermanent, isPreview, isRemovable }) {
  if (isInvisible) return 'transparent';
  if (isCorrect) return cssVar('--bulma-success');
  if (isWrong) return cssVar('--bulma-danger');
  if (isMissed) return cssVar('--bulma-warning');
  if (isPermanent) return cssVar('--bulma-text');
  if (isPreview) return hslPrimary('info', 0.35);
  if (isRemovable) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-light-l'));
  return cssVar('--bulma-info');
}

function defaultDotStrokeColor({ isInvisible, isCorrect, isWrong, isMissed, isPermanent, isPreview, isRemovable }) {
  if (isInvisible) return 'transparent';
  if (isCorrect) return hsl(cssVar('--bulma-success-h'), cssVar('--bulma-success-s'), cssVar('--bulma-success-35-l'));
  if (isWrong) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-35-l'));
  if (isMissed) return hsl(cssVar('--bulma-warning-h'), cssVar('--bulma-warning-s'), cssVar('--bulma-warning-35-l'));
  if (isPermanent) return cssVar('--bulma-text');
  if (isPreview) return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-35-l'), 0.35);
  if (isRemovable) return hsl(cssVar('--bulma-danger-h'), cssVar('--bulma-danger-s'), cssVar('--bulma-danger-70-l'));
  return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-35-l'));
}

function defaultDotFontColor({ isInvisible, isCorrect, isWrong, isMissed, isPermanent, isRevealed, isPreview, isRemovable }) {
  if (isInvisible) return 'transparent';
  if (isCorrect) return cssVar('--bulma-success-invert');
  if (isWrong) return cssVar('--bulma-danger-invert');
  if (isMissed) return cssVar('--bulma-warning-invert');
  if (isPermanent) return cssVar(isRevealed ? '--bulma-text-invert' : '--bulma-text');
  if (isPreview) return hsl(cssVar('--bulma-info-h'), cssVar('--bulma-info-s'), cssVar('--bulma-info-invert-l'), 0.35);
  if (isRemovable) cssVar('--bulma-danger-invert');
  return cssVar('--bulma-info-invert');
}

const SVG_PER_FRET = 43.75; // 700 / 16
const SVG_H_PADDING = 40; // fretboard.js adds 20px left + 20px right to the viewBox
const DESKTOP_SCALE = 60 / SVG_PER_FRET;
const MOBILE_MIN_SCALE = 50 / SVG_PER_FRET;

function computeFretWindow(fretWindow, highlightAreas) {
  if (!fretWindow) return null;

  const allFrets = [
    ...fretWindow.dots.map(d => d.fret),
    ...(highlightAreas || []).flatMap(area => area.map(d => d.fret)),
  ];

  if (allFrets.length === 0) return null;

  const minFret = Math.min(...allFrets);
  const maxFret = Math.max(...allFrets);
  const inferredCount = maxFret - minFret + 1;

  const minFrets = fretWindow.minFrets ?? 5;
  const visibleFretCount = Math.max(inferredCount, minFrets);

  const extraFrets = visibleFretCount - inferredCount;
  const leftPad = Math.floor(extraFrets / 2);
  const startFret = Math.max(0, minFret - leftPad - 1);

  return { startFret, visibleFretCount };
}

let themeVersion = 0;
const themeListeners = new Set();
function onThemeChange() {
  themeVersion++;
  themeListeners.forEach(fn => fn(themeVersion));
}
new MutationObserver(onThemeChange).observe(
  document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }
);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', onThemeChange);

function useThemeKey() {
  const [key, setKey] = useState(themeVersion);
  useEffect(() => {
    themeListeners.add(setKey);
    return () => themeListeners.delete(setKey);
  }, []);
  return key;
}

export const Fretboard = forwardRef(
  ({ options = {}, permanentNotes = [], highlightAreas, fretWindow, interactive, onClick, onMouseMove, onMouseLeave, className }, ref) => {
    const themeKey = useThemeKey();

    const containerRef = useRef(null);
    const fretboardRef = useRef(null);
    const dotsRef = useRef([]);
    const interactiveRef = useRef(interactive);
    interactiveRef.current = interactive;
    const hoveredNoteRef = useRef(null);
    const renderRef = useRef(null);

    const windowInfo = useMemo(
      () => computeFretWindow(fretWindow, highlightAreas),
      [fretWindow, highlightAreas]
    );

    const fretOffset = windowInfo ? windowInfo.startFret : 0;

    const applyWindowFixes = useCallback(() => {
      if (!fretboardRef.current || fretOffset === 0) return;
      fretboardRef.current.wrapper.select('.frets').select('line').attr('stroke-width', 1);
      fretboardRef.current.wrapper.select('.fret-numbers').selectAll('text').text(
        (_d, i) => `${i + 1 + fretOffset}`
      );
    }, [fretOffset]);

    const applyInlays = useCallback(() => {
      if (!fretboardRef.current) return;
      const wrapper = fretboardRef.current.wrapper;
      wrapper.select('.fret-inlays').remove();

      const stringNodes = wrapper.select('.strings').selectAll('line').nodes();
      if (stringNodes.length === 0) return;

      const yPositions = stringNodes.map(n => parseFloat(n.getAttribute('y1')));
      const topY = Math.min(...yPositions);
      const bottomY = Math.max(...yPositions);
      const span = bottomY - topY;

      const fretLineNodes = wrapper.select('.frets').selectAll('line').nodes();
      const fretCenterX = (d) => {
        const x0 = parseFloat(fretLineNodes[d - 1].getAttribute('x1'));
        const x1 = parseFloat(fretLineNodes[d].getAttribute('x1'));
        return `${(x0 + x1) / 2}%`;
      };

      const visibleFretCount = fretLineNodes.length - 1;
      const inlayColor = hslPrimary('text', 0.3);
      const group = wrapper.insert('g', '.dots').attr('class', 'fret-inlays');
      const r = 6;
      [3, 5, 7, 9, 15, 17, 19, 21].forEach(realFret => {
        const d = realFret - fretOffset;
        if (d < 1 || d > visibleFretCount) return;
        group.append('circle').attr('cx', fretCenterX(d)).attr('cy', topY + span / 2).attr('r', r).attr('fill', inlayColor);
      });

      [12, 24].forEach(realFret => {
        const d = realFret - fretOffset;
        if (d < 1 || d > visibleFretCount) return;
        const x = fretCenterX(d);
        group.append('circle').attr('cx', x).attr('cy', topY + (span * 3) / 10).attr('r', r).attr('fill', inlayColor);
        group.append('circle').attr('cx', x).attr('cy', topY + (span * 7) / 10).attr('r', r).attr('fill', inlayColor);
      });
    }, [fretOffset]);

    const renderDots = useCallback(() => {
      if (!fretboardRef.current) return;
      const allDots = [...permanentNotes, ...dotsRef.current];
      const transformedDots = fretOffset > 0
        ? allDots.map(d => ({ ...d, fret: d.fret - fretOffset }))
        : allDots;
      fretboardRef.current.setDots(transformedDots).render();
      fretboardRef.current.wrapper.selectAll('.dot-text').attr('fill', (dot) => defaultDotFontColor(dot));
      applyInlays();
      applyWindowFixes();
    }, [permanentNotes, fretOffset, applyInlays, applyWindowFixes]);

    renderRef.current = renderDots;

    useEffect(() => {
      if (!interactive) return;
      if (interactive.submitted) {
        hoveredNoteRef.current = null;
        dotsRef.current = [];
      } else {
        const hover = hoveredNoteRef.current;
        dotsRef.current = hover
          ? [...interactive.placedNotes, hover]
          : [...interactive.placedNotes];
      }
      renderDots();
    }, [interactive?.placedNotes, interactive?.submitted, renderDots]);

    function handleInteractiveMove(pos) {
      const ctx = interactiveRef.current;
      if (!ctx || ctx.submitted) return;
      if (ctx.canPlace && !ctx.canPlace(pos)) {
        if (hoveredNoteRef.current) {
          hoveredNoteRef.current = null;
          dotsRef.current = [...ctx.placedNotes];
          renderRef.current();
        }
        return;
      }
      if (equalsNote(hoveredNoteRef.current, pos)) return;

      const isPlaced = ctx.placedNotes.some(p => equalsNote(p, pos));
      const hover = {
        fret: pos.fret,
        string: pos.string,
        isRemovable: isPlaced,
        isPreview: !isPlaced,
      };
      hoveredNoteRef.current = hover;
      dotsRef.current = [...ctx.placedNotes, hover];
      renderRef.current();
    }

    function handleInteractiveLeave() {
      const ctx = interactiveRef.current;
      if (!ctx || ctx.submitted) return;
      hoveredNoteRef.current = null;
      dotsRef.current = [...ctx.placedNotes];
      renderRef.current();
    }

    function handleInteractiveClick(pos) {
      const ctx = interactiveRef.current;
      if (!ctx || ctx.submitted) return;
      if (ctx.canPlace && !ctx.canPlace(pos)) return;

      const existing = ctx.placedNotes.find(p => equalsNote(p, pos));
      let updated;

      if (existing) {
        updated = ctx.multi
          ? ctx.placedNotes.filter(p => !equalsNote(p, pos))
          : [];
        if (canHover) {
          const hover = { ...pos, isPreview: true };
          hoveredNoteRef.current = hover;
          dotsRef.current = [...updated, hover];
        } else {
          hoveredNoteRef.current = null;
          dotsRef.current = [...updated];
        }
      } else {
        const newNote = { ...pos };
        updated = ctx.multi
          ? [...ctx.placedNotes, newNote]
          : [newNote];
        if (canHover) {
          const hover = { ...pos, isRemovable: true };
          hoveredNoteRef.current = hover;
          dotsRef.current = [...updated, hover];
        } else {
          hoveredNoteRef.current = null;
          dotsRef.current = [...updated];
        }
      }

      renderRef.current();
      ctx.onPlacedNotesChange(updated);
    }

    useEffect(() => {
      if (!containerRef.current) return;

      containerRef.current.innerHTML = "";

      const {
        tuning = GUITAR_TUNINGS.default,
        fretCount: optionsFretCount = 15,
        crop: optionsCrop = false,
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

      const fretCount = windowInfo ? windowInfo.visibleFretCount : optionsFretCount;
      const crop = windowInfo ? false : optionsCrop;

      const svgWidth = fretCount * SVG_PER_FRET;
      const svgViewBoxWidth = svgWidth + SVG_H_PADDING;
      const maxWidth = svgViewBoxWidth * DESKTOP_SCALE;
      const minWidth = svgViewBoxWidth * MOBILE_MIN_SCALE;

      containerRef.current.style.setProperty('--fb-max-width', `${maxWidth}px`);
      containerRef.current.style.setProperty('--fb-min-width', `${minWidth}px`);

      const fretboardColor = cssVar('--bulma-text');
      const fretboard = new FretboardJS({
        el: containerRef.current,
        tuning,
        fretCount,
        showFretNumbers,
        scaleFrets,
        highlightRadius: 5,
        highlightPadding: 9,
        highlightStroke: cssVar('--bulma-success'),
        highlightFill: 'transparent',
        highlightBlendMode: 'normal',
        fretNumbersColor: fretboardColor,
        stringColor: fretboardColor,
        fretColor: fretboardColor,
        nutColor: fretboardColor,
        bottomPadding: 0,
        middleFretWidth: 1,
        middleFretColor: fretboardColor, // fixme not used given fretWindow fixes?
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

      const isInteractive = !!interactiveRef.current;
      if (isInteractive) {
        fretboard.on("click", (pos) => handleInteractiveClick({ ...pos, fret: pos.fret + fretOffset }));
        if (canHover) {
          fretboard.on("mousemove", (pos) => handleInteractiveMove({ ...pos, fret: pos.fret + fretOffset }));
          fretboard.on("mouseleave", () => handleInteractiveLeave());
        }
      } else {
        if (onClick) {
          fretboard.on("click", (pos) => onClick({ ...pos, fret: pos.fret + fretOffset }));
        }
        if (onMouseMove && canHover) {
          fretboard.on("mousemove", (pos) => onMouseMove({ ...pos, fret: pos.fret + fretOffset }));
        }
        if (onMouseLeave && canHover) {
          fretboard.on("mouseleave", (pos) => onMouseLeave({ ...pos, fret: pos.fret + fretOffset }));
        }
      }

      renderDots();

      if (highlightAreas && highlightAreas.length > 0) {
        const transformedAreas = fretOffset > 0
          ? highlightAreas.map(area => area.map(d => ({ ...d, fret: d.fret - fretOffset })))
          : highlightAreas;
        fretboard.highlightAreas(...transformedAreas);
      }

      applyWindowFixes();

      return () => fretboard.removeEventListeners;
    }, [options, windowInfo, fretOffset, onClick, onMouseMove, onMouseLeave, renderDots, highlightAreas, applyWindowFixes, themeKey]);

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
        clear: () => {
          dotsRef.current = [];
          renderDots();
        },
      }),
      [renderDots]
    );

    return <div ref={containerRef} className={className} style={{ overflowX: 'auto' }} />;
  }
);

Fretboard.displayName = "Fretboard";
