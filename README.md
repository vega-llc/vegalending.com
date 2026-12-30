# Vega LLC website

Static site for [vegalending.com](https://vegalending.com/). Open `index.html` locally for a quick preview. For browser tests, run `python3 -m http.server 8772 --bind 127.0.0.1` in a copy containing just the public site and open [the local preview](http://127.0.0.1:8772/). No build or package installation is required.

## Page structure

- AITerm is the featured Mac app. The three terminal examples are simulations. The Pro example replays a saved two-step routine. Finding files and explaining errors illustrate free features. The page never executes commands.
- The catalog separates available apps from previews. Each application has one article and a matching detail template. The filter matches space-separated values in `data-os`. Use `web ios` for browser apps that work on an iPhone or iPad and retain the Web badge. Navigation uses the original section and product anchors.
- The pricing section links to the product that handles billing. The site collects no payment details. Public developer tools link to their own repositories. Keep descriptions of internal work general, with no private links or implementation details.
- The product links and dated VegaRecall price schedule work with JavaScript disabled. The script adds interactive examples, filtering, image enlargement, menu behavior, address copying and automatic price updates.

## Content checks

Before changing a price, name or availability, check the owner’s public page and the current release. A project repository alone cannot establish availability. Update the card, detail template, pricing section and page metadata together as applicable.

| Product | Reference |
| --- | --- |
| AITerm | [Installation](https://ai-term.com/#install), [Free vs. Pro](https://ai-term.com/manual/free-vs-pro.html) and [runbooks](https://ai-term.com/manual/runbooks.html) |
| VegaRecall | [Purchase instructions](https://vegarecall.com/#buy) and [terms](https://vegarecall.com/trial-terms.txt) |
| PalmScan AI | [Reading prices](https://palmscanai.com/), [preview](https://palmscanai.com/scan) and [photo privacy](https://palmscanai.com/privacy) |
| HorologyRadar | [Public watch search](https://horologyradar.com/) |
| ExpenseOnTheGo | [Version 2.0 launch](https://expenseonthego.com/#launch) |
| BallisticTracker | [Waitlist](https://ballistictracker.com/#waitlist) |
| HushClear | [Development updates](https://hushclear.com/#features) |
| DispatchDesk | Labeled interface study. The inquiry link opens a draft addressed to dev@vegalending.com. |

The VegaRecall introductory price expires at 5:12 p.m. Eastern on January 28, 2027. The script reads the deadline from `.intro-price time` in `index.html` and uses the browser clock. Verify the $49 to $79 change on the card and pricing row with an open tab across the deadline. Disable JavaScript to check that both locations show the full schedule. The in-app price is authoritative.

## Buyer paths

- On mobile, check that All apps reaches the catalog and Explore our web apps jumps to PalmScan AI. Select iPhone & iPad and verify PalmScan AI and HorologyRadar under Available in your browser, then ExpenseOnTheGo and BallisticTracker under In development. Check that selecting a hidden app in the menu clears the filter.
- With Products expanded in the mobile menu, each link below it must activate on the first click or tap. Tabbing to Pricing should leave the list in place until activation.
- From Pricing, try the Pro example, run it, switch to Find files, then return to Run routine. Both steps should say Saved. For VegaRecall, verify distinct links to the trial, in-app instructions and sample search. For PalmScan, confirm both fictional excerpts open locally before any photo request.
- Links to these three products use fixed `utm_source=vegalending`, `utm_medium=referral` and a placement and action in `utm_content`. Preserve fragments after the query string. AITerm also accepts a [download referral](https://ai-term.com/assets/site/ref.js) in `ref`. Keep labels free of personal data. Only a payment confirmed by the destination product establishes a paid conversion.

## Visual assets

- Keep the original September 2026 AITerm captures unchanged. The BallisticTracker and ExpenseOnTheGo previews use actual captures. The palm photograph is an illustration. The search and transcript examples use fictional text.
- The landscape in `assets/vega-range.webp` is original generated artwork. The compact mark is derived from Vega’s existing logo. HushClear and HorologyRadar use their public site marks. The social sharing image is `assets/vega-social.jpg`.
- The site uses local images and system fonts. Full product captures load when their preview opens.

## Optional purchase measurement

The consent controls in `index.html` and `measurement.js` keep direct product links available. Only opted-in ordinary clicks use the referral handoff. The browser verifies that the receiving product supports measurement before navigating. The footer lets visitors withdraw and delete linked records. Respect browser privacy signals.

The private reporting service matches product referrals to verified transactions. It treats product visits and checkout attempts separately from paid customers. When adding or renaming a tracked link, update the destination allowlist on the product service before publishing the website. Keep payment checks and private reporting files outside this repository.

## Verification and deployment

Run `git diff --check`, `node --check script.js` and `xmllint --noout sitemap.xml`. Test the main links, platform filters, deep links, image enlargement, keyboard focus, mobile navigation and reduced motion. Verify that all assets and destinations resolve. Keep local output and private campaign material out of the public site.

GitHub Pages serves the repository root from `main` in `vega-llc/vegalending.com`. The `CNAME` file maps the domain and `.nojekyll` preserves static assets. Publishing requires separate approval. After an authorized deployment, verify the matching Pages workflow, domain and rendered assets. To roll back, revert the deployment commit and verify the resulting Pages run.
