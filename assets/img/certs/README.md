# Certification badges

The certification ticker in the hero currently renders **text labels** with a
small amber check mark. That is a working fallback, not the intended final
state.

## Adding the badge artwork

**1.** Save each badge here, transparent PNG or SVG, ~120px tall or larger:

```
iso-9001.png   iso-14001.png   iso-45001.png   asme.png
api.png        ped.png         national-board.png   itp-qaqc.png
```

**2.** In `index.html`, find the certifications ticker (search for
`certs-ticker__group`). Each chip looks like this:

```html
<li class="cert-chip">
  <svg class="cert-chip__mark" …></svg>
  <span class="cert-chip__label">ISO 9001</span>
</li>
```

Add an `<img>` as the first child:

```html
<li class="cert-chip">
  <img class="cert-chip__logo" src="assets/img/certs/iso-9001.png" alt="ISO 9001">
  <svg class="cert-chip__mark" …></svg>
  <span class="cert-chip__label">ISO 9001</span>
</li>
```

The chip swaps itself from text to artwork as soon as the image loads —
`main.js` handles that, and the CSS is already in place. If a file is missing
the text simply stays, so a partial set is safe.

**Note:** there are **two** copies of the list (the ticker duplicates itself to
loop seamlessly). Update both, or only half the loop shows logos.

The `<img>` tags were removed from the markup because empty `src` paths produced
404s on every page load — untidy for a public repo. Add them back alongside the
files.

## Rights

ISO does not license its own logo to certified companies. The mark you are
entitled to display is issued by your certification body — Bureau Veritas, TÜV,
SGS, LRQA and so on. Use the artwork supplied with your certificate.
