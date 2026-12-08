import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X } from 'lucide-react';
import topProductsData from '../data/topProducts.json';
import { useMobileOptimization } from '../hooks/useMobileOptimization';
import { useRouter } from '../hooks/useRouter';
import { trackElementClick } from '../lib/posthog';
import { buildAffiliateUrl } from '../lib/utm-builder';

/**
 * StickyMobileCTA - Contextual sticky bar for mobile blog posts.
 *
 * Redesigned 2026-12-08 (gas-pedal wave 1): the old always-on bar earned
 * 22 dismisses per click in 90 days. Now it is polite and contextual:
 *  - Blog posts only (/never-hungover/:slug), never on money pages or home.
 *  - Appears only past 40% scroll depth (engaged readers).
 *  - AFFILIATE_EXEMPT posts never show it: exempt posts carry zero affiliate
 *    links in their content, so we gate on an affiliate link existing inside
 *    <main>. The bar itself renders outside <main>, so it never self-matches.
 *  - Slim single line: "Top pick: <product>" + "Check price".
 *  - Dismiss remembered for the session (sessionStorage, try/catch).
 *
 * Tracking: element_ids mobile-sticky-cta-primary / mobile-sticky-cta-dismiss
 * are unchanged so dashboards stay continuous. The affiliate click itself is
 * counted by the global listener (useAffiliateTracking) via the anchor's
 * data-component-id / data-placement — no per-button affiliate onClick.
 *
 * Pattern #12: orange CTA. Pattern #16: z-40 above content, below modals.
 */

const SCROLL_DEPTH_THRESHOLD = 0.4;
const DISMISS_KEY = 'sticky-cta-dismissed';

function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export default function StickyMobileCTA() {
  const product = topProductsData[0];
  const { currentPath } = useRouter();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(readDismissed);
  const ticking = useRef(false);
  const { hapticFeedback } = useMobileOptimization();

  // Blog post pages only (not the /never-hungover listing).
  const isBlogPost = /^\/never-hungover\/./.test(currentPath);

  const updateVisibility = useCallback(() => {
    ticking.current = false;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const depth = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (depth < SCROLL_DEPTH_THRESHOLD) {
      setVisible(false);
      return;
    }
    // Monetizable = the post content carries at least one AFFILIATE link
    // (amzn.to short link or our tag). AFFILIATE_EXEMPT posts have none, so
    // this respects the exemption without duplicating the slug list. A plain
    // untagged amazon.com citation must NOT count — an exempt safety post may
    // legitimately cite one, and matching it would leak the CTA there.
    const monetizable = !!document.querySelector(
      'main a[href*="amzn.to"], main a[href*="tag=dhmguide-20"]'
    );
    setVisible(monetizable);
  }, []);

  const handleScroll = useCallback(() => {
    if (!ticking.current) {
      ticking.current = true;
      window.requestAnimationFrame(updateVisibility);
    }
  }, [updateVisibility]);

  useEffect(() => {
    setVisible(false);
    if (dismissed || !isBlogPost) return undefined;
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Evaluate immediately: covers restored scroll positions / anchor jumps.
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [dismissed, isBlogPost, currentPath, handleScroll]);

  if (dismissed || !isBlogPost || !visible) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Private mode / blocked storage: in-memory dismiss still applies.
    }
    trackElementClick('mobile_sticky_cta_dismiss', {
      product_name: product.name,
      element_id: 'mobile-sticky-cta-dismiss',
    });
  };

  const handleClick = () => {
    hapticFeedback('light');
    trackElementClick('mobile_sticky_cta_click', {
      product_name: product.name,
      price: product.price,
      placement: 'sticky_bottom',
      element_id: 'mobile-sticky-cta-primary',
    });
  };

  const href = buildAffiliateUrl(product.affiliateLink, {
    componentId: 'mobile-sticky-cta-primary',
  });

  return (
    <div
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)] animate-in slide-in-from-bottom duration-300"
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid #E7E3DB', // --color-border
        boxShadow: '0 -1px 2px rgb(26 29 26 / 0.04), 0 -8px 24px -8px rgb(26 29 26 / 0.08)',
      }}
      role="complementary"
      aria-label="Top pick quick link"
    >
      <div className="flex items-center gap-2 pl-4 pr-1 py-1">
        <p className="flex-1 min-w-0 text-sm text-gray-700 truncate">
          Top pick: <span className="font-semibold text-gray-900">{product.name}</span>
        </p>

        <a
          href={href}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          data-placement="mobile_sticky_cta"
          data-product-name={product.name}
          data-component-id="mobile-sticky-cta-primary"
          onClick={handleClick}
          // Inline min sizes: calculator-enhancements.css has an unlayered
          // mobile rule (button/input 44px) that outranks Tailwind's layered
          // utilities, so the 48px touch target must be inline.
          style={{ minHeight: '48px' }}
          className="flex-shrink-0 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 active:opacity-90 text-white px-4 rounded-lg text-sm font-semibold whitespace-nowrap flex items-center transition-all"
        >
          Check price
        </a>

        <button
          onClick={handleDismiss}
          aria-label="Dismiss"
          style={{ minHeight: '48px', minWidth: '48px' }}
          className="flex-shrink-0 text-gray-400 hover:text-gray-600 active:opacity-90 flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
