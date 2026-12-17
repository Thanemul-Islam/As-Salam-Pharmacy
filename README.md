# As-Salam Pharmacy

Static website for As-Salam Pharmacy Inc. — plain HTML, one stylesheet, one script. No build step.

```
my-project/
  index.html, about-us.html, team.html, services.html, patient.html, pill.html, refill.html, assistant.html, robot.html
  css/style.css   design system (colors, type, components, animations)
  js/main.js      shared header/footer, open-now status, scroll effects, forms
  js/i18n.js      language switcher engine (English / Español / বাংলা)
  js/lang-es.js   Spanish translations   (key = the exact English text in the page)
  js/lang-bn.js   Bengali translations
  js/chat.js      website assistant (rule-based: keywords -> answers written in the file)
  assets/img/     logo.png (emblem) + page images
```

Preview locally from `my-project/`:

```bash
python3 -m http.server 5173
```

The header and footer are rendered by `js/main.js` so every page stays in sync — edit nav links, hours or contact details there.

## Languages
The pages are written in English; `js/i18n.js` swaps in Spanish or Bengali text from `js/lang-es.js` / `js/lang-bn.js`.
If you add or change English text on a page, add the same English string as a key in both language files — any text
without an entry simply stays English. In the browser console, `I18N.missing("es")` lists untranslated strings on the
current page. Form values (like the refill option sent to the Google Form) always stay in English.

## Chat assistant
`js/chat.js` answers common questions (hours, refills, insurance, delivery, services…) in the visitor's language. It
runs entirely in the browser and can only say what is written in its `INTENTS` list — edit answers or add keywords
there. Medical questions and emergencies are redirected to the pharmacists / 911 / Poison Help.
The same assistant is built into the page `assistant.html` (any element with `id="chatInline"` makes `chat.js` render
the chat there instead of as the floating button). `team.html` holds the staff cards; PTCB badges are the
`.cert` spans on each technician/manager card.

## Link previews (WhatsApp, iMessage, Facebook…)
Every page has Open Graph tags pointing at `assets/img/og-image.png` (1200×630 logo card). Crawlers need an absolute
URL, so once the live address is known, change `content="assets/img/og-image.png"` to the full
`https://your-domain/assets/img/og-image.png` (and add an `og:url` tag) in each HTML file. Apps cache previews, so a
shared link may keep showing the old picture for a while; Facebook's Sharing Debugger can force a refresh.
