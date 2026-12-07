# Well Met Website — Hybrid Editorial Build

Static, zero-build editorial website ready for `JessicaOg/matchmaking-website` (GitHub Pages / Cloudflare Pages / Vercel).

## Files

- `index.html`: 9-section Hybrid flagship page (Hero, The Well Met Difference + *"Introduced, not swiped"* cards, How It Works + self-drawing SVG note, Meet the Founder, Monthly Mixers Candlelit Salon, Cities, Discretion & Standards, Membership Inquiry, FAQ & Closing CTA).
- `apply.html`: 6-step inclusive intake wizard with progress bar, `localStorage` draft autosave, mobile one-question-per-screen mode, *"why we ask"* microcopy, minimum age 21 validation, 5 curated photos + 2 raw camera frames, accessible inline errors, and a personal-review confirmation screen.
- `privacy.html`: Privacy Policy placeholder prepared for counsel review.
- `terms.html`: Terms of Membership Inquiry placeholder prepared for counsel review.
- `styles.css`: Warm ivory (`#f8f2e9`), espresso (`#221612`), deep oxblood (`#6e1f26`), and soft antique gold (`#b09464`) design system with arch/oval cutouts and `prefers-reduced-motion` support.
- `site.js`: Lenis + GSAP ScrollTrigger choreography (with full fallback), scroll progress hairline, cursor candlelight glow, magnetic buttons, cookie notice, and multi-step wizard logic.

## Before Going Live

1. **Connect encrypted Supabase intake:** Set `WELL_MET_CONFIG.FORM_ENDPOINT` at the top of `site.js` to your private Supabase Edge Function / intake endpoint before launch (private applicants and photos should never go to third-party email forwarders).
2. **Add custom photography:** Replace the Hero Editorial Salon frame and Discretion Camera Verification oval slot with original, non-stock photography (see the Assets Checklist below).
3. **Legal review:** Have NY counsel finalize `privacy.html` (insert contact email & effective date) and `terms.html` before accepting live applications.
4. **Confirm domain & OG URLs:** Update `<meta property="og:image">` with your live HTTPS domain URL once deployed.
