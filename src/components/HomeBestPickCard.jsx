import React from 'react'
import { Star, ShoppingCart, ArrowRight } from 'lucide-react'
import { Link } from './CustomLink.jsx'
import { buildAffiliateUrl } from '../lib/utm-builder.js'

/**
 * HomeBestPickCard — compact above-the-fold "our pick" card for the modern
 * homepage (src/pages/Home.modern.jsx only).
 *
 * Why it exists: the homepage is the site's #1 traffic page with zero
 * affiliate clicks, while /reviews converts 40%+ of visitors. This puts the
 * single top-ranked product (from src/data/topProducts.json, never hardcoded)
 * in the first viewport with the proven orange "Check Price on Amazon" CTA,
 * plus a text path into the full /reviews breakdown.
 *
 * Conversion contract: the affiliate CTA is a plain <a> carrying the data-*
 * attributes the global click listener (src/hooks/useAffiliateTracking.js)
 * reads. Intentionally NO onClick — adding one would double-count.
 *
 * Honest-language contract: every claim on the card is read from the product
 * data (dose, purity, price, rating, review count). No invented percentages,
 * no urgency, and the commission disclosure lives in the same hero.
 *
 * @param {object} props
 * @param {object} props.product       - highest-scored entry from topProducts.json
 * @param {number} props.totalTested   - topProducts.json length, for honest "of the N we compared"
 * @param {string} props.experimentKey - tracking campaign key (kept for dashboard continuity)
 */
export default function HomeBestPickCard({ product, totalTested, experimentKey }) {
  const componentId = 'home-best-pick-cta'

  const rating = Number(product.rating) || 0
  const ratingLabel = rating.toFixed(1)

  return (
    <article
      className="card-raised"
      data-testid="home-best-pick"
      data-track="product"
      data-product-position={1}
      data-product-name={product.name}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
        // Winner emphasis, same treatment as the /reviews winner card: green
        // brand edge + border; orange stays reserved for the one buy CTA.
        boxShadow: 'inset 4px 0 0 0 var(--color-brand), var(--elev-2)',
        borderColor: 'var(--color-brand)',
        maxWidth: '26rem',
        width: '100%',
      }}
    >
      <span className="badge badge-brand" style={{ alignSelf: 'flex-start' }}>
        Our pick of the {totalTested} we compared
      </span>

      <div>
        <p
          className="text-soft"
          style={{
            margin: 0,
            fontSize: 'var(--text-small)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
          }}
        >
          {product.brand}
        </p>
        <h2 className="card-title" style={{ margin: 0 }}>{product.name}</h2>
      </div>

      <p
        className="cluster"
        style={{ margin: 0, gap: 'var(--space-2)', alignItems: 'center', fontSize: 'var(--text-small)' }}
      >
        <Star
          aria-hidden="true"
          style={{ width: 18, height: 18, fill: 'currentColor', color: 'var(--color-brand)' }}
        />
        <span>
          <strong>{ratingLabel}</strong> · {(product.reviews ?? 0).toLocaleString()} Amazon ratings
        </span>
      </p>

      <p style={{ margin: 0 }}>
        <strong style={{ fontSize: '1.375rem' }}>{product.price}</strong>{' '}
        <span className="text-soft" style={{ fontSize: 'var(--text-small)' }}>
          · {product.pricePerServing} per serving · {product.servings} servings
        </span>
      </p>

      <p className="text-soft" style={{ margin: 0, fontSize: 'var(--text-small)', lineHeight: 1.5 }}>
        Why it wins our ranking: {product.dhm} of DHM per serving at {product.purity} purity,
        the highest combined score of the {totalTested} products we compared.
      </p>

      <a
        className="btn btn-cta btn-block"
        style={{ minHeight: 48 }}
        href={buildAffiliateUrl(product.affiliateLink, {
          componentId,
          experimentKey,
          variant: 'modern',
        })}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        data-experiment-key={experimentKey}
        data-variant="modern"
        data-component-id={componentId}
        data-position-index={0}
        data-placement="home-best-pick"
        data-product-name={product.name}
      >
        <ShoppingCart aria-hidden="true" />
        Check Price on Amazon
      </a>

      <Link
        to="/reviews"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-1)',
          minHeight: 48,
          alignSelf: 'flex-start',
          color: 'var(--color-accent)',
          fontWeight: 600,
          fontSize: 'var(--text-small)',
        }}
      >
        See how it ranks against the other {totalTested - 1}
        <ArrowRight aria-hidden="true" style={{ width: 16, height: 16 }} />
      </Link>
    </article>
  )
}
