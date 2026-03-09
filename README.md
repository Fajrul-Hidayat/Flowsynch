# FlowSync Landing Page

A production-ready, fully responsive landing page built with vanilla HTML5, CSS3, and JavaScript. Zero dependencies, zero build step — open `index.html` directly in any modern browser.

## 📁 File Structure

```
landing-page/
├── index.html              — Full semantic HTML document
├── css/
│   └── style.css           — Organized stylesheet (design tokens → sections → media queries)
├── js/
│   └── script.js           — All JS interactions (annotated)
└── assets/
    └── images/
        ├── hero-mockup.png     — Dashboard hero image
        └── overview-visual.png — Product overview illustration
```

## 🎨 Design System

| Token | Value |
|---|---|
| Primary | `#5B5EF4` (Indigo) |
| Secondary | `#8B5CF6` (Violet) |
| Accent | `#06B6D4` (Cyan) |
| Success | `#10B981` (Green) |
| Warning | `#F59E0B` (Amber) |
| Background | `#08080F` |
| Font | Plus Jakarta Sans (Google Fonts) |

All tokens live in `:root` in `style.css` — change a variable there to retheme the entire page.

## 🔤 Typography

**Font:** [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans)  
Loaded via Google Fonts with `preconnect` for optimized loading.

## ⚡ JavaScript Interactions

| Feature | Implementation |
|---|---|
| Sticky navbar | Scroll listener → `.is-scrolled` class |
| Mobile menu | Hamburger toggle with ARIA states |
| Smooth scroll | Anchor link interceptor with nav offset |
| Scroll reveals | `IntersectionObserver` → `.is-visible` with stagger |
| Testimonial slider | Vanilla slider: buttons, dots, touch swipe, autoplay |
| Counter animation | `requestAnimationFrame` ease-out cubic |
| Pricing toggle | Monthly/Annual switcher with animated price swap |
| CTA form | Email validation + loading state + ARIA live feedback |
| ScrollSpy | Active nav link highlighting |

## 📐 Responsive Breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | < 768px | Single column, hamburger nav |
| Tablet | ≥ 768px | 2-column hero, features 2-up |
| Desktop | ≥ 1024px | Side-by-side hero, features 3-up |
| Wide | ≥ 1280px | Largest type scale |

## 🚀 How to Run

Simply open `index.html` in a browser — no build tools, no server required.

For local development with live reload:
```bash
# Using VS Code Live Server extension, or:
npx serve .
```

## ♿ Accessibility

- Semantic HTML5 landmarks (`<header>`, `<main>`, `<footer>`, `<section>`, `<nav>`)
- ARIA labels on all icon buttons and interactive elements
- `prefers-reduced-motion` respected (animations disabled)
- Keyboard navigation for slider (Arrow keys) and menu (Escape)
- `:focus-visible` rings on all interactive elements

## 🎨 Customization

**Change brand colors:** Edit the CSS variables in `:root` inside `style.css`.  
**Update copy:** All text content is in `index.html` — search for the section comments.  
**Add/remove sections:** Each section has a clearly labeled comment block in both HTML and CSS.
