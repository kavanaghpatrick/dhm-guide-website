import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from '../components/CustomLink.jsx'
import { useSEO, generatePageSEO } from '../hooks/useSEO.js'
import topProductsData from '@/data/topProducts.json'
import ProductCardModern from '../components/modern/ProductCardModern.jsx'
import HomeBestPickCard from '../components/HomeBestPickCard.jsx'
import '../styles/theme-modern.css'

/**
 * Home (modern). The shortest buy path on the site: a short hero, the same top
 * three as /reviews, then the calculator. Built from the scoped `.theme-modern`
 * classes in src/styles/theme-modern.css.
 *
 * Orange means "buy on Amazon", so only the product cards use .btn-cta; the
 * internal CTAs use the brand-green primary or the bordered secondary.
 *
 * Conversion contract: affiliate CTAs live inside ProductCardModern, which
 * emits the plain <a> + data-* attributes the global click listener
 * (src/hooks/useAffiliateTracking.js) reads to fire `affiliate_link_click`.
 * There is intentionally NO onClick, since adding one would double-count.
 */

const EXPERIMENT_KEY = 'site-modern-v1'

// Same order as /reviews under its default "Our Pick" sort (score, high to low),
// so a reader who clicks through sees the same top three.
const topProducts = [...topProductsData].sort((a, b) => b.score - a.score).slice(0, 3)
const totalTested = topProductsData.length
const bestPick = topProducts[0]

/*
 * Hero money-funnel layout. Mobile DOM order puts the best-pick card right
 * after the headline + lead (112 of 133 affiliate clicks happen above 25%
 * scroll, so the card must sit in the first screen). At >=960px the card
 * moves to its own right column via grid areas, keeping the intro, the
 * pathway buttons AND the card all above the fold at 1366px.
 */
const heroGridCss = `
  .theme-modern .home-hero-money {
    display: grid;
    gap: var(--space-8);
    align-items: start;
  }
  @media (min-width: 960px) {
    .theme-modern .home-hero-money {
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
      grid-template-areas: "intro card" "paths card";
      column-gap: var(--space-16);
      row-gap: var(--space-8);
    }
    .theme-modern .home-hero-money__intro { grid-area: intro; }
    .theme-modern .home-hero-money__card  { grid-area: card; }
    .theme-modern .home-hero-money__paths { grid-area: paths; }
  }
`

const primary = {
  backgroundColor: 'var(--color-brand)',
  borderColor: 'var(--color-brand)',
  color: 'var(--color-on-brand)',
}

export default function HomeModern() {
  useSEO(generatePageSEO('home'))

  return (
    <div className="theme-modern">
      <style>{heroGridCss}</style>

      <section className="hero" data-testid="home-hero-modern" style={{ paddingBottom: 'var(--space-8)' }}>
        <div className="container">
          <div className="home-hero-money">
            <div className="home-hero-money__intro" style={{ maxWidth: '40rem' }}>
              <h1 className="hero__title">
                DHM supplements, compared on dose, price and evidence.
              </h1>

              <p className="lead hero__lead" style={{ marginBottom: 0 }}>
                DHM is a plant compound sold to prevent hangovers. Most of what is known comes
                from rats and mice, and no trial has tested DHM capsules on hangovers.
              </p>
            </div>

            <div className="home-hero-money__card">
              <HomeBestPickCard
                product={bestPick}
                totalTested={totalTested}
                experimentKey={EXPERIMENT_KEY}
              />
            </div>

            <div className="home-hero-money__paths">
              <div className="hero__actions" style={{ alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <Link className="btn btn-lg" style={primary} to="/reviews">
                  See all {totalTested} ranked
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link className="btn btn-secondary btn-lg" to="/compare">
                  Compare prices per dose
                </Link>
                <Link className="btn btn-secondary btn-lg" to="/dhm-dosage-calculator">
                  Get your dose
                </Link>
              </div>

              <p className="text-soft" style={{ fontSize: 'var(--text-small)', margin: 0 }}>
                We earn a commission if you buy through our links, at no cost to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <header className="section-head">
            <h2>The three we rank highest</h2>
          </header>

          <div className="picks-grid">
            {topProducts.map((product, index) => (
              <ProductCardModern
                key={product.id}
                product={product}
                index={index}
                experimentKey={EXPERIMENT_KEY}
                isWinner={index === 0}
              />
            ))}
          </div>

          <div
            className="cluster"
            style={{ justifyContent: 'center', marginTop: 'var(--space-12)' }}
          >
            <Link className="btn btn-secondary btn-lg" to="/reviews">
              Compare all {totalTested}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <span className="eyebrow">Dose</span>
            <h2>Work out how much to take</h2>
            <p className="lead">
              The calculator gives a starting dose from your weight and what you plan to drink,
              then shows the cheapest product that delivers it.
            </p>
            <div className="cta-band__actions">
              <Link className="btn btn-lg" style={primary} to="/dhm-dosage-calculator">
                Calculate your dose
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
