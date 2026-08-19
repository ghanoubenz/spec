# Brand assets

## ⚠️ The logo currently on the site is a placeholder

`spec-flame.svg` plus the live-text "SPEC" wordmark is a **reconstruction**, not
official SPEC artwork. It approximates the navy wordmark and two-tone flame, but
the letterforms, proportions and exact colours are not guaranteed to match.

The SPEC Brand Guidelines state: *"Use official SPEC logo files only. Do not
alter proportions, colors, or spacing."* Replace this before the site is shown
publicly.

## Installing the real logo

**1.** Export the official logo as SVG (preferred) or a 2× PNG with a
transparent background, and save it as:

```
assets/img/spec-logo.svg
```

**2.** In `index.html`, there are **two** brand lockups — one in the `<header>`,
one in the `<footer>`. Replace this in both:

```html
<img class="brand__mark" src="assets/img/spec-flame.svg" alt="">
<span class="brand__word">SPEC</span>
```

with this:

```html
<img class="brand__full" src="assets/img/spec-logo.svg" alt="SPEC">
```

That is the whole change — `.brand__full` is already styled (38px in the header,
52px in the footer) and needs no CSS edit.

**3.** If the logo has a light/reversed variant for dark backgrounds, use it for
the footer lockup, which sits on Deep Navy.

## Other placeholder assets

| Path | Status |
|---|---|
| `assets/img/certs/` | **Empty.** The certification ticker falls back to text labels until badge files are added — see the README in that folder. |
| `assets/img/products/` | Real SPEC equipment photography, scraped from specoilandgas.com. Low resolution (max ~710px wide). |
| `assets/img/news/` | Real photography from the SPEC news archive. Good quality. |
