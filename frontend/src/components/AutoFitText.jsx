import React, { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

const AutoFitGroupContext = createContext(null);

/**
 * Synchronizes font size across all descendant <AutoFitText> elements so every
 * box in the group shares the exact same font size (the smallest fitted size
 * required by any item in the group).
 */
export const AutoFitGroup = ({ children }) => {
  const sizesRef = useRef(new Map());
  const [sharedSize, setSharedSize] = useState(null);

  const recompute = useCallback(() => {
    const values = Array.from(sizesRef.current.values()).filter((v) => Number.isFinite(v));
    if (values.length === 0) {
      setSharedSize(null);
      return;
    }
    const nextMin = Math.min(...values);
    setSharedSize((prev) => (prev === nextMin ? prev : nextMin));
  }, []);

  const reportSize = useCallback(
    (id, px) => {
      if (sizesRef.current.get(id) === px) return;
      sizesRef.current.set(id, px);
      recompute();
    },
    [recompute]
  );

  const unregister = useCallback(
    (id) => {
      if (sizesRef.current.delete(id)) {
        recompute();
      }
    },
    [recompute]
  );

  const ctxValue = useMemo(
    () => ({ sharedSize, reportSize, unregister }),
    [sharedSize, reportSize, unregister]
  );

  return (
    <AutoFitGroupContext.Provider value={ctxValue}>
      {children}
    </AutoFitGroupContext.Provider>
  );
};

/**
 * Single-line auto-fitting text component.
 * Shrinks font-size (from maxPx down to minPx) using binary measurement + ResizeObserver
 * whenever the text grows wider than its container box, and scales back up when shorter.
 */
const AutoFitText = ({
  children,
  text,
  maxPx = 32,
  minPx = 12,
  as: Tag = 'div',
  className = '',
  style = {},
  title,
  ...rest
}) => {
  const content = text !== undefined ? text : children;
  const groupCtx = useContext(AutoFitGroupContext);
  const memberId = useId();
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const [fontSize, setFontSize] = useState(maxPx);
  const [isClampedAtMin, setIsClampedAtMin] = useState(false);

  const effectiveFontSize =
    groupCtx && groupCtx.sharedSize !== null
      ? Math.min(fontSize, groupCtx.sharedSize)
      : fontSize;
  const effectiveFontSizeRef = useRef(effectiveFontSize);
  effectiveFontSizeRef.current = effectiveFontSize;

  const fit = useCallback(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    if (!container || !textEl) return;

    const computed = window.getComputedStyle(container);
    const padX =
      (parseFloat(computed.paddingLeft) || 0) +
      (parseFloat(computed.paddingRight) || 0);
    const availableWidth = container.clientWidth - padX - 1;

    if (availableWidth <= 0) return;

    const minBound = Math.max(8, Number(minPx) || 12);
    const maxBound = Math.max(minBound, Number(maxPx) || 32);

    // Ensure unconstrained single-line measurement on the inner span
    textEl.style.maxWidth = 'none';
    textEl.style.overflow = 'visible';

    // Quick check at maxPx first
    textEl.style.setProperty('font-size', `${maxBound}px`, 'important');
    if (textEl.scrollWidth <= availableWidth) {
      setFontSize(maxBound);
      setIsClampedAtMin(false);
      if (groupCtx) groupCtx.reportSize(memberId, maxBound);
      const nextDisplay =
        groupCtx && groupCtx.sharedSize !== null
          ? Math.min(maxBound, groupCtx.sharedSize)
          : maxBound;
      textEl.style.setProperty('font-size', `${nextDisplay}px`, 'important');
      return;
    }

    // Binary search in 0.5px increments between minBound and maxBound
    let low = Math.round(minBound * 2);
    let high = Math.round(maxBound * 2);
    let best = minBound;
    let fitsAtSomeSize = false;

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const candidatePx = mid / 2;
      textEl.style.setProperty('font-size', `${candidatePx}px`, 'important');

      if (textEl.scrollWidth <= availableWidth) {
        best = candidatePx;
        fitsAtSomeSize = true;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    setFontSize(best);
    setIsClampedAtMin(!fitsAtSomeSize);
    if (groupCtx) groupCtx.reportSize(memberId, best);
    const nextDisplay =
      groupCtx && groupCtx.sharedSize !== null
        ? Math.min(best, groupCtx.sharedSize)
        : best;
    textEl.style.setProperty('font-size', `${nextDisplay}px`, 'important');
  }, [maxPx, minPx, groupCtx, memberId]);

  useLayoutEffect(() => {
    fit();
  }, [fit, content]);

  useLayoutEffect(() => {
    const textEl = textRef.current;
    if (textEl) {
      textEl.style.setProperty('font-size', `${effectiveFontSize}px`, 'important');
    }
  }, [effectiveFontSize]);

  useEffect(() => {
    return () => {
      if (groupCtx) groupCtx.unregister(memberId);
    };
  }, [groupCtx, memberId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        fit();
      });
      observer.observe(container);
    }

    window.addEventListener('resize', fit);

    let isCancelled = false;
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!isCancelled) fit();
      });
    }

    return () => {
      isCancelled = true;
      if (observer) observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [fit]);

  const resolvedTitle =
    title !== undefined
      ? title
      : typeof content === 'string' || typeof content === 'number'
      ? String(content)
      : undefined;

  return (
    <Tag
      ref={containerRef}
      className={`autofit-text-box ${className}`.trim()}
      title={resolvedTitle}
      style={{
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        overflow: 'hidden',
        display: 'block',
        ...style,
      }}
      {...rest}
    >
      <span
        ref={textRef}
        className="autofit-text-inner"
        style={{
          display: 'inline-block',
          whiteSpace: 'nowrap',
          lineHeight: 1.1,
          fontSize: `${effectiveFontSize}px`,
          maxWidth: isClampedAtMin ? '100%' : 'none',
          overflow: isClampedAtMin ? 'hidden' : 'visible',
          textOverflow: isClampedAtMin ? 'ellipsis' : 'clip',
          verticalAlign: 'middle',
        }}
      >
        {content}
      </span>
    </Tag>
  );
};

export default AutoFitText;
