import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './Pathway.css';

const CARDS_PER_ROW = 3;

/**
 * Dynamic centered multi-row flowchart (collapsing to centered vertical flow on mobile <= 768px).
 * Supports ANY active card count (1, 2, 3, 4, 5, 6, 7+) with centered rows and
 * dynamic connector arrows rendered strictly between existing cards.
 */
const FlowchartGrid = ({ steps = [] }) => {
  const wrapperRef = useRef(null);
  const rowRefs = useRef([]);
  const [connectors, setConnectors] = useState([]);

  const activeSteps = useMemo(() => {
    if (!Array.isArray(steps)) return [];
    return steps
      .filter((step) => step && step.isActive !== false)
      .map((step, idx) => ({ step, idx }))
      .sort((a, b) => {
        const hasOrderA = a.step.order !== undefined && a.step.order !== null && a.step.order !== '';
        const hasOrderB = b.step.order !== undefined && b.step.order !== null && b.step.order !== '';
        if (hasOrderA || hasOrderB) {
          const orderA = hasOrderA ? Number(a.step.order) : a.idx + 1;
          const orderB = hasOrderB ? Number(b.step.order) : b.idx + 1;
          if (orderA !== orderB) return orderA - orderB;
        }
        return a.idx - b.idx;
      })
      .map(({ step }, activeIdx) => ({
        ...step,
        displayNumber: String(activeIdx + 1).padStart(2, '0'),
      }));
  }, [steps]);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < activeSteps.length; i += CARDS_PER_ROW) {
      result.push(activeSteps.slice(i, i + CARDS_PER_ROW));
    }
    return result;
  }, [activeSteps]);

  const measureConnectors = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || rows.length <= 1) {
      setConnectors([]);
      return;
    }

    const wrapperRect = wrapper.getBoundingClientRect();
    const width = wrapper.clientWidth;
    if (width <= 0) return;

    const next = [];
    for (let r = 0; r < rows.length - 1; r += 1) {
      const currentRowEl = rowRefs.current[r];
      const nextRowEl = rowRefs.current[r + 1];
      if (!currentRowEl || !nextRowEl) {
        next.push(null);
        continue;
      }

      const currentCards = currentRowEl.querySelectorAll('.structure-step');
      const nextCards = nextRowEl.querySelectorAll('.structure-step');
      const lastCard = currentCards[currentCards.length - 1];
      const firstCard = nextCards[0];

      if (!lastCard || !firstCard) {
        next.push(null);
        continue;
      }

      const lastRect = lastCard.getBoundingClientRect();
      const firstRect = firstCard.getBoundingClientRect();

      next.push({
        width,
        startX: lastRect.left + lastRect.width / 2 - wrapperRect.left,
        endX: firstRect.left + firstRect.width / 2 - wrapperRect.left,
      });
    }

    setConnectors(next);
  }, [rows]);

  useLayoutEffect(() => {
    measureConnectors();
  }, [measureConnectors]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureConnectors();
      });
      observer.observe(wrapper);
    }

    window.addEventListener('resize', measureConnectors);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', measureConnectors);
    };
  }, [measureConnectors]);

  if (activeSteps.length === 0) {
    return null;
  }

  return (
    <div className="flowchart-wrapper flowchart-centered-wrapper" ref={wrapperRef}>
      {rows.map((rowSteps, rowIdx) => {
        const connector = connectors[rowIdx];
        const hasNextRow = rowIdx < rows.length - 1;

        return (
          <React.Fragment key={`flowchart-row-${rowIdx}`}>
            <div
              ref={(el) => {
                rowRefs.current[rowIdx] = el;
              }}
              className="structure-steps structure-row"
            >
              {rowSteps.map((step, index) => {
                const hasNextInRow = index < rowSteps.length - 1;
                return (
                  <div
                    className={`structure-step ${hasNextInRow ? 'has-next-arrow' : ''}`.trim()}
                    key={step._id || `${step.displayNumber}-${step.title}`}
                  >
                    <div className="step-header">
                      <span className="step-number">{step.displayNumber}</span>
                      {step.icon && (
                        <span className="step-icon" aria-hidden="true">
                          <i className={step.icon}></i>
                        </span>
                      )}
                    </div>
                    <div className="step-content">
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {hasNextRow && (
              <div className="flowchart-connector" aria-hidden="true">
                {connector ? (
                  <svg
                    viewBox={`0 0 ${connector.width} 56`}
                    preserveAspectRatio="none"
                  >
                    <path
                      d={`M ${connector.startX} 0 L ${connector.startX} 28 L ${connector.endX} 28 L ${connector.endX} 48`}
                      fill="none"
                      stroke="#0096B9"
                      strokeWidth="2.5"
                      strokeDasharray="6 5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <polygon
                      points={`${connector.endX},56 ${connector.endX - 7},44 ${connector.endX + 7},44`}
                      fill="#0096B9"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 1000 56" preserveAspectRatio="none">
                    <path
                      d="M 845 0 L 845 28 L 155 28 L 155 48"
                      fill="none"
                      stroke="#0096B9"
                      strokeWidth="2.5"
                      strokeDasharray="6 5"
                      vectorEffect="non-scaling-stroke"
                    />
                    <polygon points="155,56 148,44 162,44" fill="#0096B9" />
                  </svg>
                )}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default FlowchartGrid;
