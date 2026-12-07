import React from 'react';

/**
 * Connected 2-row x 3-column flowchart (collapsing to vertical flow on mobile/tablet).
 */
const FlowchartGrid = ({ steps }) => {
  const firstRow = steps.slice(0, 3);
  const secondRow = steps.slice(3, 6);

  const renderRow = (rowSteps, isFirstRow) => (
    <div className="structure-steps structure-row">
      {rowSteps.map((step, index) => (
        <div
          className={`structure-step ${index < rowSteps.length - 1 ? 'has-next-arrow' : isFirstRow ? 'is-row-end' : ''}`}
          key={step.number}
        >
          <div className="step-header">
            <span className="step-number">{step.number}</span>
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
      ))}
    </div>
  );

  return (
    <div className="flowchart-wrapper">
      {renderRow(firstRow, true)}

      {secondRow.length > 0 && (
        <>
          <div className="flowchart-connector" aria-hidden="true">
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
          </div>
          {renderRow(secondRow, false)}
        </>
      )}
    </div>
  );
};

export default FlowchartGrid;
