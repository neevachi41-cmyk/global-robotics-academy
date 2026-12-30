import React from 'react';

/**
 * Standardized two-tier Hero system (B1, B7, B12):
 * - variant="main": Full dark-navy grid hero for primary landing/pillar pages
 * - variant="simple": Compact light-blue editorial header with H1 for secondary pages
 */
const PageHero = ({
  variant = 'simple',
  eyebrow,
  title,
  accent,
  subtitle,
  children,
  align = 'left',
}) => {
  const isMain = variant === 'main';
  return (
    <section
      className={`gra-page-hero ${isMain ? 'gra-page-hero-main' : 'gra-page-hero-simple'}`}
    >
      <div className="wrap">
        <div
          className={`gra-page-hero-inner ${align === 'center' ? 'is-centered' : ''}`}
        >
          {eyebrow && <span className="gra-page-hero-eyebrow">{eyebrow}</span>}
          <h1>
            {title}
            {accent && (
              <>
                {' '}
                <span className="gra-page-hero-accent">{accent}</span>
              </>
            )}
          </h1>
          {subtitle && <p className="gra-page-hero-sub">{subtitle}</p>}
          {children && <div className="gra-page-hero-extra">{children}</div>}
        </div>
      </div>
    </section>
  );
};

export default PageHero;
