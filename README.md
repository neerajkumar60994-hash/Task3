# ApexPlanet Internship Website

A responsive four-page website built with **HTML**, **CSS**, and **vanilla JavaScript** only.

## Features

- Responsive navbar with a mobile hamburger menu
- Dark and light mode toggle with `localStorage` persistence
- Shared header and footer across all pages
- Home, About, Services, and Contact pages
- Smooth scrolling navigation
- Back-to-top button that appears after scrolling
- Image carousel with autoplay, previous/next buttons, and slide dots
- Project detail modal with close button, outside-click close, and `Esc` support
- Image gallery on the About page
- Contact form with real-time validation for name, email, phone, and message
- Google Maps iframe, office hours, and support details on the Contact page
- Animated counters powered by `IntersectionObserver`
- Semantic HTML, reusable components, and responsive layouts

## Folder Structure

```
project/
├── index.html
├── about.html
├── services.html
├── contact.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── images/
    ├── profile.svg
    ├── gallery-brand.svg
    ├── gallery-growth.svg
    └── gallery-team.svg
```

## Setup

1. Open the project folder.
2. Launch `index.html` in a browser, or use a local server for the best experience.

### Optional local server

If you want to run the project with a local server, you can use any simple static server, such as:

```bash
npx serve
```

or:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Notes

- The project is intentionally dependency-free.
- All interactions are handled with vanilla JavaScript.
- The SVG assets in `images/` are reused across the pages.
