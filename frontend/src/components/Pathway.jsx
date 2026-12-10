import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { pathwayAPI } from '../services/api';
import { DEFAULT_PATHWAY_STEPS } from '../data/defaultPathway';
import './Pathway.css';

/**
 * Filter active pathway cards, sort by order ascending (preserving original order for ties),
 * and re-index sequential step numbers so adding/removing cards always aligns cleanly.
 */
export const normalizePathwaySteps = (rawSteps) => {
  if (!Array.isArray(rawSteps)) return [];
  return rawSteps
    .filter((item) => item && item.isActive !== false)
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const hasOrderA = a.item.order !== undefined && a.item.order !== null && a.item.order !== '';
      const hasOrderB = b.item.order !== undefined && b.item.order !== null && b.item.order !== '';
      const orderA = hasOrderA ? Number(a.item.order) : a.idx + 1;
      const orderB = hasOrderB ? Number(b.item.order) : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ item }, activeIdx) => ({
      ...item,
      stepNumber: activeIdx + 1,
    }));
};

const getRowSizing = (rowCount) => {
  if (rowCount <= 3) {
    return { slotWidth: '220px', cardWidth: 'clamp(172px, 15vw, 208px)' };
  }
  if (rowCount <= 5) {
    return { slotWidth: '196px', cardWidth: 'clamp(162px, 14.2vw, 198px)' };
  }
  if (rowCount === 6) {
    return { slotWidth: '180px', cardWidth: 'clamp(154px, 13.6vw, 192px)' };
  }
  return { slotWidth: '146px', cardWidth: 'clamp(144px, 12.8vw, 184px)' };
};

const Pathway = ({ dataSection, items, isPreview = false }) => {
  const [fetchedMilestones, setFetchedMilestones] = useState(() =>
    normalizePathwaySteps(DEFAULT_PATHWAY_STEPS)
  );
  const [activeIndex, setActiveIndex] = useState(null);
  const [maxPerRow, setMaxPerRow] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 960 && window.innerWidth > 768) {
      return 4;
    }
    return 8;
  });

  const flowchartRef = useRef(null);
  const rowRefs = useRef([]);
  const [bridges, setBridges] = useState([]);

  useEffect(() => {
    if (Array.isArray(items)) return undefined;

    let isMounted = true;

    const loadPathway = async () => {
      try {
        const response = await pathwayAPI.getAll();
        if (!isMounted || !Array.isArray(response.data)) return;

        const activeSteps = normalizePathwaySteps(response.data);
        if (activeSteps.length > 0) {
          setFetchedMilestones(activeSteps);
        } else if (response.data.length > 0) {
          // Backend returned records, all of which are deactivated
          setFetchedMilestones([]);
        }
      } catch (error) {
        console.error('Error fetching pathway boxes:', error);
      }
    };

    loadPathway();
    return () => {
      isMounted = false;
    };
  }, [items]);

  useEffect(() => {
    const updateBreakpoint = () => {
      if (window.innerWidth <= 960 && window.innerWidth > 768) {
        setMaxPerRow(4);
      } else {
        setMaxPerRow(8);
      }
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  const milestones = useMemo(
    () => (Array.isArray(items) ? normalizePathwaySteps(items) : fetchedMilestones),
    [items, fetchedMilestones]
  );

  useEffect(() => {
    if (activeIndex !== null && activeIndex >= milestones.length) {
      setActiveIndex(null);
    }
  }, [activeIndex, milestones.length]);

  const rows = useMemo(() => {
    if (milestones.length === 0) return [];
    const numRows = Math.max(1, Math.ceil(milestones.length / maxPerRow));
    const perRow = Math.ceil(milestones.length / numRows);
    const result = [];
    for (let i = 0; i < milestones.length; i += perRow) {
      result.push(
        milestones.slice(i, i + perRow).map((milestone, idx) => ({
          milestone,
          globalIndex: i + idx,
        }))
      );
    }
    return result;
  }, [milestones, maxPerRow]);

  const measureBridges = useCallback(() => {
    const container = flowchartRef.current;
    if (!container || rows.length <= 1) {
      setBridges([]);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const width = container.clientWidth;
    if (width <= 0) return;

    const nextBridges = [];
    for (let r = 0; r < rows.length - 1; r += 1) {
      const currentRowEl = rowRefs.current[r];
      const nextRowEl = rowRefs.current[r + 1];
      if (!currentRowEl || !nextRowEl) {
        nextBridges.push(null);
        continue;
      }

      const currentNodes = currentRowEl.querySelectorAll('.milestone .node');
      const nextNodes = nextRowEl.querySelectorAll('.milestone .node');
      const lastNode = currentNodes[currentNodes.length - 1];
      const firstNode = nextNodes[0];

      if (!lastNode || !firstNode) {
        nextBridges.push(null);
        continue;
      }

      const lastRect = lastNode.getBoundingClientRect();
      const firstRect = firstNode.getBoundingClientRect();

      nextBridges.push({
        width,
        startX: lastRect.left + lastRect.width / 2 - containerRect.left,
        endX: firstRect.left + firstRect.width / 2 - containerRect.left,
      });
    }

    setBridges(nextBridges);
  }, [rows]);

  useLayoutEffect(() => {
    measureBridges();
  }, [measureBridges]);

  useEffect(() => {
    const container = flowchartRef.current;
    if (!container) return undefined;

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measureBridges();
      });
      observer.observe(container);
    }

    window.addEventListener('resize', measureBridges);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('resize', measureBridges);
    };
  }, [measureBridges]);

  return (
    <section
      className={`roadmap-section ${isPreview ? 'pathway-preview-mode' : ''}`.trim()}
      id={isPreview ? undefined : 'journey'}
      {...(dataSection ? { 'data-section': dataSection } : {})}
    >
      <div className="roadmap-container">
        {!isPreview && (
          <div className="hero">
            <span className="journey-eyebrow">THE JOURNEY</span>
            <h1 style={{ fontWeight: '800', lineHeight: '1.15', color: '#12181c' }}>
              FROM FIRST BUILD<br />TO COMPETITION DAY.
            </h1>
          </div>
        )}

        {milestones.length === 0 ? (
          <div className="pathway-empty">No active pathway steps to display.</div>
        ) : (
          <div className="pathway-flowchart" ref={flowchartRef}>
            {rows.map((row, rowIndex) => {
              const { slotWidth, cardWidth } = getRowSizing(row.length);
              const isSingleCardRow = row.length === 1;
              const bridge = bridges[rowIndex];

              return (
                <React.Fragment key={`pathway-row-${rowIndex}`}>
                  <div
                    ref={(el) => {
                      rowRefs.current[rowIndex] = el;
                    }}
                    className={`pathway-row ${isSingleCardRow ? 'is-single-card' : ''}`.trim()}
                    style={{
                      '--row-count': row.length,
                      '--slot-width': slotWidth,
                      '--card-width': cardWidth,
                    }}
                  >
                    {row.length > 1 && (
                      <div
                        className="pathway-row-line"
                        style={{
                          left: `${50 / row.length}%`,
                          right: `${50 / row.length}%`,
                        }}
                        aria-hidden="true"
                      >
                        <div className="timeline-progress"></div>
                      </div>
                    )}

                    {row.map(({ milestone, globalIndex }, idxInRow) => {
                      const isOpen = activeIndex === globalIndex;
                      const placementClass =
                        idxInRow % 2 === 0 ? 'milestone-above' : 'milestone-below';
                      const hasNextInRow = idxInRow < row.length - 1;
                      const hasNextOverall = globalIndex < milestones.length - 1;

                      return (
                        <div
                          className={`milestone ${placementClass} ${isOpen ? 'is-open' : ''}`.trim()}
                          key={milestone._id || `${milestone.title}-${globalIndex}`}
                        >
                          <div className="connector" aria-hidden="true"></div>
                          <div className="node" aria-hidden="true"></div>
                          <div
                            className="card journey-hover-card"
                            tabIndex={0}
                            onClick={() => setActiveIndex(isOpen ? null : globalIndex)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setActiveIndex(isOpen ? null : globalIndex);
                              }
                            }}
                          >
                            <h2>{milestone.title}</h2>
                            <div className="journey-card-reveal">
                              <div className="journey-card-reveal-inner">
                                <p>{milestone.description}</p>
                              </div>
                            </div>
                          </div>

                          {hasNextInRow && (
                            <span className="pathway-step-arrow" aria-hidden="true" />
                          )}

                          {hasNextOverall && (
                            <div className="pathway-mobile-connector" aria-hidden="true">
                              <span className="pathway-mobile-connector-line" />
                              <span className="pathway-mobile-connector-arrow" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {rowIndex < rows.length - 1 && (
                    <div className="pathway-row-bridge" aria-hidden="true">
                      {bridge ? (
                        <svg
                          viewBox={`0 0 ${bridge.width} 52`}
                          preserveAspectRatio="none"
                        >
                          <path
                            d={`M ${bridge.startX} 2 L ${bridge.startX} 26 L ${bridge.endX} 26 L ${bridge.endX} 44`}
                            fill="none"
                            stroke="#0096B9"
                            strokeWidth="2.5"
                            strokeDasharray="6 5"
                            vectorEffect="non-scaling-stroke"
                          />
                          <polygon
                            points={`${bridge.endX},51 ${bridge.endX - 6},41 ${bridge.endX + 6},41`}
                            fill="#0096B9"
                          />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 1000 52" preserveAspectRatio="none">
                          <path
                            d="M 850 2 L 850 26 L 150 26 L 150 44"
                            fill="none"
                            stroke="#0096B9"
                            strokeWidth="2.5"
                            strokeDasharray="6 5"
                            vectorEffect="non-scaling-stroke"
                          />
                          <polygon points="150,51 144,41 156,41" fill="#0096B9" />
                        </svg>
                      )}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default Pathway;
