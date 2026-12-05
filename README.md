# BinduPara | বিন্দুপাড়া

**Round 1 frontend prototype · AetherMind 2026**

BinduPara is a proposed local skill development, employment, entrepreneurship and marketplace ecosystem for Bangladeshi women. It aims to preserve traditional skills while expanding access to training, dignified work and wider markets.

## Explore the prototype

- Cinematic scroll-controlled Bangladeshi craft village landing page.
- English and Bangla language modes.
- Demonstration login and sign-up screens that lead to the Learn interface.
- Learning and mentorship: district, interest, material preferences, illustrative learning paths, mentor cards and class enrollment.
- Find work: illustrative job listings and skill-review requests.
- Marketplace: district-based sample product discovery and a demo basket.
- Business tools: sample roadmaps, pricing arithmetic, inspection checklists and templated marketing examples.
- Bulk orders: illustrative supplier matching.
- My profile: example progress, work records and peer rankings.

## Run locally

No build step, packages or credentials are required. Serve this directory using a static HTTP server, for example:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000 in your browser.

The login and sign-up fields are prefilled with fictional demonstration values. Click the button to explore the interfaces; no real account is created.

## Source layout

| Path | Purpose |
| --- | --- |
| `index.html` | Static page shell, navigation and footer |
| `styles.css` | Responsive site styles |
| `app.js` | Mock screens, sample data and UI interactions |
| `i18n.js` | English and Bangla interface text |
| `village.js` | Browser-side scroll-controlled media rendering |
| `village.css` | Cinematic landing page styles |
| `assets/` | Illustrations, images, logo and video assets |

## Round 1 submission scope

This repository contains **only a static frontend mockup and documentation**. All names, mentors, job listings, prices, rankings and results are illustrative demo content. All interactive outputs use fixed sample data, simple browser-side filtering, templates or arithmetic. No backend, database, AI model, AI API, real authentication, payment, messaging, or live matching service is implemented. Account screens simulate navigation only; they do not collect or store credentials. Demo actions change temporary browser UI state, not real records.

The planned AI-backed recommendation, verification, employment matching, marketing and collaboration functionality is a future implementation, not part of this Round 1 repository.

Do not provide real personal information in the prototype.
