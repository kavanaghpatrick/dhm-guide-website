import React from 'react';
import { Star } from 'lucide-react';
import topProducts from '../../data/topProducts.json';
import { Link as CustomLink } from '../../components/CustomLink';

/**
 * TopPickStrip — slim, honest affiliate block auto-injected by the blog
 * template right after a post's intro (before the first H2), data-driven
 * (112 of 133 affiliate clicks happen above 25% scroll depth, yet most
 * posts bury their first link far deeper).
 *
 * Shows the top 2 products from topProducts.json. No invented numbers,
 * no urgency — name, dose, price per serving and real Amazon rating only.
 *
 * Clicks are captured by the GLOBAL affiliate listener in
 * src/hooks/useAffiliateTracking.js (it watches every amazon anchor), so
 * there is deliberately NO onClick here — adding one would double-count.
 * The anchors carry data-component-id / data-placement for segmenting.
 */

// Mirror of AFFILIATE_EXEMPT in tests/content-quality.spec.js (2026-12-08).
// Strict-safety do-not-combine pages: NO affiliate CTAs, ever.
// The in-src `post.skipReviewsCta` flag does NOT cover these slugs (none of
// them set it), so the set is replicated here. Keep in sync with the test.
export const TOP_PICK_EXEMPT_SLUGS = new Set([
  'xanax-and-alcohol', 'eliquis-and-alcohol', 'blackout-drunk',
  'kava-and-alcohol', 'ativan-and-alcohol', 'seroquel-and-alcohol',
  'muscle-relaxers-and-alcohol', 'klonopin-and-alcohol',
  'oxycodone-and-alcohol', 'chest-pain-after-drinking',
  'lithium-and-alcohol', 'vomiting-blood-after-drinking',
  'black-stool-after-drinking', 'liver-pain-after-drinking',
  'methotrexate-and-alcohol', 'abilify-and-alcohol', 'keppra-and-alcohol',
  'alcohol-and-depression', 'severe-hangover-symptoms',
  'topiramate-and-alcohol', 'valium-and-alcohol',
  'anxiety-medication-and-alcohol', 'baclofen-and-alcohol',
  'sleep-aids-and-alcohol', 'is-drinking-every-day-bad',
  'olanzapine-and-alcohol', 'latuda-and-alcohol', 'warfarin-and-alcohol',
  'xarelto-and-alcohol', 'plavix-and-alcohol', 'tramadol-and-alcohol',
  'depakote-and-alcohol', 'breath-smells-like-alcohol-without-drinking',
  'ambien-and-alcohol', 'shortness-of-breath-after-drinking',
  'left-side-pain-after-drinking', 'st-johns-wort-and-alcohol',
  'swollen-lymph-nodes-after-drinking', 'yellow-eyes-after-drinking',
  'risperidone-and-alcohol', 'vraylar-and-alcohol',
  'hydrocodone-and-alcohol', 'fioricet-and-alcohol',
]);

// An amazon affiliate link already present in the content, or an
// inline-comparison-table marker (which renders affiliate links).
const EARLY_AFFILIATE_RE = /amzn\.to\/|amazon\.[a-z.]{2,10}\/|<!--\s*inline-comparison-table/i;

const TOP_PICK_MIN_CONTENT_LENGTH = 500;

/**
 * Whether the auto top-pick module should render for this post.
 * Skips: exempt safety pages, posts that opt out via skipReviewsCta,
 * very short posts, and posts whose first 30% of content already carries
 * an affiliate link or inline comparison table (don't double up).
 */
export const shouldShowTopPick = (post, fullContent) => {
  if (!post || !post.slug) return false;
  if (post.skipReviewsCta) return false;
  if (TOP_PICK_EXEMPT_SLUGS.has(post.slug)) return false;
  if (typeof fullContent !== 'string' || fullContent.length < TOP_PICK_MIN_CONTENT_LENGTH) return false;
  const earlySlice = fullContent.slice(0, Math.floor(fullContent.length * 0.3));
  if (EARLY_AFFILIATE_RE.test(earlySlice)) return false;
  return true;
};

const TopPickStrip = ({ postSlug }) => {
  const products = topProducts.slice(0, 2);
  if (products.length === 0) return null;

  return (
    <aside
      className="not-prose my-8 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:p-5"
      aria-label="Our top DHM picks"
      data-testid="post-top-pick"
    >
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-700">
          Our top DHM picks
        </p>
        <CustomLink
          to="/reviews"
          className="touch-target text-sm font-medium text-green-700 hover:text-green-800 underline underline-offset-2 whitespace-nowrap"
          data-placement="post-top-pick"
          data-component-id="post-top-pick-reviews-link"
          data-post-slug={postSlug}
        >
          All reviews
        </CustomLink>
      </div>
      <div className="flex flex-col gap-3">
        {products.map((product, index) => (
          <div
            key={product.id}
            className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-md bg-white border border-gray-200 px-4 py-3"
          >
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 leading-snug">
                {product.name}
                {product.badge && (
                  <span className="ml-2 text-xs font-medium text-gray-500">
                    {product.badge}
                  </span>
                )}
              </p>
              <p className="text-sm text-gray-600 flex items-center gap-1 flex-wrap">
                <span>{product.dhm} DHM</span>
                <span aria-hidden="true">·</span>
                <span>{product.pricePerServing}/serving</span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
                  {product.rating} ({product.reviews.toLocaleString()} ratings)
                </span>
              </p>
            </div>
            <a
              href={product.affiliateLink}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="touch-target px-5 py-3 min-h-[48px] bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              data-placement="post-top-pick"
              data-component-id={`post-top-pick-${index}`}
              data-product-name={product.name}
              data-post-slug={postSlug}
            >
              Check Price on Amazon
            </a>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default TopPickStrip;
