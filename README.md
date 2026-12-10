# As-Salam Pharmacy

Static website for As-Salam Pharmacy Inc. — plain HTML, one stylesheet, one script. No build step.

```
my-project/
  index.html, about-us.html, services.html, patient.html, pill.html, refill.html
  css/style.css   design system (colors, type, components, animations)
  js/main.js      shared header/footer, open-now status, scroll effects, forms
  assets/img/     logo.png (emblem) + page images
```

Preview locally from `my-project/`:

```bash
python3 -m http.server 5173
```

The header and footer are rendered by `js/main.js` so every page stays in sync — edit nav links, hours or contact details there.
