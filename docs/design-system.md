# Berean — Design System

**Source of truth for every UI task. Read this before touching a screen.**
`AGENTS.md` carries the short form of these rules; this document carries the
values, the reasons and the traps.

Do not re-open the direction in an implementation task. If something here is
wrong, change it here first, then in the code — one edit, in that order.

> **Batches 1a, 0a, 0b and 1b have landed.** The tokens (§1–§5) and primitives
> (§6) in this document exist in `globals.css`, and the chrome in §8 —
> `Header`, `ReadingHeader`, `FormHeader`, `AuthHeader`, the theme toggle and
> the sliding nav indicator — exists in `components/`. The honesty pass is
> closed: the bell, the dead heart/share/bookmark affordances, the invented
> figures and the decorative eyebrows are gone, and every figure left on screen
> traces to a query or a prop.
>
> Read §1–§8 as a description of the system as it is. The Classes index and
> class detail redesign are implemented in §6.9–§6.10; their validation boundary
> is recorded in §6.11. Home's Batch 3 composition is recorded in §10.1.
> The lesson composer (`createInsight`), Profile library rows (`Edit profile`,
> reflections, reading settings), and sermon sub-tabs remain unbuilt until their
> own change. The retained `CoverCloth` gate is not permission to expand scope.

---

## 0. The direction, in one paragraph

> Berean is a lamplit reading room for your church: the app is the lamp, the
> week's Word is open on the table, and the rail down the reading edge shows how
> far in you are.

**The one memorable element is the ribbon**, in the two forms that measure
something real:

| Where | What it is | Why it is true |
| --- | --- | --- |
| Lesson reading | A brass rail down the reading edge, length set by real scroll position | Scroll position is measured |
| Bottom nav | The 3px brass bar that slides between tabs | The current route is known |

Both are one object seen twice: a brass marker showing where you are — a position
in a page, and a position in the app. Its companion is the **margin note**:
marginalia is the authentic personal-library gesture, and `lesson.margin_note` is
already real.

**The pillars of distinctiveness** are the dark indigo atmosphere, the generated
cover cloth, the glass navigation and the brass rail. Cream-and-brass ornament
carries none of it.

**Dark is the hero theme**, designed first, lamplit and warm — never pure black.
Light is a warm *neutral*, deliberately not parchment.

---

## 1. Colour

Two tiers. **Primitives** name a hue and are never referenced by a component.
**Semantic tokens** name a job and are the only tier a component rule may use.

### 1.1 Primitives

```css
:root {
  /* Dark — "Lamplit Room" */
  --indigo-950: #141A29;  /* page ground */
  --indigo-900: #1D2438;  /* raised: cards, sheets, opaque nav */
  --indigo-800: #252D45;  /* sunken: inputs, pressed rows */
  --indigo-700: #2C3550;  /* hairline dividers */
  --indigo-500: #707BA0;  /* control borders */
  --lamp-100:   #F0E9DC;  /* primary text — warm lamplight, never white */
  --slate-400:  #9BA3B7;  /* secondary text, metadata */
  --brass-400:  #E3B666;  /* accent on dark */
  --sage-400:   #8FB89A;  /* community marker on dark */
  --clay-400:   #E08B7D;  /* destructive on dark */

  /* Light — "Day Room" */
  --paper-100:  #F5F4F2;  /* page ground — warm neutral, NOT parchment */
  --paper-200:  #EAE8E4;  /* sunken: inputs */
  --paper-300:  #DFDCD6;  /* dividers */
  --white:      #FFFFFF;  /* raised surfaces */
  --ink-900:    #16203A;  /* primary text — the brand indigo, deepened */
  --ink-500:    #5D6474;  /* secondary text */
  --ink-400:    #7C8390;  /* control borders */
  --brass-600:  #B8863B;  /* accent FILL only */
  --brass-700:  #A87730;  /* rail + nav indicator only */
  --brass-800:  #8A5F14;  /* accent AS TEXT only */
  --sage-600:   #4F6B52;  /* community marker on light */
  --clay-600:   #A6493A;  /* destructive on light */
}
```

**Three brass steps, one job each.** 600 fills, 700 marks a position, 800 is
text. Merging any two of them breaks a measured contrast requirement (§1.4).
If you need a fourth brass, you have misdiagnosed the problem.

### 1.2 Semantic tokens

`--bg` · `--bg-raised` · `--bg-sunken` · `--text` · `--text-muted` ·
`--text-on-accent` · `--line` · `--line-strong` · `--accent` · `--accent-text` ·
`--accent-soft` · `--rail` · `--community` · `--danger` · `--danger-soft` ·
`--focus-ring` · `--glass-solid` · `--glass-fill` · `--glass-border`

Components reference **only these**. A component rule containing a raw hex is a
bug, and `.review-question.answered`'s paper-on-brass was exactly that bug.

### 1.3 Theme blocks

```css
/* Light is the default. Everything else lives here. */
:root,
:root[data-theme='light'] {
  color-scheme: light;
  --bg: var(--paper-100);
  --bg-raised: var(--white);
  --bg-sunken: var(--paper-200);
  --text: var(--ink-900);
  --text-muted: var(--ink-500);
  --line: var(--paper-300);
  --line-strong: var(--ink-400);
  --accent: var(--brass-600);
  --accent-text: var(--brass-800);
  --rail: var(--brass-700);
  --community: var(--sage-600);
  --danger: var(--clay-600);
  --glass-solid: rgba(248, 247, 244, 1);
  --glass-fill: rgba(248, 247, 244, 0.92);
  --shadow-1: 0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04);
}

/* One mechanism, two selectors. Both copies must be edited together. */
:root[data-theme='dark'] { /* …see below… */ }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { /* …identical block… */ }
}
```

The dark block:

```css
color-scheme: dark;
--bg: var(--indigo-950);
--bg-raised: var(--indigo-900);
--bg-sunken: var(--indigo-800);
--text: var(--lamp-100);
--text-muted: var(--slate-400);
--line: var(--indigo-700);
--line-strong: var(--indigo-500);
--accent: var(--brass-400);
--accent-text: var(--brass-400);
--rail: var(--brass-400);
--community: var(--sage-400);
--danger: var(--clay-400);
--glass-solid: rgba(24, 32, 54, 1);
--glass-fill: rgba(24, 32, 54, 0.94);
--shadow-1: none;   /* elevation is lightness on dark, not shadow */
```

**Three states must be correct**: `system` sets no `data-theme` attribute so the
media query decides; explicit `light` is protected from a dark OS by the
`:not([data-theme='light'])` guard; explicit `dark` wins outright. The
duplication between the attribute block and the media block is unavoidable
without a preprocessor — it is one logical block written twice, and both copies
change together.

> `light-dark()` would remove the duplication. It is too new for this audience's
> WebViews; revisit only alongside a real fallback story.

### 1.4 Contrast — measured values

Re-measure with a real tool in both themes from the *rendered* background before
reporting any of these as passing. Arithmetic is not a measurement.

| Pair | Theme | Ratio | Requirement |
| --- | --- | --- | --- |
| `--text` on `--bg` | dark | 14.4:1 | 4.5 ✓ |
| `--text-muted` on `--bg` | dark | 6.87:1 | 4.5 ✓ |
| `--accent` on `--bg` | dark | 9.22:1 | 4.5 ✓ |
| `--text` on `--bg` | light | 14.7:1 | 4.5 ✓ |
| `--text-muted` on `--bg` | light | 5.40:1 | 4.5 ✓ |
| `--accent-text` on `--paper-100` | light | 5.13:1 | 4.5 ✓ |
| `--accent` on `--paper-100` | light | **2.94:1** | fills only — never text, never a marker |
| `--rail` on `--paper-100` | light | 3.57:1 | 3.0 ✓ |
| `--rail` on `--white` | light | 3.93:1 | 3.0 ✓ |
| `--line-strong` on `--bg-sunken` | dark | 3.27:1 | 3.0 ✓ |
| `--line-strong` on `--bg` | dark | 4.16:1 | 3.0 ✓ |
| `--line-strong` on `--white` | light | 3.81:1 | 3.0 ✓ |
| `--line-strong` on `--paper-100` | light | 3.47:1 | 3.0 ✓ |

**Hard rules that follow from the table:**

- **Text on a brass fill is always ink.** `--text-on-accent: var(--ink-900)` in
  **both** themes — the one token that does not change between them. Ink on
  `#E3B666` is 8.57:1 and on `#B8863B` is 5.00:1; warm off-white on the dark
  brass is **1.56:1**, which is why this is a rule and not a taste.
- **`--accent` is fills. `--accent-text` is the only token allowed in a `color:`
  declaration.** `--gold` as body text in `.auth-card a`, `.small-link` and
  `.profile-links` fails on cream today.
- **A control's border is the one place 3:1 non-text contrast is required.**
  `--line-strong` is for control boundaries; `--line` is the much quieter
  hairline for dividers, which carry no such requirement.
- **`--rail` and the nav indicator read the same token**, so the two instances of
  the ribbon can never drift apart. On dark it equals `--accent`; on light it must
  not.

### 1.5 One hue, one meaning

| Hue | Meaning | Where it may appear |
| --- | --- | --- |
| Brass | **your place** | rail, nav indicator, folio numeral, focus ring |
| Sage | **the room** | community marker, prayer confirm, thought count |
| Clay | **destructive** | danger fills, error text |

They never swap, and **no cloth ground or motif may use brass, sage or clay**
(§7.2). Brass never becomes a button fill: a primary button is ink, or brass
stops meaning *your place* the moment it also means *submit*.

---

## 2. Type

Two production families, both self-hosted through `next/font/local`: one static serif and one variable sans.

| Role | Family | Content contract |
| --- | --- | --- |
| Display | **Berean Serif** | Headings, including live names and titles; complete Home greeting; folio numerals; scripture quotations |
| Interface and body | **Hanken Grotesk** | Controls, metadata, descriptions, prayers, thoughts, summaries and long-form reading prose |

Display role overrides content origin. Berean Serif is a static 600 normal, optical-size-20 instance; never request or synthesize another serif weight or style. Hanken remains the 100–900 variable interface face. Do not use `:lang()` for font routing. Class-detail names and lesson titles now follow the display rule; descriptions, leader lists and metadata remain Hanken.

### 2.1 Subsets and the Yoruba gate

Production loading is intentionally asymmetric:

```ts
localFont({
  src: './fonts/berean-serif/BereanSerif-SemiBold.woff2',
  variable: '--font-serif',
  weight: '600',
  style: 'normal',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Times New Roman',
})
localFont({
  src: './fonts/hanken/HankenGrotesk-Yoruba.woff2',
  variable: '--font-interface',
  weight: '100 900',
  display: 'swap',
  preload: true,
})
```

Berean Serif owns display headings, the complete greeting, folios and scripture quotations. The single combined local Hanken variable font owns body and interface text, so base letters and combining marks cannot be separated by Google unicode-range files. The production gate checks realistic Yoruba clusters
across precomposed acute/grave forms, decomposed mark sequences and plain letters
rather than treating an invalid consonant-plus-tone sample as orthography.

The admin-only `/dev/cloth` gate compares production Berean Serif and local Hanken with route-local Google-split Hanken and Source Serif 4 controls. Noto Serif and Fraunces are removed. No control font ships on production screens.

Render the exact NFC string and inspect each difficult cluster at 14px, 16px,
19px, 22px, 24px, 30px and 32px in both themes:

```
m̀ M̀ ḿ Ḿ ǹ Ǹ Ń ń Ẹ́ Ọ̀ ẹ̄ ṣ Ṣ ọ ẹ ị ụ ṅ Àmín Ọ̀rọ̀ Ẹ̀mí ìgbàgbọ́
```

Also render individually inspectable `m̀`, `M̀`, `ḿ`, `Ḿ`, `ǹ`, `Ǹ`, `Ń`, `ń`,
`Ẹ́`, `Ọ̀`, `ẹ̄`, `ṣ`, `Ṣ`, `ọ`, `ẹ`, `ị`, `ụ` and `ṅ`. Keep `ɓ`, `ɗ`, `ƙ`
and `₦` as separately labelled known production coverage gaps. Keep one separately
labelled `ṣ́` row as an invalid-orthography diagnostic; it is not valid Yoruba
orthography because tone marks sit on vowels and syllabic nasals. A labelled NFD
`n` + U+0301 diagnostic sits beside NFC `ń` to make the normalization requirement
observable. Use Chrome Rendered Fonts and cold-cache network requests from a
production build; record physical resources, mark placement, spacing, line metrics
and exact transfer weights. NFC consistency is a data-integrity rule, not a shaping
repair.

The gate also renders real profile/leader names in the complete Berean Serif Home greeting composition.

**Production result, 2026-10-31 — combined local Hanken.** Chrome Rendered
Fonts kept all 18 realistic clusters entirely in Hanken Grotesk: `m̀`, `M̀`, `ḿ`,
`Ḿ`, `ǹ`, `Ǹ`, `Ń`, `ń`, `Ẹ́`, `Ọ̀`, `ẹ̄`, `ṣ`, `Ṣ`, `ọ`, `ẹ`, `ị`, `ụ`
and `ṅ`. The Hanken interface/body contract therefore **passes**. The NFD `n` +
U+0301 diagnostic and the separately labelled, invalid-orthography `ṣ́` row also
stay in the combined Hanken file.

The known upstream gaps `ɓ`, `ɗ`, `ƙ` and `₦` fall back to Arial; they are labelled
as exceptions and are not part of the realistic Yoruba contract. In particular,
both `ɓ` and `₦` were confirmed as browser fallbacks. The route-local Google-split
control still falls back to Arial for `m̀`, `M̀`, `ḿ`, `Ḿ`, `ǹ`, `Ǹ`, `ṣ`, `Ṣ`,
the NFD diagnostic and invalid `ṣ́`; it keeps the other ten realistic clusters in
Hanken. This split-control failure and local-font pass isolate unicode-range
splitting as the cause rather than Hanken's available Yoruba glyphs.

Source Serif 4 remains only as the route-local upstream split control for Berean Serif. It is not a production candidate.

**Automated production-browser result, 2026-11-04 — Berean Serif and Hanken.** Chrome Rendered Fonts kept all 18 realistic clusters and the full NFC phrase at every tested 14–32px size entirely in the expected local production face in both theme scopes. Berean uses `BereanSerif-SemiBold`; Hanken uses `HankenGrotesk`. The NFD `n` + U+0301 diagnostic and invalid-orthography `ṣ́` row also remain in their respective local files. The labelled coverage gaps `ɓ`, `ɗ`, `ƙ` and `₦` fall back to Times New Roman for Berean and Arial for Hanken.

The 44px and 70px production samples have no visible mark clipping at line-height 1.05. A separate two-line capital stress fixture compares 1.05 and 0.98 at both sizes: the tighter setting crowds adjacent stacked marks, so production retains 1.05. Canvas ink bounds exceeding a line box do not, by themselves, establish clipping; the verdict uses the rendered samples. The 24px scripture sample remains selected over 22px for its more comfortable reading texture. Both quote sizes wrap to two lines in the 360px gate and one line at 768px.

The six-screen automated matrix passes 360px, 768px, 320px reflow and CSS 200% resize in both themes after the preview-width fix. The reader remains Hanken 18px/1.65 with a 530px measure, approximately 65 characters per line for the sampled prose. Delaying font responses by one second on four cold Home loads produced a maximum observed layout-shift sum of 0.000061. See `docs/typography-audit-2026-11-04.md` for scope and exceptions. These are automated observations, not the developer's signed-in browser/RLS sign-off required by `AGENTS.md`.

### 2.2 Roles and scale (rem, root 16px)

| Token | Size / line-height | Family | Weight | Used for |
| --- | --- | --- | --- | --- |
| `--text-display` | 2.75rem / 1.05 | Berean Serif | 600 | Complete Home greeting and Classes index title |
| `--text-title` | 1.875rem / 1.08 | Berean Serif | 600 | Class, lesson and sermon content titles |
| `--text-heading` | 1.375rem / 1.2 | Berean Serif | 600 | Section and compact display headings |
| `--text-reading` | 1.1875rem / 1.62 | Hanken | 400 | Long-form reading prose |
| `--text-body` | 1rem / 1.55 | Hanken | 400 | UI body and all live list/card text |
| `--text-ui` | 0.875rem / 1.45 | Hanken | 450 | Buttons, fields, list metadata |
| `--text-label` | 0.75rem / 1.3 | Hanken | 600 | Labels and badges |
| `--text-micro` | 0.6875rem / 1.2 | Hanken | 600 | Rail readout and nav labels |

Reading measure remains `--measure: 34rem`. Fixed headings use `text-wrap: balance`;
paragraphs use `text-wrap: pretty`. Heading and quote roles may render live values in Berean Serif; summaries, descriptions and prose remain Hanken. The single-line `--text-title` table entry uses 1.08, but the wrapped class-detail title overrides it to 1.2 leading (never below 1.15). From 768px its 224px cover uses `--text-heading` at the same 1.2 leading. Classes shelf titles use `--text-body` at 1.3. These are explicit family/weight/size/line-height declarations, not `--type-*` or `--tracking-*` aliases.

### 2.3 Resolved role map

- Berean Serif 600 normal: display headings and names, scripture quotations, folio numerals and brand marks.
- Hanken: controls, metadata, descriptions, summaries, prayers, thoughts, posts, margin notes, loading copy and long-form lesson/sermon prose.
- Classes index/detail titles and lesson titles use Berean; leader lists, metadata, descriptions and access/empty notes use Hanken.

### 2.4 NFC and identifiers

Human-readable content is trimmed and NFC-normalized at write boundaries, with a
defensive read normalization for legacy values. The normalization change lands in
its own commit. It never rewrites IDs, existing slugs, URLs, email addresses,
passwords, auth/session values, invite codes or usernames.

Usernames keep their separate canonical rule: trim, lowercase, null when empty,
validate `^[a-z][a-z0-9_]{2,19}$`, and enforce uniqueness on `lower(username)`.

### 2.5 Payload

Berean Serif and Hanken each preload one local WOFF2. Google-split Hanken and Source Serif 4 exist only on the admin preview route; Noto Serif and Fraunces are retired.

Berean Serif is a Modified Version of Source Serif 4 under SIL OFL 1.1, renamed because “Source” is a Reserved Font Name. The static file is `wght` 600, `opsz` 20, 41,776 bytes, SHA-256 `7dfcc4fe15ec96ace5baed7003cfc09089d90ba5f567b7d7c6c61c3c0082122c`. Never call the production family “Source Serif.”

The local asset is derived from the official Google Fonts OFL source at commit
`6c1dbe27dcf7d817d4b62cec033ba77fa8e2a5ec`:

- source: `https://github.com/google/fonts/blob/6c1dbe27dcf7d817d4b62cec033ba77fa8e2a5ec/ofl/hankengrotesk/HankenGrotesk%5Bwght%5D.ttf`;
- source SHA-256: `813b3f8fa0965405669a89b38e51bbefd95eef6b8e20d1cb2d8c10cce062662f`;
- output: `app/fonts/hanken/HankenGrotesk-Yoruba.woff2`, 48,268 bytes (47.1 KiB);
- output SHA-256: `035c16d66e238e3b50747094e5a0040afb7d6e1e64db0fa86353d991df225c88`;
- variable axis: `wght` 100–900; license: SIL OFL 1.1 in the adjacent `OFL.txt`.

The exact one-off build command recorded in `app/fonts/hanken/PROVENANCE.md` is:

```sh
python build-hanken-yoruba.py "HankenGrotesk[wght].ttf" HankenGrotesk-Yoruba.woff2
```

The supplied asset and provenance files are immutable inputs to the app; fontTools
and Brotli are not application dependencies.

| Route / family | Scope | Files requested | Encoded bytes | KiB |
| --- | --- | ---: | ---: | ---: |
| Berean Serif static 600 | production | 1 | 41,776 | 40.8 |
| Hanken combined variable | production | 1 | 48,268 | 47.1 |
| `/home` production total | production | 2 | 90,044 | 87.9 |
| Google control fonts beyond production | `/dev/cloth` only | 7 | 206,620 | 201.8 |
| `/dev/cloth` total | admin preview | 9 | 296,664 | 289.7 |

A cache-disabled production `/home` load requests exactly the two local app fonts once each, with no service worker: Berean Serif reports `content-length: 41776`, `encodedBodySize: 41776`, `decodedBodySize: 41776` and `transferSize: 42076`; Hanken reports `content-length: 48268`, `encodedBodySize: 48268`, `decodedBodySize: 48268` and `transferSize: 48568`. The encoded body total is 90,044 bytes and the browser-reported `transferSize` total is 90,644 bytes. No Fraunces, Google, Source Serif or control-font request appears on `/home`. The same cold-cache audit reports 296,664 encoded bytes and 299,364 transferred bytes for the nine `/dev/cloth` fonts; every response is HTTP 200. Home exposes exactly two unique font preloads. Re-enabling the cache and client-navigating Home → Classes → Home makes no font request and no full-document navigation. Route manifests may list fewer preload candidates than rendered control rows ultimately request.

---

## 3. Space, radius, elevation

### 3.1 Space — 4px base

`--space-1: 4px` · `-2: 8` · `-3: 12` · `-4: 16` · `-5: 24` · `-6: 32` ·
`-7: 48` · `-8: 64`

Group with space before lines: the gap between groups is ≥2× the gap within one.

### 3.2 Radius

`--radius-xs: 2px` (badges, folio square) · `--radius-sm: 6px` (buttons, inputs) ·
`--radius-md: 10px` (cards, cloth plates) · `--radius-lg: 16px` (sheets) ·
`--radius-nav: 20px` (floating nav ≥760px) · `--radius-pill`.

Nested surfaces add the padding to the outer radius.

### 3.3 Elevation

**Per-theme, and that is the point.** On dark indigo a drop shadow reads as
nothing, so dark carries elevation by lightness (`--bg` → `--bg-raised` →
`--bg-sunken`) plus a 1px border, with `--shadow-1: none`.

One shadow survives both themes because it is a **print** gesture, not a light
one: `--shadow-plate: 0 2px 0 var(--line)` — the letterpress edge `paper-card`
already has. Tokenised, used only on cloth plates.

### 3.4 Glass

Real `backdrop-filter` is permitted on exactly `.bottom-nav` and
`.reading-header`. Authoring headers are solid. Class detail has opaque faux-glass
chips over cloth, not a sticky header surface. The moving nav capsule and cloth
captions are also faux material with no filter.

```css
/* light */
--glass-solid: rgba(248, 247, 244, 1);
--glass-fill: rgba(248, 247, 244, 0.92);
--glass-sheen-top: rgba(255, 255, 255, 0.28);
--glass-sheen-bottom: rgba(255, 255, 255, 0);
--glass-border-color: rgba(22, 32, 58, 0.14);
--glass-inset-highlight: rgba(255, 255, 255, 0.72);
--glass-inset-shade: rgba(22, 32, 58, 0.08);
--glass-shadow: 0 8px 24px rgba(22, 32, 58, 0.10), 0 2px 6px rgba(22, 32, 58, 0.06);
/* dark */
--glass-solid: rgba(24, 32, 54, 1);
--glass-fill: rgba(24, 32, 54, 0.94);
--glass-sheen-top: rgba(240, 233, 220, 0.10);
--glass-sheen-bottom: rgba(240, 233, 220, 0);
--glass-border-color: rgba(255, 255, 255, 0.16);
--glass-inset-highlight: rgba(240, 233, 220, 0.14);
--glass-inset-shade: rgba(0, 0, 0, 0.28);
--glass-shadow: none;
/* shared */
--glass-blur: 12px;
--glass-saturate: 1.6;
--glass-border: 1px solid var(--glass-border-color);
```

Declare the solid color first. Apply the fill and capped blur only inside a
standard/WebKit support block nested under `prefers-reduced-transparency:
no-preference`. Under `reduce`, restore the solid color; the gated filter rule is
absent, so both filter spellings compute to `none`. Never place glass behind
reading text or a focused field, nest filtered surfaces, or animate blur.

The token name is `--glass-fill` everywhere; `--glass-bg` is retired.

### 3.5 Fallbacks for modern syntax — and the trap

`color-mix()`, `oklch()` and `dvh` are newer than the oldest WebView this
audience runs. The mechanism differs by case and **getting it wrong fails
silently**:

| Feature | Pattern | Why it works |
| --- | --- | --- |
| `dvh` | `min-height: 100vh;` then `min-height: 100dvh;` | An unknown unit is **invalid at parse time**, so the declaration is dropped and the earlier one stands |
| `oklch()` in a real property | plain value first, then the `oklch` version | Same — parse-time invalid, dropped |
| `color-mix()` in a real property | `background: var(--glass-opaque);` then the mix | Same rule |

**The trap.** The two-declaration pattern does **not** work for a custom
property. `--glass-fill: rgb(…); --glass-fill: color-mix(…);` stores the `color-mix`
token unconditionally — custom properties are not validated at declaration time —
and an unsupported value then fails at **use** time, where the property becomes
`unset` rather than falling back to the earlier declaration.

> **Rule: token values use hex, `rgb()` or comma-form `rgba()`. No `color-mix()`,
> no `oklch()` inside any `--*` property.** Where a mix is genuinely wanted, gate the custom
> property's *declaration* with
> `@supports (background: color-mix(in srgb, red, blue)) { :root { … } }`.

Glass uses concrete comma-form `rgba()` values, so it needs no `@supports` for its colour at
all. Also in play, each needing a fallback or graceful degradation: `text-wrap:
pretty`, `:has()`, `text-box: trim-both`, individual `translate`/`scale`
properties.

---

## 4. Motion

`--dur-fast: 120ms` · `--dur-base: 200ms` · `--dur-slow: 320ms` ·
`--ease-out: cubic-bezier(0.2, 0, 0, 1)`.

Every transition **names its properties**. `transition: all` appears nowhere.

### 4.1 The closed list of what animates

| Moment | Motion | Why it earns it |
| --- | --- | --- |
| Nav capsule, on tab change | `280ms` transform-only translation | Answers a tap and shows the active destination |
| Shelf | User-driven native scroll/snap | Answers direct manipulation; no timer or carousel controls |
| Button/card press | Short scale/color response | Answers the press |
| Lesson reading rail | Length tracks real scroll position | Answers the reader's own movement |
| Theme switch | All transitions suppressed for one frame | Prevents a full-page colour smear |

No greeting entrance, staggered cards, looping loader, decorative motion or blur
animation is added. Blur belongs on surfaces and is never animated.

### 4.2 Reduced motion

Reduced motion makes the capsule position change immediately, removes press
scaling, and changes the shelf to ordinary horizontal overflow without snap. The
reading rail remains direct scroll feedback and the theme switch still suppresses
transitions for one frame. Every motion leaves a static position, colour or length
cue.

### 4.3 The reading rail — ref + rAF, `transform` not `height`

Three faults to avoid, all present in the current implementation:

1. It opens at a **hard-coded `18`**, so the app claims you are 18% through on
   arrival. **The rail starts at 0.**
2. A non-passive, unthrottled scroll listener calls `setProgress`, re-rendering
   the whole component **on every scroll event**.
3. It animates `height`, forcing layout every frame. On the budget Android phones
   this audience uses, that is the most expensive thing on the page.

The correct shape — no state, no re-render, no layout:

```tsx
const railRef = useRef<HTMLDivElement>(null)
useEffect(() => {
  const el = railRef.current
  if (!el) return
  let frame = 0
  const measure = () => {
    frame = 0
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    el.style.setProperty('--progress', String(p))
    el.dataset.percent = String(Math.round(p * 100))
  }
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  measure()
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
  }
}, [])
```

```css
.reading-rail {
  position: fixed; inset-block-start: 0; inset-inline-end: var(--space-3);
  inline-size: 4px; block-size: var(--rail-h);
  background: var(--rail); transform-origin: top;
  transform: scaleY(var(--progress, 0));
}
```

Only `transform` and `--progress` change, so the work is compositor-only. The `%`
readout is written through the same ref (`data-percent`, rendered via
`content: attr(data-percent)` or a sibling ref) so it never enters React state,
and it gets `tabular-nums` so it does not jitter. Add `will-change: transform`
**only** after first-frame stutter is actually observed, and name `transform`,
never `all`.

---

## 5. Layout

Mobile first. Verify at **360px, 768px and desktop**.

### 5.1 Chrome

| Element | Spec |
| --- | --- |
| `.page-wrap` | `max-width: 720px`, centred, including its gutters. Legacy screens use 20px below 760px; Classes index/detail scope their gutters to `var(--space-5)` (24px) at every width. |
| Content bottom padding | `.app-shell` uses `calc(var(--nav-h) + var(--space-5))`; `.app-shell--nav-hidden` resets it to zero for author lesson forms. |
| `--nav-h` | `calc(var(--nav-base-h) + var(--space-4) + env(safe-area-inset-bottom, 0px))` — the 64px pill plus the largest 16px lift and safe area, so one token clears every viewport. |
| `scroll-padding` | 76px at the block start and `calc(var(--nav-h) + var(--space-5))` at the block end, so anchored or focused content stays clear of sticky/fixed chrome. |
| Touch targets | `--touch-target: 44px`; targets never render smaller |
| Horizontal scroll | Never |

`100vh` is always written as the fallback pair with `100dvh` (§3.5).

### 5.2 Bottom navigation

Five destinations, labels unchanged — the routes exist and the words are the
users' words. The nav is a centred floating pill at every width, with the same
faux-glass capsule and one real filtered nav surface. Below 768px it sits
`var(--space-3)` from both inline edges and
`calc(var(--space-3) + env(safe-area-inset-bottom, 0px))` above the bottom. From
768px it keeps the 560px maximum, uses the existing 32px total inline inset and
lifts to `var(--space-4)` above the safe area. Every size has the full glass
border, pill radius and theme glass shadow; the opaque fallback and
reduced-transparency override remain mandatory.

- **One size, one stroke.** 22px at `strokeWidth={1.7}` inactive → `{2}` plus
  `fill="currentColor"` active. Mixing `size={19}` with `2.3`/`1.7` reads as two
  icon sets.
- **Three redundant state signals**: primary text, heavier/filled icon, and the
  capsule. Colour is never the only carrier.
- **Labels always visible.** Icon-only nav fails the everyday member. At 320px
  every equal grid item remains at least 44px wide and its label stays on one line.
- `.nav-capsule` is one aria-hidden, pointer-transparent faux-glass element
  behind the active link. `--active-index` moves it between equal columns using
  transform only; the capsule never receives `backdrop-filter`.
- `-webkit-tap-highlight-color: transparent`, since each item draws its own
  pressed state. Hover styling only inside `@media (hover: hover)`.
- Reduced motion makes the capsule jump immediately and removes link/capsule
  press scaling. Focus rings remain above the capsule and inside the pill;
  block-end scroll padding keeps focused page content above it.

### 5.3 Headers — four shared variants and class detail

| Variant | Contents | Used on |
| --- | --- | --- |
| `Header` | Brand mark + theme toggle | Home, Classes, Sermons, Discuss |
| `ReadingHeader` | Back + the lesson's week; sticky, glass | Lesson and sermon reading |
| `FormHeader` | Back + the screen's own title; sticky, **no glass**, nav not rendered | The authoring routes |
| `AuthHeader` | Brand mark only | Auth screens |
| `.class-detail-header` | Back chip + theme chip over cloth, not sticky; no compact title echo | Class detail |

The header bell is removed: no table, no concept, no route. The reading header
loses its `⋯` button, which has no menu behind it.

### 5.4 One sticky element per screen

| Screen | Sticky element |
| --- | --- |
| Lesson / sermon reading | `ReadingHeader` (glass, solid fallback) |
| Authoring routes | `FormHeader` up top, action bar at the foot, in place of the hidden nav |
| Other forms (admin, class manage) | Nothing — they scroll, and keep the nav |
| Lists | None — the title scrolls away |
| Home | None |
| Class detail | None — the chips and full title scroll with the content-sized hero |

### 5.5 The authoring routes

**"Form screen" means an authoring route**, not "a page with a form on it". The
set is `/author/lessons/new` and `/author/lessons/[id]` — a single long form with
one primary action and a sticky bar. They are matched through **one exported
constant** in `lib/nav.ts` (a prefix test on `/author/lessons/`), so the rule
cannot drift and `/author/lessons` itself — the list — keeps its nav.

Admin pages (`/admin/classes`, `/admin/members`, `/admin/invite`) and
`/classes/manage` are **not** in the set: they are lists of objects with inline
forms, several primary actions on one screen, and the member moves between them.

On the two authoring routes the bar occupies the bottom edge with the same
safe-area padding, so a 360px phone never gets a two-row footer or two competing
primaries. `FormHeader`'s back control is the only way out, so it is always
present.

---

## 6. Components

One name per concept. **Reuse an existing class before adding a new one**, and
document anything new here in the same change.

### 6.1 `.btn`

| Variant | Fill | Use |
| --- | --- | --- |
| `.btn--primary` | `--text` on `--bg` (ink on paper, paper on ink) | Exactly one per view |
| `.btn--secondary` | transparent, 1px `--line-strong` | Peer actions |
| `.btn--quiet` | borderless, `--accent-text` | Inline text actions |
| `.btn--danger` | transparent, 1px `--danger` | Destructive, never beside Save |
| `.btn--icon` | transparent, 44×44 | Icon-only; always has an accessible name |

**The primary is ink, not brass** — brass stays reserved for *your place*.

States: rest · hover (hover-capable only) · pressed `scale(0.96)` over 150ms
`--ease-out`, excluded on `:disabled` · `:focus-visible` 2px `--focus-ring` at 2px
offset · disabled (0.55 opacity, no scale) · **pending with the label changing**
(`Save draft` → `Saving…`), `aria-busy`, and a `min-width` so the button does not
resize.

> `.primary-button` is currently declared **three times** in `globals.css` with
> different backgrounds and paddings. Whichever wins is an accident of source
> order. Collapse to one definition.

### 6.2 `.card`

`.card` (plain) and `.card--plate` (carries cloth; `--shadow-plate`,
`--radius-lg` outer with `--radius-md` inner). Border for structure, shadow for
the plate edge only.

### 6.3 `.field`

Label above in sentence case, control at `--radius-sm` with a `--line-strong`
border, **16px text on mobile** (below that iOS Safari zooms on focus), min-height
44px. Hints sit under the label, not in the placeholder — a placeholder vanishes
the moment someone types.

**Errors say what to do**: "Lesson numbers run from 1 to 99", never "Invalid
input". Validating fields **reserve their status line** at a fixed height, so a
message appearing does not shift every field below it and cause a mis-tap.

### 6.4 `.badge`

Sentence case, `--text-label`, `--radius-xs`, tinted background + border + **a 5px
dot**, so state is never colour-only. Replaces mono-uppercase `ACTIVE` /
`INACTIVE` / `DRAFT` / `PUBLISHED`.

### 6.5 `.row`

One component for lesson, class, sermon, roster and library rows.
A numbered lesson uses `.row` with a `.folio` child; there is no `.row--folio`
CSS definition. `.row--plate` supplies the cloth-leading Classes index row;
`.row--plain` is the plain variant.

States: rest · hover · `:active` background step · current · deactivated (renders
`.row--plain` with no chevron, rather than an unreachable link).

`.folio` is the lesson numeral: `--radius-xs`, `--text-heading`, Berean Serif 600. It is
the lesson's identity and leads — `week` and `number` never compete for the same
weight.

### 6.6 `.empty`

Gains an **action slot** and loses its `eyebrow` prop. The eyebrow was decoration
and produced the duplicated-heading defect on Sermons.

```
before                                     after
─────────────────────────────────────      ─────────────────────────────────────
GATHERED WORDS          ← repeated         No sermon notes yet
No sermon notes yet                        Notes appear here after each
Sermon notes will appear here…             gathering.
                                           [ Write up this week's notes ]  ← admin
```

An empty state invites action. If there is nothing the reader can do, it says
what will happen and when — it never invents continuity ("pick up right where you
left off") the app cannot know.

### 6.7 `.sheet`

On native `<dialog>` + `showModal()`, which gives the focus trap, `::backdrop` and
Esc-to-close with no dependency. `--radius-lg`, `overscroll-behavior: contain`.

Replaces every `window.confirm` — five in `lesson-form.tsx` (lines 121, 136, 147,
166, 207) and those in `admin-classes-view` and `class-manage-view` — which drop
an OS dialog into an otherwise-designed app.

`window.location.reload()` after a successful save is the deliberate,
documented pattern; keep it.

### 6.8 `CoverCloth`

See §7.

### 6.9 `.class-detail`

The singular class route has one full identity, not a compact header echo.
`.class-detail-main` contains the existing 720px `.page-wrap` as
`.class-detail__wrap`, with 24px gutters. Below 768px the `.class-detail__hero`
bleeds to the column edges. Its grid holds `.class-detail-header`, a minimum
48px cloth gap, and the caption. Mobile top padding adds
`env(safe-area-inset-top, 0px)` to `--space-5`; the 768px cover resets to its
normal `--space-3` inset. Only the absolutely positioned
`.class-detail__art` clips; the hero and its meaningful children are not hidden
from assistive technology.

From 768px the hero is a 224px cover beside a 424px grouped content column, with
24px between them. The cover has a **3:4 minimum height, not a fixed aspect-ratio
constraint**: a long caption grows the cloth with it. The outer flex layout can
wrap when text enlargement makes the two columns too narrow. Neither column is
stretched to match the other's content height.

The only new tokens are:

| Token | Value | Contract |
| --- | --- | --- |
| `--class-hero-min` | `17.5rem` | Mobile minimum, never a text-height cap |
| `--class-detail-cover-inline` | `14rem` | Desktop cover width and the basis of its 3:4 minimum height |
| `--cloth-control-edge` | light: `var(--glass-solid)`; explicit/system dark: `var(--text)` | Contrasting outer chip edge against cloth |

The retired `--class-detail-header-h` and compact header/overview layout rules
are removed. No `--page-max`, `--page-gutter-narrow`, `--type-*` or `--tracking-*`
token is added.

**Header and chips.** `.class-detail-header` is a normal-flow, non-sticky row
containing only back and theme chips. `.class-detail-header__back` is a real
`/classes` link named `Back to Classes`. Both controls use
`.class-detail-header__chip` on the existing `.icon-button`: 44px, round, opaque
fill, 1px `--line-strong` inner border and a 2px contrasting outer edge. A 2px
opaque inset guard separates the border from the faux sheen/highlight. Hover and
press use existing raised/sunken fills; no filter or blur is applied.

Keyboard focus uses a 2px ring at 4px offset, with opaque material on both sides
of the ring and a contrasting outer edge beyond it. The focus moat extends 8px,
with the edge at 10px; all dimensions derive from the existing focus tokens.
Reduced motion removes the chip transition and disables detail tool-button press
scaling. `ThemeToggle` accepts only an
optional appended `className`; its cookie, Light → Dark → System cycle, labels
and ordinary callers are unchanged. Neither this screen nor the index adds a
skip link.

**Caption.** `.class-detail__overview` reuses `.cloth-caption` and
`.cloth-caption--class`, but is a relative grid child, not an absolute text box.
`.class-detail__name` is the sole h1, Berean Serif 600 normal at `--text-title`
with 1.2 leading, no synthesis and no clamp. From 768px, the narrow 224px cover
uses `--text-heading` for this title and `--text-ui` for each
`.class-detail__leader`. `.class-detail__leaders`,
`.class-detail__leaders-title`, `.class-detail__leader-list` and
`.class-detail__leader` expose a complete semantic list in Hanken. With no
leaders the list says `Leader not assigned`. Full names wrap, the plate grows,
and there is no internal scrolling pane. Reduced transparency makes the plate
opaque through the shared production-caption modifier.

**Grouped content.** `.class-detail__summary` is one `.card.card--borderless`
containing the actual `.class-detail__description` (omitted when absent), tools
when authorized, and lessons. The scoped borderless modifier retains a physical
transparent border, rounded shape and existing light/dark elevation tokens.
The description is Hanken, selectable and unclamped.

`.class-detail__tools`, `.class-detail__tools-label` and
`.class-detail__tool-links` render from an exhaustive switch on `viewerRole`:

| Role | Tools |
| --- | --- |
| `admin` | Visible `Church-wide tools` label; `Manage classes` → `/admin/classes`; `Manage lessons` → `/author/lessons` |
| `leader` | `Manage this class` → `/classes/manage`; `Manage lessons` → `/author/lessons` |
| `member` / `none` | No tool slot or artificial gap |

`.class-detail__lessons`, `.class-detail__section-title`,
`.class-detail__lesson-list`, `.class-detail__lesson-row` and
`.class-detail__lesson-title` reuse real folios and Berean `.row__title` headings.
Week/duration metadata omits absent parts. Authorized empty lessons use the quiet
`.class-detail__note`: `Lessons are on the way. Published lessons will appear
here.` There is no repeated EmptyState heading.

The `none` branch never renders lesson rows, even if a malformed presentation
prop contains them. Its `.class-detail__access-note` uses primary text on
`--community-soft`: `Lessons are for class members. Ask A or B to add you.`
Names preserve reader order through
`Intl.ListFormat('en', { style: 'long', type: 'disjunction' })`. With no leaders
it asks `your church admin to add you`. There is no join/contact button.
`getClassDetail()` and its route, reader errors, not-found handling, RLS and
management destinations remain unchanged; profile role is not a permission test.

**Loading.** The route-local `.class-detail-skeleton` mirrors the two chips,
content-sized hero/caption, grouped card and folio rows. Its
`__header-block`, `__block`, `__line` variants, `__row`, `__row-copy` and `__folio`
are static, inert geometry hidden from assistive technology. One
`Loading class…` status sits outside the busy main region. No fake controls,
shimmer or rotating phrases are rendered.

### 6.10 Classes index

`ClassesView` is a server component. `.classes-page`, `.classes-page__title` and
`.classes-section` scope the existing page, section and title primitives; they
leave other screens' layout untouched. The reading order is **Your classes →
Other classes → Lessons from your classes**. The title uses `--text-display`,
Berean Serif 600 normal with 1.05 leading. No intro filler or dead section action
is rendered.

`ClassShelf` is the shared server-rendered shelf contract. The Classes index passes
its personal catalog rows, heading id and an id prefix; future screen groups reuse
that component rather than copying its DOM. It preserves the semantic `ul`/`li`,
whole-cover links, full accessible leader descriptions and the existing
`.class-shelf`, `.class-shelf__item`, `.class-shelf__link` and
`.class-shelf__art` classes. Those classes provide native horizontal scrolling and
whole-cover links to `/class/[id]`. Only the art layer clips. The shelf bleeds to
the column edges, with 24px starting/ending padding, 12px gaps and page-aligned
scroll padding. Covers are 126×168 at 320px, 144×192 from 360px and 168×224 from
768px. The measured third-cover peek is **20px at 320px and 24px at 360px**. The
shelf never becomes a grid or an unbounded desktop viewport region. The ul has no
separate tab stop; Tab reaches each cover and native focus scrolling reveals
off-screen links. Reduced motion disables snap. The borderless-card treatment is
one specificity-preserving
`:is(.class-detail, .classes-page) .card--borderless` rule, so Classes index,
class detail and both route loaders retain identical border, radius and shadow
values without duplicate declarations.

`.cloth-caption--class` supplies the production roles without changing preview
captions: `.cloth-caption__title` is Berean 600 normal, `--text-body` / 1.3;
`.cloth-caption__leaders` is Hanken 500, `--text-ui` / 1.45. Both use primary text
and clamp to two lines on the shelf. Full titles remain the links' accessible
names; descriptions expose every sorted leader rather than just `+N`. Full
content is on detail. Caption material is faux, with an opaque fallback and a
reduced-transparency override.

`.class-row-list`, `.class-row__thumb` and the scoped `.row--plate` make Other
classes a single column of whole-row links with a 44px cloth thumb, class title,
leader summary and chevron. No description teaser, join control or count is
invented. `.card--borderless` supplies the same quiet rounded surface as detail.

`.class-row-list--lessons` uses `.row` with a `.folio` child, not an undefined
`.row--folio` modifier. The Berean title stays primary. One `.row__meta` paragraph
joins the actual class name, week and duration with ` · `, omitting absent parts;
`.classes-page__excerpt` clamps an existing excerpt to two lines. Lesson links
remain `/classes/[lessonId]`.

Only a completely empty catalog uses `.empty`. Admins get a real
`/admin/classes` action; others are told that classes appear after their church
admin creates them. Personal and Other-class emptiness use `.classes-page__note`.
An admin without eligible classes gets neutral copy, not a request to ask another
admin. Empty lessons say `Published lessons from your classes will appear here.`

The page fetches `getClassCatalog()`, `getReadableLessonSummaries()` and existing
`getCurrentRole()` concurrently. Role changes empty copy only. `isMine` and the
shared active membership/led-class context own eligibility, including for admins.
Class leaders come from the existing narrow `getClassLeaders()` /
`get_class_leaders` path, not direct cross-member profile reads or
`member_display()`. No reader, migration or RLS surface is introduced.

`.classes-skeleton` uses the same shelf and row geometry. `.skeleton-block` is
scoped to it; the `classes-skeleton__title`, `__heading`, `__cover`, `__row`,
`__copy`, `__line`, `__line--short`, `__thumb` and `__folio` classes are static
shapes. One `Loading classes…` status remains outside the inert, hidden geometry
and busy main region. The shared branded loader is unchanged.

### 6.11 Classes validation boundary — 2026-11-05

Automated **synthetic** detail fixtures used the production component and built
CSS at 320, 360, 768 and 1024px, in both themes, for leader/member/non-member
roles. Document widths matched viewport widths throughout normal, 200% text
resize and WCAG text-spacing checks. Keyboard order was back → theme → authorized
tools → available lessons. The accessibility tree retained the sole h1 and full
leader list. Chips measured 44×44. System-dark tokens, reduced motion, opaque
reduced-transparency captions and forced-colors focus were also checked.

The long Yoruba title plus four leaders grows the hero rather than spilling
outside the cloth. After the wrapped-title correction, its caption occupied
74.4% of a 547.05px mobile hero at 320px and 75.1% of a 466.13px hero in the
224px desktop cover. At 200% text the mobile plate occupied 91.8% of the grown
hero. **The plate can dominate the cloth**;
full readable content takes priority, with a 48px cloth gap retained above it.
This is not a promise that arbitrary text preserves a nominal 3:4 silhouette.
The worst-case title used only the local Berean Serif physical font.

Raster checks sampled actual PNG glyph cores and adjacent painted surfaces at
DPR 2. All six grounds and six inks were checked in both themes at rest, hover,
press, focus, focus-hover and focus-press: 144 cases. Minima across those cases:

| Pair | Light | Dark |
| --- | ---: | ---: |
| Caption text | 13.655:1 | 12.492:1 |
| Chip icon | 13.183:1 | 11.295:1 |
| Inner border / opaque inset guard | 3.560:1 | 3.873:1 |
| Outer chip edge / cloth | 3.561:1 | 3.160:1 |
| Focus ring / opaque moat, both adjacent sides | 3.666:1 | 8.585:1 |

Pass A's real signed-in captures showed an admin without personal eligibility;
its populated shelf, lesson fixtures and Yoruba clamp checks were synthetic.
Pass B's requested live admin captures of Test A, Test B and Kíláàsì Yorùbá were
blocked by the tool environment's PII safeguard. **They are not verified by the
synthetic matrix.** Live role/RLS behavior, theme-cycle integration on detail,
Safari/older WebViews and developer signed-in sign-off remain outstanding.
Build/typecheck and these fixtures do not close that gate. No additional font,
image file or dependency ships in either pass; inline SVG/HTML is not zero-byte
payload.

### 6.12 Profile — read-only library card

Profile uses the existing 720px `.page-wrap` as `.profile-page`, with 24px
inline gutters at every width and normal `AppShell` clearance above the floating
nav. It is an owner-only personal library card, not a social dashboard. The
screen order is identity → Your classes → Your reflections → Your prayers, and
each content module is omitted completely when empty. No count, empty heading,
placeholder row or artificial gap remains.

`.profile-identity` is one raised, borderless card. Its sole visual signature is
the `.profile-bookplate`: an opaque circular cloth ring rendered by `CoverCloth`
with the member's own profile id as seed, around an opaque
`.profile-bookplate__stamp`. The stamp renders the stored `profiles.initials`,
the same source used throughout the app. `.profile-identity__name` is the sole
h1, Berean Serif 600 normal at `--text-title` with 1.08 leading and no
synthesis. Church name, role label and `Joined YYYY` are Hanken and wrap
without truncation. At 320px the identity becomes one column; from 360px the
bookplate and copy share `auto minmax(0, 1fr)` columns.

Your classes reuses `ClassShelf` with only `getClassCatalog()` rows whose
`isMine` is true. It keeps the Classes shelf's semantic list, generated cloth,
keyboard behavior, column-edge bleed and 320/360 continuation peek. Leadership
and active membership remain separate inputs; Profile introduces no class read
or RLS path.

`getMyInsights()` and `getMyPrayerPoints()` derive the authenticated id from
`auth.getUser()`, filter `author_id` to that trusted id, order newest first and
request 11 rows. The first ten render. If an eleventh exists, the corresponding
grouped card ends with the plain line `Showing your 10 most recent.` There is no
library link. The server filter—not SELECT RLS, which is intentionally broader—
is the own-only presentation boundary. Prayer reads do not filter status, so the
member's drafts remain visible.

`.profile-list` is a grouped borderless card of `.row` primitives. A reflection
is a real link to `/classes/[lessonId]` only when its lesson appears in
`getReadableLessonSummaries()`; otherwise it is static `.row--plain` content
without chevron or fake affordance. Prayer rows are always static and pair the
full prayer text with a textual `Draft` or `Published` `.badge` containing the
existing redundant dot, so state is not colour-only. From 768px reflections and
prayers share two `minmax(0, 1fr)` columns when both exist; a lone module spans
the row. Source and keyboard order never change, and no text box has a fixed
height or clamp.

The old generic avatar, tagline, stats, dead library buttons, leadership/admin
links (including Invite code) and bare Sign out button remain removed. Profile
now places one whole-card `Settings` row immediately after identity; role-gated
leadership destinations live inside Settings. Account and sign-out controls live
on the working Account destination; no account control remains on Profile itself.

`.profile-skeleton` is a static route-local loader using the production Header,
identity-card, shelf and grouped-row geometry. It has one `Loading profile…`
status outside one inert, assistive-technology-hidden geometry wrapper. It has
no cloth SVG, words, figures, fake controls, shimmer or animation.

Profile adds no token, dependency, image, font, motion, migration, RPC, service
key or RLS policy. It widens the existing borderless-card and shared static
skeleton selectors at unchanged specificity; Home, Classes and class detail
retain their existing declarations.

### 6.13 Settings — shell, Account, Appearance and Leadership

Settings remains under `/profile`, so `lib/nav.ts` keeps Profile active and the
floating bottom nav remains visible. Every Settings route uses the existing
720px `.page-wrap` as `.settings-page`, restores 24px inline gutters at every
width and clears the nav through `AppShell`'s existing `--nav-h` padding. Each
screen has a visible 44px `Back to Profile` or `Back to Settings` link and one h1
using the widened Classes large-title rule. The index is one grouped borderless
card; Account uses the form-card composition documented in §6.14. There is no
disabled destination, explanatory bare copy or dead control.

`/profile/settings` reads `getCurrentRole()` on the server. Account is the first
row and Appearance follows it. Leadership is present only for `class_leader` and
`admin`; role never comes from client state. Profile links to this index with one
whole-card row immediately after identity.

`/profile/settings/appearance` is a native `fieldset` and `legend` containing
same-name Light, Dark and System radio inputs. Each whole-row label retains the
native radio and adds a check icon as a redundant selected cue. The radios and
Header toggle share one cookie reader, setter, custom event and root-attribute
application path: either control updates the other without reload, the cookie
survives reload, and `readTheme()` applies the choice to the server-rendered
`html` element before first paint. System removes `data-theme` so the existing
media query remains authoritative. There is no text-size control.

`/profile/settings/leadership` is server-gated with `getCurrentRole()`. A member
is redirected to `/profile/settings`. A class leader sees only Manage class and
Write lessons. An admin sees only Manage members, Manage classes and Write
lessons. These are links to existing destinations; Invite code, sermon
authoring, moderation and church-name controls remain absent.

Settings uses Hanken for links, controls and row titles, with Berean Serif 600
normal reserved for the h1. Rows and radios keep 44px minimum targets, visible
focus and no new motion or filtered surface. `.settings-skeleton` widens the
shared static skeleton selector and backs four route-local static loaders, each
with one status outside one inert, assistive-technology-hidden geometry wrapper.

### 6.14 Account — own identity and authenticated sessions

`/profile/settings/account` is the only member-facing account editor. Its server
reader authenticates with `auth.getUser()`, selects only the signed-in member's
`profiles.name` and `profiles.username`, and takes the read-only email from the
auth user. An absent auth user redirects to sign-in with the Account route as
`next`; an absent profile renders the existing pending state and never inserts a
replacement row.

The page keeps the Settings 24px gutters, Back to Settings link, single Account
h1 and floating-nav clearance. Four quiet `.settings-form-card` surfaces follow:
Personal details, Password, Sessions and Current session. Their h2 headings use
Berean Serif 600 normal through `.card__title`; labels, hints, values, statuses
and controls use Hanken. The forms reuse `.field`, `.field__label`,
`.field__input`, `.field__hint`, `.field__status`, `.btn`, `.btn--primary`,
`.btn--secondary` and `.btn--danger`. The only Account-specific classes are
`.settings-form-card`, `.settings-form` and `.settings-form__status`.

Personal details sends only name and username to `updateOwnAccount`. The action
authenticates again, normalizes name with trim plus NFC, counts Unicode code
points against the 1–80 range, trims and lowercases the optional username, and
validates a changed nonblank username against `^[a-z][a-z0-9_]{2,19}$`. A legacy
username therefore does not block a name-only edit. No-change requests stop
before the RPC. Writes use only `public.update_own_account`; no application path
updates `profiles` directly. Success revalidates only `/profile` and
`/profile/settings/account`. Email is read-only and is never passed to
`updateUser`.

Password changes send current, new and confirmation values only to the server
action. It authenticates independently, obtains the email from `auth.getUser()`,
verifies the current password with `signInWithPassword`, then uses
`updateUser({ password })`. The six-character signup minimum remains unchanged.
Successful submission clears all three values and announces that other devices
can be signed out below. Sessions uses `signOut({ scope: 'others' })`, explicitly
leaving the current device signed in. Current session uses the exported
`signOut`, redirects only after successful sign-out, and otherwise returns a
bounded error.

All labels are visible. Name, username, current-password and both new-password
fields carry their correct autocomplete values; username disables spelling and
capitalization. Inputs remain `--text-body` (16px), password pasting is not
blocked, every target is at least 44px, and submit buttons are enabled until an
action is actually pending. Each invalid input uses `aria-invalid`, conditionally
references its mounted field error and focuses the first invalid field on
submission. Username and New password always retain their hint association and
add the error id only while that error exists. Field errors mount only with text
as polite, atomic status regions; idle fields contribute no status element,
height or grid gap.

Each form owns a persistent `.settings-form__result` polite, atomic live-region
wrapper immediately after the closing form. The wrapper is always available to
assistive technology, is outside the form grid and is empty with zero height and
no margin while idle. Its conditional `.settings-form__status` paragraph mounts
only for pending or non-empty result text. A present result gets `--space-4`
separation and grows the card in normal flow; field messages likewise move only
the following content by their real wrapped height. There is no speculative
reservation, hidden sizing copy, overlay or height animation. Idle and pending
button labels still share one grid cell, keeping button width and height stable;
only the active label is exposed to assistive technology. Password-toggle focus
is explicit, and Account inputs reserve the full 44px toggle plus an 8px text
clearance. Client request failures restore the submit controls and show the same
bounded fallback as the action. The route loader uses the existing static
Settings geometry with one status and no fake data or animation. Account adds no
token, dependency, image, font, migration or RLS surface.


### 6.15 Auth — Pass 1 foundation and chooser

The auth restyle is reference-led by `docs/references/refero.design Nooka (3).jpg`
for the cardless welcome and the Nooka signup/login captures for mobile forms.
Forms retain one opaque contained card from 768px; no filtered auth surface,
illustration, social login, legal agreement, new font or dependency is added.

`/auth` is the chooser, implemented in `app/auth/(welcome)/page.tsx`. Signed-in
visitors go to `/home`, matching the existing auth entry guards. Its sole h1 is
`Welcome to Berean`, with `A place to read and learn with your church.` below.
Three real links are Sign in, Join with an invite code and Start a new church.
Join targets `/auth/sign-up`; Start targets `/auth/start-a-new-church`.
There is no interim hint or mode switch; section 6.17 owns the fixed routes.
The chooser does not mount AppShell, AuthHeader or bottom navigation.

`AuthFrame` in `components/auth-presentation.tsx` is the reusable normal-flow
composition for subsequent migrations: existing brand-only AuthHeader, real
Back link, heading/description above one `.auth-card.card.card--borderless`,
children and an optional footer. All auth forms now use this frame; Update
passes a null back destination as documented in section 6.18.

The foundation prepares all three existing auth form consumers together:
class-based headings, descriptions, forms and links; `.field__input` on text
controls, including PasswordField's existing `inputClassName` prop; shared
button primitives. All forms now have visible associated labels. The conflicting
`.auth-card h1`, `.auth-card > p`, `.auth-card form`, `.auth-card input` and
`.auth-card a` rules are retired in place. No specificity patches or duplicate
control declarations are added. The old mode selectors are gone; native
confirmation uses the section 6.17 hooks. Shared legacy consumers survive.

Auth retains the existing 720px `.page-wrap`, with the 24px gutter selector
widened in place. `.auth-card` reuses the existing 34rem `--measure`, zero mobile
inner padding and `--space-6` padding from 768px. Its mobile variant has no
visible card fill, border or shadow; desktop uses the widened shared borderless
card rule. Long forms grow and scroll; no fixed card height or internal scroller.

| Hook | Current auth contract |
| --- | --- |
| `.auth-page` | Existing minimum `100vh`/`100dvh` fallback, 24px gutters, token block spacing plus top/bottom safe areas; no nav clearance |
| `.auth-page--welcome` | Cardless flex column; identity uses available space, destinations remain ordinary-flow content at the foot |
| `.auth-page--flow` | Shared frame's auto header plus content-sized remaining grid row; no sticky positioning |
| `.auth-content` | Shrinkable whole-flow group, maximum `--measure`, `--space-5` gaps |
| `.auth-intro` | Centered heading/description group, `--space-2` gap |
| `.auth-title` | Widened Classes/Settings display role: Berean Serif 600 normal, `--text-display`, no synthesis; auth wraps at 1.2 leading |
| `.auth-description` | Hanken, `--text-body`, 1.55 leading, `--text-muted`, wrapping; no placeholder label substitute |
| `.auth-choices` | Full-width existing button links, `--space-3` gaps, `--space-7` separation from identity; no interim hint |
| `.auth-form` | Widened Settings grid/status/password/pending extension points, unchanged specificity; Hanken, `--space-4` gap; auth submit full width |
| `.auth-form__status` | Conditional polite/atomic message with no reservation or minimum height; Account's earlier reservation contract is superseded by §6.14's persistent, zero-height-when-empty result wrapper |

The earlier Account reservation references in this Auth pass are superseded for
Account by §6.14; auth keeps its existing conditional status implementation.
Account's password clearance, 44px toggle/focus and pending button selectors are
widened with `:is(.settings-form, .auth-form)` in place.
The Account read-only input rule is not widened. The existing `.field__input`
continues to own 16px control text and strong borders; PasswordField logic and
icons remain unchanged. Auth-scoped reduced motion removes press scaling as
well as transitions. No new token or surface/typography system is introduced.

Pass 1 evidence is **synthetic**, stored only in
`.claude/evidence/auth-restyle/pass-1/`. Fixtures, screenshots and notes are never
staged or committed and no fixture route ships in the application. Required
regression checks include both existing signup modes, sign-in, forgot/update
password, and identical Account password-form before/after signatures at
360/1024 in both themes. Synthetic checks do not close the developer's live
auth/session/RLS validation gate. Later approved copy amendments do not change
any provider-message handling in this foundation pass.


### 6.16 Auth — Pass 2 sign-in

Sign-in now uses the existing `AuthFrame`: sole h1 `Sign in`, Hanken description
`Use your email address or username.`, brand-only AuthHeader and a real
`Back to choices` link to `/auth`. The form is cardless on mobile and contained
from 768px. Signup and recovery share this composition as documented in
sections 6.17–6.18; Account remains unchanged. AuthForm's original state and request/validation/redirect handlers
remain shared and untouched, rather than copied into another form component.

The two controls reuse `.field`, `.field__label` and `.field__input`, with unique
`sign-in-identifier` and `sign-in-password` ids and associated visible labels.
Email or username is text with username autocomplete, no autocapitalization and
no spellcheck. Password uses the existing PasswordField with current-password
autocomplete, empty placeholder and its unchanged required/minLength-6 and
Show/Hide behavior. Both controls describe the result region; a
credential failure is not falsely attributed to just one field.

`.auth-form--sign-in` resets the shared form's
24px top margin because its heading already lives above the card. Its direct
`.btn--quiet` link resets the shared submit width/minimum to an automatic width
and the existing 44px target, then aligns toward the inline end for Forgot
password. Existing typography and focus rules are reused. No token, motion,
blur, font or dependency is added, and the existing reduced-motion rule remains.
The cross-flow footer is one real `.btn--quiet` link, `New here? Create an
account`, to `/auth/sign-up`.
Sign-in and recovery's scoped `.password-toggle:focus-visible` rule uses
`--space-1` for the inward outline offset, leaving opaque sunken input material
on both sides of the ring rather than crowding the input border. It reuses the
existing focus width/radius and leaves Account's ring and geometry unchanged.

Pass 2b aligns quiet-link text edges only inside `.auth-page`. The real
`.btn--quiet` inline padding is `var(--space-2)` (8px), so Back/footer compensate
with negative inline-start margin and Forgot password with negative inline-end
margin using that same token. From 768px the Back/footer margin also includes
the card's existing `--space-6` inset, keeping their text aligned with the field
labels inside the padded card. Forgot password drops only its invisible
inline-end border so its text, not that transparent border, reaches the field
right edge; no new length token or literal is introduced. The global quiet-link
padding/borders are unchanged. Existing 44px minimum targets and focus rings
remain, with the 24px page gutter providing room for the negative margins/rings.
No signup, recovery or Account selector is changed.

Notice and result remain independent `.auth-form__status` messages, both with
polite live regions, `aria-atomic` and distinct ids. The notice paragraph renders
only when its display-mapped server-prop text is non-empty and has no
`data-reserve`: it is known at render, so an absent notice creates no empty slot.
Its invalid-link `.error` treatment remains. The RESULT below the submit button
mounts only when text exists, without data-reserve, a minimum height or an
empty grid gap. This supersedes the Pass 2 reservation; longer errors still wrap.
A present notice retains the shared status styling. Both messages can appear
together; neither is replaced with `notice || result`.
The form and primary button expose pending state with `aria-busy`; native
button disabling stays tied to the existing busy state. Idle `Sign in` and
pending `Signing in…` labels share the existing reserved grid cell; only the
active label is exposed to assistive technology.

Display mapping is exact and client-only; the Server Action and page return
strings, including invalid-link precedence over reset, remain unchanged:

| Existing string matched | Sign-in display |
| --- | --- |
| `Invalid email/username or password` | `That email or username and password don't match. Check both and try again.` |
| `Please confirm your email before signing in — check your inbox.` | `Confirm your email before signing in. Check your inbox.` |
| `That link is invalid or has expired. Please request a new one.` | `That link is invalid or has expired. Request a new link.` |
| `Password updated — sign in with your new password.` | `Password updated. Sign in with your new password.` |

Other returned error strings remain unchanged. The now-unreachable legacy
sign-in JSX arms are retired in place without changing the signup rendering.
There are no remaining sign-in-only legacy CSS rules to remove after Pass 1;
shared card, description, form, field, status and password rules remain in use.
No new catch/finally, retry, submit guard, request or validation rule is added.

Pass 2 evidence lives only in gitignored
`.claude/evidence/auth-restyle/pass-2/`: at most eight labelled synthetic
screenshots, raster samples with coordinates, and before/after Account signatures
at 360/1024 in both themes. The 320px capture may combine forced input
focus-visible styling with actual keyboard toggle focus; this is labelled a
synthetic simultaneous-focus fixture, not real focus behavior. The 1024px
pending/notice/result fixture is likewise synthetic: the real unchanged submit
handler clears the previous result at request start. Fixtures never ship as
production routes or alter production props/handlers to manufacture those states.
Native keyboard/validation and accessibility-tree checks are reported separately
from synthetic state styling and developer signed-in session/RLS sign-off.


### 6.17 Auth — Pass 3 fixed Join and Start routes

Signup is two routes with one AuthForm implementation and one unchanged submit
request: `/auth/sign-up` is fixed Join mode and preserves `?invite=` prefill plus
its mount-time validation; `/auth/start-a-new-church` is fixed Start mode and
mirrors the existing server session guard, redirecting a signed-in visitor to
`/home`. `initialJoinMode` accepts `join` or `start` and defaults to `join`; it is
an immutable presentation input, not client state. The old mode switch,
`chooseJoinMode`, `.auth-toggle` and its active/sibling rules are removed. Request
metadata remains mutually exclusive: Join sends `invite_code`; Start sends
`founding_org_name` and creates the existing required confirmation.

Both routes use AuthFrame, Back to choices and the Pass 2 cardless-mobile /
contained-from-768px composition. Join is `Join with an invite code` with
`Create your account using the code from your church admin.` Start is `Start a
new church` with `Create a Berean space for your church.` The chooser now links
Start directly to `/auth/start-a-new-church`; its interim hint and description
association are removed. Join cross-links to Start and Sign in. Start cross-links
to Join and Sign in. These are real `.btn--quiet` links and inherit the existing
auth text-edge alignment.

The common fields are associated `.field` groups using visible labels and
`.field__input`: Name (`name`), optional Username (`username`, no capitalization
or spelling), Email (`email`, email input mode, no capitalization or spelling)
and Password (`new-password`, unchanged required/minLength 6 and Show/Hide).
Username has the fixed hint `Use 3–20 characters. Start with a letter and use
lowercase letters, numbers or underscores.` Password says `Use at least 6
characters.` Join inserts Invite code (`autocomplete="off"`, text input mode,
no capitalization or spelling) with `Ask your church admin for an invite code.`
The displayed invite value is never case-transformed; existing trim/uppercase is
used only for validation/submission. Start inserts Church name
(`organization`), then the founder explanation, native required confirmation
and its unchecked reason. The wrapping `.auth-confirm` row is at least 44px;
`.auth-confirm__input` is a native 24px checkbox and `.auth-confirm__text` wraps.

Auth spacing deliberately has no speculative status bands. Username and invite
`.field__status` paragraphs mount only when text exists and have no reserve or
minimum block size. The auth form result also mounts only when text exists.
This mount-on-change `role="status"`, polite, atomic pattern keeps a live region
when there is an announcement while an empty state contributes neither height
nor grid item/gap. Sign-in adopts the same conditional RESULT; its NOTICE was
already conditional. The historical Settings/Account reservation references in
this pass are superseded for Account by §6.14's field-on-text and persistent
empty result-wrapper contract. This split is implemented with Settings-only
visible-status selectors plus auth-only status color, font and margin
declarations—never a global primitive change.

`.auth-form--signup` resets the inherited top margin like sign-in. Fields remain
separate direct grid groups with `--space-4` between groups and `--space-2`
inside each field. `.auth-founder` and `.auth-footer` are ordinary grid groups;
the footer uses `--space-2` so its two links remain one related block without
the earlier dead vertical space. The submit stays full width. Its idle/pending
labels share the existing two-label grid: Join `Create account` /
`Creating account…`; Start `Create church and account` / `Creating church…`.
Start retains the existing disabled condition while unchecked, with the visible
reason `Tick the box above to confirm you're setting up a new church before
creating your account.` No new motion, token, font, dependency, blur, request or validation
predicate is added.

Client display mapping is exact where it receives a bounded existing value:

| Existing value or provider branch | Signup display |
| --- | --- |
| `Usernames are 3–20 characters, start with a letter, and use only lowercase letters, numbers, and underscores.` | `Use 3–20 characters. Start with a letter and use lowercase letters, numbers or underscores.` |
| `Username is available.` | unchanged |
| `That username is already taken.` | `That username is taken. Try another.` |
| `Enter your invite code.` | unchanged |
| `Invite code accepted.` | unchanged |
| `That invite code isn't valid.` | `That invite code isn't valid. Ask your church admin for a current code.` |
| provider message containing `username already taken` or `duplicate key` | same username-taken display |
| provider message containing `invalid invite code` | same invalid-invite display |
| provider message containing `organization required` or `could not create organization` | `We couldn't create your church. Try a different name.` |
| status 429, code/message `over_email_send_rate_limit` | `Too many sign-up emails right now. Wait a few minutes and try again.` |
| any other signup provider error | `We couldn't create your account. Check your details and try again.` |
| `Check your email to confirm your account.` | unchanged |

Existing username/invite blur and submit checks, stale-response guards, trigger
race mappings, metadata, callback destination and successful `/home` navigation
remain. Evidence is synthetic and gitignored under
`.claude/evidence/auth-restyle/pass-3/`; no fixture route or evidence file ships.
Account geometry, sign-in and both recovery pages remain regression gates, while
live signup/mail/session/RLS behavior stays for developer browser verification.


### 6.18 Auth — Pass 4 password recovery

ForgotPasswordForm and UpdatePasswordForm use AuthFrame, with the existing
cardless-mobile / opaque-contained-from-768px composition. No route page,
request, handler, validation predicate, sign-out call or destination changes.
AuthFrame retains its default `/auth` Back to choices link; `backHref={null}`
omits the link entirely, with no empty grid item. Existing sign-in, Join and
Start callers retain their links. Update omits back navigation because a
recovery session would redirect sign-in to Home, not remain on sign-in.

Forgot has the sole h1 `Reset your password`, description `Enter your email to
get a reset link.`, and one Back to sign in link to `/auth/sign-in`. The old
Remembered it footer is removed. Its associated Email field uses
`forgot-password-email`, `.field`, `.field__label`, `.field__input`, required
email type, email input mode/autocomplete, no capitalization and no spelling.
The full-width submit is `Send reset link` / `Sending…` in the existing stable
two-label grid. The existing HTTP-429 branch, failure logging and generic
non-enumerating confirmation for success AND non-429 provider errors remain.

Update has the sole h1 `Choose a new password` and description `Set a new
password for your Berean account.` The visible New password and Confirm password
labels associate with `update-password-new` and `update-password-confirm`.
Both reuse PasswordField's existing required/minLength-6, new-password
autocomplete and Show/Hide names (`password` and `confirm password`); no
PasswordField implementation changes. The first field describes
`update-password-hint`: `Use at least 6 characters.` Only a non-empty differing
confirmation receives the mounted `update-password-mismatch` status,
`aria-invalid` and a matching `aria-describedby`. Its existing comparison and
submit guard remain unchanged. The stable submit labels are `Update password` /
`Updating…`. A successful update still awaits signOut and navigates to
`/auth/sign-in?reset=1`, without clearing busy during navigation.

Both forms use `.auth-form--recovery`. This modifier joins the existing
sign-in/signup top-margin reset; it also joins sign-in's existing inset focus
ring rule so recovery toggles keep their ring within the input fill. No new
rule values, tokens, fonts, dependencies, motion or blur are introduced.
Field groups keep the existing 16px grid gap; labels, controls, hints and
field-level messages retain the 8px internal gap. Result statuses live inside
the form after submit. All messages mount only with text as polite, atomic
`role="status"` regions, without data-reserve, minimum height or an empty grid
item. Assistive-technology announcement behavior still requires validation on
the developer's target screen reader; mounting a region with text is the
explicit approved auth pattern. The historical Account/Settings reservation
reference in this pass is superseded for Account by §6.14's persistent,
zero-height-when-empty result wrapper. The forms and submit controls expose busy
state with aria-busy.

Client-only display mapping leaves the submit handlers byte-for-byte unchanged:

| Existing string or branch | Recovery display |
| --- | --- |
| `If an account exists for that email, a reset link has been sent.` | unchanged, success style |
| `Too many reset requests. Please wait a few minutes and try again.` | `Too many reset requests. Wait a few minutes and try again.`, error style |
| `Passwords do not match.` | `Passwords don't match. Enter the same password in both fields.` |
| Update provider message containing `new password should be different from the old password` (case-insensitive) | provider message preserved verbatim, including punctuation |
| Any other returned update error | `We couldn't update your password. Try again.` |

Recovery's old nested brand glyph, italic heading fragment, bare input and
placeholder labels, loose result paragraphs and remembered-it footer are
retired. `.small-link` has no remaining production consumer and is removed from
its grouped and standalone rules; `.field-message.ok` is likewise unused.
Shared `.brand-glyph`, `.paper-card`, `.primary-button`, `.text-action`,
`.field-message` and `.field-message.error` rules remain for branding, error,
admin, authoring, discussion and sermon consumers. No unrelated rule is deleted.

Synthetic fixtures, at most eight labelled captures, raster samples, gap
measurements and regression signatures live only in gitignored
`.claude/evidence/auth-restyle/pass-4/`. Account and sign-in/Join are exact
before/after gates; Start's only allowed change is the approved unchecked-reason
copy (and wrapping it necessarily causes). Live recovery-session, reset mail,
password update, sign-out and screen-reader announcement validation remain
explicit developer browser gates; no real reset/password change is submitted.


### 6.19 Auth — Pass 5 static leaf loaders and cleanup

The installed Next loading.md and route-groups.md contracts were read before
implementation. Each leaf loading.tsx is a zero-argument Server Component:
it wraps that segment's page and descendants in Next's Suspense boundary, not
the same segment's layout/template/error. No loader reads params, search
params, pathname, cookies or authentication. Route groups do not change URLs;
`app/auth/(welcome)/loading.tsx` therefore serves only the chooser at `/auth`.
The other five leaves are sign-in, sign-up (Join), start-a-new-church,
forgot-password and update-password. No auth layout, parent/callback loader,
AppShell or bottom navigation is added; the root branded loader is unchanged.

AuthLoading in components/auth-presentation.tsx is server-compatible and takes
only a fixed chooser/sign-in/join/start/forgot/update variant. It renders one
polite, atomic Loading… status in a visually hidden `.sr-only` paragraph outside
an aria-hidden inert wrapper. All static geometry is inside that wrapper:
empty divs only, with no links, buttons, inputs, SVGs, brand words, values or
focus stops. Loader status text is available to assistive technology but is
not painted, so it requires no visible-text contrast sample.

Geometry reuses `.auth-page`, its welcome/flow modifiers, `.auth-content`,
`.auth-intro`, `.auth-card`, `.card--borderless`, `.auth-header`, `.brand-mark`
and an empty `.brand-glyph`, `.field`, `.field__label`, `.field__input`,
`.password-field`, `.password-toggle`, `.auth-form` and the existing button
classes on non-interactive divs. This preserves the real 24px gutters, 34rem
measure, normal-flow centering, mobile cardless state and 768px contained card.
The existing skeleton-block :is() scope includes `.auth-skeleton`; no second
fill system is added. Geometry and pseudo-elements have animation:none and
transition:none regardless of motion preference.

| Auth skeleton hook | Geometry contract |
| --- | --- |
| `.auth-skeleton` and six fixed variant modifiers | Hidden/inert ownership and route-specific initial-state geometry |
| `.auth-skeleton__title` / `__description` | Existing display/body size and 1.2/1.55 leading; fixed initial line counts, one line from 768px |
| `.auth-skeleton__line` | Short neutral bar within a full-sized text footprint; never words or data |
| `.auth-skeleton__label` / `__strut` | Label size × 1.3; empty input line strut uses body size × 1.45 so existing padding/borders determine the real control height |
| `.auth-skeleton__hint` and `--long` | UI size × 1.55; username and unchecked founder reason occupy two initial lines |
| `.auth-skeleton__note` | Founder UI size × 1.45, three mobile / two desktop initial lines |
| `.auth-skeleton__back`, `__forgot`, `__footer` | Fixed initial-copy quiet-link widths through existing UI-size tokens; real margins/padding/44px target reused |
| `.auth-skeleton__toggle` | Existing 44px toggle footprint, neutral opaque fill and no icon |

Join and Start have separate initial layouts. Start includes its note,
unchecked checkbox footprint and reason. Sign-in includes Forgot password and
its one-link footer. Update has no back link or footer. Chooser has only the
centered identity footprint and three bottom choice shapes. Loaders match
INITIAL state only: they cannot know a sign-in notice, prefilled-invite
validation, client error, mismatch, busy state or checked founder confirmation.
Fixed line counts are not a substitute for live wrapping at arbitrary widths
or text-resize settings; rectangle evidence covers 360/768 in both themes with
production fonts and no desktop scrollbar artifact.

Cleanup removes four redundant signupDisplayCopy identity cases (the default
already returns those values unchanged) and sign-in's two obsolete
`data-status-text` spans, whose CSS consumer is Settings-only. No handler,
request, displayed copy or Account/Settings rule changes. There are no unused
imports/variables in the four scoped components and no additional dead auth
CSS selector proven safe to delete. Shared branding, card/password primitives,
auth notes, status, quiet-link alignment and form-grid rules remain for real
consumers; unrelated CSS is not cleaned up.

Evidence is gitignored in `.claude/evidence/auth-restyle/pass-5/`: at most eight
labelled SYNTHETIC composites, loader beside real screen, all light theme (six
at 360, plus sign-in/Join at 768). Dark theme has rectangle/computed-state checks
only, never claimed screenshot evidence. Every variant is checked for one
status outside inert geometry, zero focusable elements, no computed motion,
no nav and matching header/title/field/submit/footer footprints at 360/768 in
both themes. Account signatures remain a 360/1024 both-theme gate. Final QA
includes real tsc --noEmit, npm build, build route-size availability, branch CSS
byte/file deltas and explicit lint-tool availability. Live browser/session/RLS
validation belongs to the developer; no real submission is made and synthetic
geometry is not live sign-off.

### 6.20 Lesson reader — structured plain text, Pass 1

Lesson reading alone adopts the Insight Timer **218** quotation/citation/prose
composition. Capture 327 is a Journal options sheet, not the primary reader.
The sermon reader, Sermons index, Home, Classes, Account and auth remain unchanged
in this pass. No loader, Home link, authoring UI, migration, font or dependency is
added. The only planned `#prayer-points` target is on `/sermons` in Pass 2;
**body parsing creates no canonical IDs and has no special Prayer points rule.**

The existing 720px `.page-wrap` gains the existing scoped 24px gutter through
`:is(.settings-page, .auth-page, .lesson-page)`. The short sticky header says
`Lesson`; Back to classes remains a real named link. Its title group renders the
actual lesson title, a Hanken line assembled from present section label, lesson
number, week and duration, and a static 6px cloth strip seeded by lesson ID.
A present quotation is a semantic blockquote with its reference as citation;
a reference without quotation remains visible on its own. There is no giant
hero, decorative entrance, social strip, share control or empty status band.

| Token | Value | Scope |
| --- | --- | --- |
| `--reading-header-h` | `76px` | Consolidates existing header/scroll-padding geometry without changing it |
| `--text-scripture` | `24px` | Preserves the approved fixed scripture size; computed-font doubling is required for synthetic text resize |
| `--sermon-cover-ratio` | `16 / 9` | Names the approved future sermon art ratio; no sermon art ships in Pass 1 |

Geometry tokens are declared once in the top root block and apply to both
themes. Existing shared `.reading-content`, `.reading-copy`, `.meta`, `.rule`
and scripture styling retain their legacy values for the sermon consumer.
Production Berean Serif remains static 600 normal; Hanken remains the existing
local variable interface/body face. No production font asset changes.

| Hook | Contract |
| --- | --- |
| `.reading-body__content` | Lesson-only centered `--measure` column; tokenized block padding, Hanken interface inheritance |
| `.reading-body__intro`, `__band` | Centered, normal-flow title grouping; static strip clips only decorative art |
| `.reading-title` | Sole lesson h1, Berean 600 normal, `--text-title` / 1.2, full wrapping, no synthesis |
| `.reading-meta` | Hanken 450, `--text-ui` / 1.45, muted text, normal tracking/style, wraps |
| `.reading-body` | Typed body flow, Hanken 400, `--text-reading` / 1.65, `--space-5` gaps |
| `.reading-body__heading`, `__subheading` | Body h2/h3 at `--text-heading`/`--text-reading`, Berean 600 normal / 1.3; larger preceding group space |
| `.reading-body__paragraph`, `__list`, `__list--ordered`, `__list--unordered`, `__item` | Selectable prose and semantic lists with explicit decimal/disc markers (the global reset removes defaults), meaningful newlines, bounded wrapping and tokenized list indentation/item gaps |
| `.reading-body__scripture`, `__quote`, `__citation` | Semantic blockquote/cite, approved 24px Berean quotation using existing scripture class; Hanken reference |
| `.reading-body__note`, `.margin-note__label`, `.margin-note__text` | Authored note with `--rail` inline rule, Hanken label/prose; not a personal saved-note claim |
| `.reading-body__section`, `__question` | Existing `.review-section` and question vocabulary; real 44px-minimum toggles, strong boundary, named-property press/background feedback and focus |
| `.reading-body__thought`, `__byline`, `__author`, `__thought-text` | Read-only real thought/name/time, Hanken metadata/body, full wrapping; no count, avatar, composer or empty module |

`lib/reading-blocks.ts` is pure and dependency-free. `paragraphs: string[]`
remains the storage contract; forms/actions/normalization are unchanged. Each
block records zero-based input index/line and UTF-16 source offsets. Every source
character—including blank separators—is accounted for once; whitespace-only
blocks are not painted. CRLF is read as a line boundary; displayed content is not
title-cased, deduplicated or interpreted as HTML.

Recognition precedence:

1. Standalone `## Heading` starts an h2; `### Subheading` is h3 after an h2,
   otherwise it is promoted to h2. Markers require nonempty text/whitespace.
2. `[Scripture: reference]` requires nonempty quotation lines in the same
   blank-line-delimited input block; an incomplete marker remains literal.
3. Explicit `- `, `* ` and `• ` runs are unordered lists. At least two sequential
   `N. ` or `N) ` items with matching punctuation form an ordered list preserving
   its start. Adjacent list-only input entries may join. Lone/mismatched numeric
   markers remain prose; no numbered heading inference is added.
4. A single ALL CAPS line becomes h2 only within eight words/80 Unicode code
   points, with substantive content following and no terminal sentence
   punctuation/list prefix. Unicode cased letters, including Yoruba, are used.
   This legacy inference runs only on the first line of an input entry or a line
   directly following a blank line; mid-entry CAPS stays in its paragraph.
5. An isolated bounded `Short label:` is h3 **only after an h2 in the same body**
   and only at the same entry/after-blank isolation boundary; otherwise it is
   prose. Mid-entry and inline label/explanation text remains prose. Explicit
   `##`/`###` markers remain standalone wherever their line appears.
6. Everything else is a literal paragraph. There is **no** legacy quoted-scripture
   detector, Bible-book allowlist, special prayer-section recognition or body ID.

The renderer is server-compatible and has no browser/action/data imports. An
authored marginal note follows the second real prose block, otherwise the first;
with no prose it follows the body, and with an empty body it still renders once.
It never interrupts a list or quotation or attaches to an isolated heading.
Questions retain `Make it yours`, native buttons and `aria-pressed`, with the quiet
line `These marks last only for this visit.` The route keys presentation by
lesson ID. `From the room` is rendered only when real thoughts exist and reuses
`.review-section`; the obsolete `.share-section` hook is retired.

The existing passive-listener/ref/rAF transform rail remains document-scroll
feedback, not saved progress. Reduced motion removes question transitions; no
new filtered surface, height animation or looping motion is introduced.

Validation evidence belongs only under gitignored
`.claude/evidence/lesson-sermons/pass-0/` and `pass-1/`. A fresh baseline contains
432 existing protected signatures plus 144 new Classes/detail/Home/lesson/Sermons
signatures. Only lesson records may change. Synthetic fixtures/typecheck/build
are not developer signed-in browser, RLS, native zoom or screen-reader sign-off.


### 6.21 Sermons index, prayer points and Home's prayer destination

The Sermons index is now a 720px `.sermons-page` column with the same 24px
gutters as Settings/Auth/Lesson. Its sole h1 is `Sermons`; the former decorative
`Sermons / & prayer.` emphasis and intro filler are removed. The surface follows
the reading reference's quiet dated-note rhythm, not its social or audio chrome.
The sermon detail route, Classes, class detail, Account, auth, Profile and
Settings are unchanged in this pass. No loader, authoring UI, migration, RLS
surface, dependency, font, image or filtered surface is added.

**Sermon cards.** `.sermon-list` is a semantic single-column `ul` of whole-card
links. Each `.sermon-card` reuses `.card.card--borderless` inside the widened
borderless `:is()` scope. `.sermon-card__art` is a contained static 16:9
`CoverCloth` plate seeded by `sermons.id`, using the new `--sermon-cover-ratio`
token. Only that decorative layer is aria-hidden and clipped. The metadata line
joins present `date` and `speaker` with ` · ` and omits blanks; `tag`, when
present, is a separate quiet Hanken label, never clay/destructive styling.
`.sermon-card__title` is the card h2 in Berean Serif 600 normal at
`--text-heading`/1.25. `.sermon-card__summary` is Hanken body text clamped to two
lines; the full summary remains on detail. The real link keeps an explicit
`Read note` cue, focus ring and pressed/hover background; there is no fabricated
folio, audio control, bookmark, share or count.

**Empty copy.** The whole-list empty state is `.sermons-page__note`, a quiet
paragraph separated from the h1 by `--space-5`, with no repeated heading, action
or link to an unbuilt editor. The
route reads `getCurrentRole()` concurrently with the sermon and prayer readers
solely to select copy. Members and leaders see `No sermon notes yet. Notes appear
here after your church admin publishes them.`; admins see `No published sermon
notes yet.` Role is never a permission test.

**Prayer points.** `.sermons-page__prayers` is the only canonical
`id="prayer-points"` destination. It always renders, including when empty, and
uses `scroll-margin-block-start: var(--space-4)` with
`scroll-margin-block-end: var(--space-5)`; global scroll padding already clears
the 76px chrome and the floating nav, and the header height is not added twice.
When no published prayer exists it shows the quiet sentence `No published prayer
points yet.`

Each prayer shows real `text`, the display `name` obtained through the existing
`displaysFor()`/`member_display()` path, and relative `time`. There is no heart,
count, avatar, social proof or inferred selected state. The action is the
explicit visible button `I’m praying` (`.btn.btn--secondary`), which calls the
existing `confirmPrayer(id)`: a plain insert that treats the duplicate
primary-key conflict (SQLSTATE 23505) from a repeat tap as success; no new query
or migration is introduced.

`SermonsView` keeps keyed local state: one `.prayer-item__result` persistent
polite/atomic `role="status"` wrapper per prayer, outside the body grid, empty
and zero-height with no margin while idle. `.prayer-item__status` mounts only
when there is text: pending (`Recording your prayer…`), success (`Prayer
recorded.`, only after a successful return) or a bounded failure
(`We could not record your prayer. Try again.`). Only the submitted row is
disabled and `aria-busy` while pending; other rows remain available. A returned
`{ error }` or thrown request failure restores the control and shows the bounded
error, never success. A repeat tap is an idempotent no-op that still reports
`Prayer recorded.`; it is not a toggle and not proof of a prior stored
confirmation.

`HomeView` wraps the already-fetched prayer card in a real
`.home-reflection-link` link to `/sermons#prayer-points`, retaining
`.home-prayer` content and adding the truthful `.home-link-cue` text `Read prayer
points`. It uses a plain fragment href with no `scroll={false}` and no custom
scroll handler. The link exists only when a published prayer was actually
fetched; Home still never calls `getLesson()`, adds no count and changes no
other module or loader.

**CSS and retired hooks.** The existing 24px gutter, borderless-card and
large-title `:is()` hooks are widened in place at unchanged specificity for
`.sermons-page`; only the index title uses the 44px display role. New hooks are
`.sermons-page__main`, `__note`, `__prayers`, `__section-title`;
`.sermon-list`, `__item`, `.sermon-card__art`, `__body`, `__meta`, `__tag`,
`__title`, `__summary`, `__cue`; and `.prayer-item__body`, `__byline`,
`__author`, `__time`, `__text`, `__action`, `__result`, `__status`. Legacy
`.sermon-card` element rules, `.sermon-top`, `.sermon-bottom`, `.tag`,
`.prayer-list` padding, prayer element selectors, `.insight-actions` and
`.brick-avatar` are retired only after grep proved no remaining consumer. The
still-shared `.insight`/`.feed-item`/avatar rules remain, and the sermon detail's
legacy reading styles are untouched. No raw targeted colours/lengths, forbidden
custom-property syntax, duplicate declaration, bare component element selector
or new filtered surface is introduced.

**Lesson isolation (Pass 1b).** The lesson parser's legacy ALL CAPS and
`Short label:` inference runs only at an input entry's first line or directly
after a blank line; mid-entry lines stay in their paragraph. Explicit `##`/`###`
markers remain standalone anywhere. The lesson quotation now sets
`max-inline-size: none`; the unused `.share-section` and `.section-note` hooks are
gone. All lesson, Sermons-index and populated-Home records are the only allowed
signature changes; sermon detail and every other protected screen remain
identical.

Validation evidence is synthetic and lives only under the gitignored
`.claude/evidence/lesson-sermons/pass-1b/` and `pass-2/`. Typecheck, build,
synthetic fixtures and the 576-signature comparison do not close the developer's
signed-in browser, real prayer acknowledgement, RLS, native zoom or
screen-reader gates.

### 6.22 Sermon detail reader and Pass 2b fixes

The sermon reader reuses the lesson reading shell: the wrapper is
`.page-wrap.sermons-page.sermon-reading`, the sticky `ReadingHeader` carries the
real “Back to sermons” link and the short title “Sermon note”, and the measure
column is `.reading-body__content`. Inside `.reading-body__intro` a contained
16:9 `.reading-body__plate` renders `CoverCloth` seeded by `sermon.id` at
`--sermon-cover-ratio`, followed by `.reading-title` and one `.reading-meta`
line joining detail date, speaker and tag while omitting blanks. The summary is
a plain Hanken `.reading-body__summary` paragraph and is never routed through
`ScriptureQuote`. Body paragraphs and the “A thought to carry” note come from
the shared `ReadingBody`; the closing renders exactly once as a distinct final
`.reading-body__closing` paragraph. There is no rail, thoughts, bookmarks,
counts or recommendations, and `sermon.id` keys the presentation.

New hooks are `.reading-body__plate`, `.reading-body__summary` and
`.reading-body__closing`. The page reuses the existing `.page-wrap` 24px gutter
and the `.sermons-page` borderless/large-title scope; no new card surface is
introduced.

**Date fix.** `sermons.date` is date-only. `formatSermonDates()`
(`lib/sermon-date.ts`) parses it at UTC midnight and formats it with a UTC
`Intl.DateTimeFormat`, so the stored day cannot shift with the rendering host's
timezone. An author-supplied `detail_date` still wins, and an invalid or
missing date becomes empty metadata instead of a render crash.

**Retired after grep.** `.reading-content` and `.reading-content > h1`,
`.reading-copy` and its `p` rules, the `.reading-deck` base and
`.reading-deck--summary` (`.reading-deck--scripture` remains for
`ScriptureQuote` and Home’s verse), the legacy `.margin-note` block and its `p`
rule (`.margin-note__label`/`__text` remain inside `ReadingBody`), `.rule` with
the now-unused `Rule` component, and `.lesson-meta`, which had no consumer.

**Pass 2b.** Sermon cards use `div` for `.sermon-card__art` and
`.sermon-card__body` so the card `h2` sits in valid HTML with no visual change.
The prayer button keeps keyboard focus while pending: it uses `aria-disabled`
and an early return in the click handler instead of `disabled`, with
`aria-busy` retained. There is no prayer-specific disabled rule: the shared
`.btn:disabled, .btn[aria-disabled='true']` rule supplies the dimmed look, and
`.btn:active` / `.btn--secondary:hover` exclude `aria-disabled` so no press
scale or hover response appears. The closing paragraph uses the body-paragraph
type (Hanken 400 at `--text-reading`, 1.65 leading).

### 6.23 Reading and Sermons static route loaders

`components/reading-loading.tsx` is server-compatible and exports
`ReadingLoading` (fixed `lesson` and `sermon-detail` variants) and
`SermonsIndexLoading`. `app/classes/[lessonId]/loading.tsx` and
`app/sermons/[sermonId]/loading.tsx` render the reading variants;
`app/sermons/loading.tsx` replaces the branded loader with the index geometry.
Each `loading.tsx` is a zero-argument Server Component that reads no params,
cookies, authentication or content data, and none calls `AppShell` (whose
auth reader is not a static fallback concern; the surrounding shell owns the
bottom nav).

Every loader emits exactly one visually hidden polite/atomic `role="status"`
(`Loading lesson…`, `Loading sermon…`, `Loading sermons…`) outside one
`aria-hidden="true"` inert geometry wrapper. The wrapper owns all geometry and
uses empty blocks only: no words, controls, focus stops, SVG cloth, invented
counts or dates, and no animation or transition on any element or
pseudo-element (`animation: none; transition: none` on the wrapper and all
descendants including `::before`/`::after`).

The lesson and sermon-detail variants reuse the production reading classes so
their footprints match the real screens: `.page-wrap lesson-page` /
`.page-wrap sermons-page`, `.reading-skeleton__header` (the 76px reading header
row with its 44px icon and centred title block), `.reading-body__content`
(the 34rem column with `--space-6` / `--space-7` block padding),
`.reading-body__intro`, the 6px `.reading-body__band` or 16:9
`.reading-body__plate` (`--sermon-cover-ratio`), `.reading-title` and
`.reading-meta` line wells, the lesson's `.reading-body__scripture` quote and
citation wells, the sermon's `.reading-body__summary` well, and a
`.reading-body` grid of short `.reading-skeleton__lines` groups. Line-bar
heights are derived from the existing type tokens (`--text-title`,
`--text-scripture`, `--text-reading`, `--text-ui`, `--text-body`,
`--text-heading`, `--text-label`) so the shapes track root-font scaling.

The index variant reuses `.page-wrap sermons-page`, `.topbar` with
`.brand-mark`/`.brand-glyph` plus a text and toggle bar, the
`.sermons-page__title` 44px block, a `.sermon-list` of `.sermon-list__item` /
`.sermon-card.card.card--borderless` shapes (16:9 `.sermon-card__art` plate
plus `.sermon-card__body` with meta, tag, title, two-line summary and cue
wells), and the `.sermons-page__prayers` section with its
`.sermons-page__section-title` heading block. There is no prayer item, prayer
text or fake `#prayer-points` target.

CSS is appended after the Auth loader block in `app/globals.css`. The existing
`.skeleton-block` scope is widened in place to
`:is(.classes-skeleton, .home-skeleton, .profile-skeleton, .settings-skeleton,
.auth-skeleton, .reading-skeleton, .sermons-skeleton) .skeleton-block` at the
same specificity and values; the `.reading-skeleton__header` selector is added
to the existing `.topbar, .reading-header` height/alignment rule. New hooks:
`.reading-skeleton` and the `--lesson` / `--sermon-detail` variants,
`.reading-skeleton__geometry`, `__header`, `__icon`, `__header-title` /
`__header-title-line`, `__title` / `__title-line` (`--short`), `__meta` /
`__meta-line` (`--short`), `__quote` / `__quote-line`, `__citation` /
`__citation-line`, `__summary` / `__summary-line` (`--short`), `__lines`,
`__line` (`--short`); and `.sermons-skeleton`, `__geometry`, `__brand`,
`__toggle`, `__title`, `__card`, `__meta` / `__meta-line`, `__tag` /
`__tag-line`, `__card-title` / `__card-title-line`, `__summary`, `__line`
(`--short`), `__cue` / `__cue-line`, `__heading`. No color-mix()/oklch() in
custom properties, no bare element selectors, no filtered surface, no new
dependency, font or image.

Synthetic evidence in `.claude/evidence/reading-loaders/` (gitignored): a fresh
576-record signature baseline from the branch tip before the edit and a
600-record after run (576 unchanged, 24 new loader records); per-loader
structural checks (one status outside the inert hidden geometry, `aria-busy`
main, zero focusable/forbidden/SVG/text/motion) at 320/360/768/1024, both
themes and normal/200% text; rectangle comparison against the real synthetic
screens; eight labelled contact sheets (loader beside real screen, both
themes); and JS/CSS/markup byte deltas. Live signed-in verification remains
with the developer.

---

## 7. Imagery — generated cloth, not photographs

### 7.1 The component

**`CoverCloth`**: one server component, pure inline SVG, no network, no
dependency. It hashes the seed (a class, lesson or sermon id) into four
deterministic choices and draws a woven-textile plate — the visual vocabulary of
indigo adire and aso-oke:

```
seed ─┬─ ground     : one of 6, from the cloth arc only (§7.2)
      ├─ motif      : one of 8 (arcs, comb, chevron, dot grid, diamond, wave, scallop, cross-band)
      ├─ rhythm     : stripe count 3–9, from a second hash of the seed
      └─ rotation   : 0° / 90° / 180°, so two same-motif plates never mirror exactly
```

One seed, four production variants, so a class's cover and its small marks agree:

| Variant | ViewBox | Used for |
| --- | --- | --- |
| `cover` | `0 0 100 100`, `xMidYMid slice` | 3:4 shelf covers (126×168, 144×192, 168×224) and the content-sized detail hero/cover |
| `plate` | `0 0 100 100`, `xMidYMid slice` | Other square-source plates and the retained 3:1 preview crops |
| `strip` | `0 0 100 8`, `preserveAspectRatio="none"` | 6px lesson band |
| `spine` | `0 0 8 100` | 6px vertical spine |
| `thumb` | `0 0 100 100` | 44px row thumb, rhythm capped at four |

The 3px edge is retired. Strips and spines carry their own filled geometry; a
square plate squeezed into a hairline is noise.

Constraints for low-end Android: **≤30 total SVG elements**, counting the SVG
root, ground rectangle, group and generated marks; no filters, gradients-with-
blur, animation or network request; integer emitted geometry. Motifs have explicit
allowed rotations. Comb excludes its cross-like 90° crop, dot grid remains identifiable
in the middle third, and cross-band excludes its crop-destroying 90° rotation. The
cross-band side bars stay inside `x=18–30` and `x=70–82`; the production geometry
audit keeps both bars visible in every retained 3:4 cover and 3:1 hero sample.

### 7.2 Canonical grounds and motif inks

Brass means *your place*, sage means *the room*, and clay means *destructive*.
No cloth ground or motif may use those semantic hues. New cloth tokens use
comma-form `rgba(r, g, b, a)`.

| Ground | Ground | Motif ink | Ground vs dark page / raised | Ink vs ground |
| --- | ---: | ---: | ---: | ---: |
| 1 slate blue | `#304B64` | `#607A92` | `1.915 / 1.701` | `2.028` |
| 2 indigo | `#304879` | `#637CAB` | `1.925 / 1.710` | `2.148` |
| 3 blue-violet | `#3C3C7B` | `#66639F` | `1.756 / 1.560` | `1.812` |
| 4 violet | `#5B4691` | `#8A74BE` | `2.257 / 2.005` | `1.950` |
| 5 plum | `#6B3C5E` | `#96617F` | `2.012 / 1.787` | `1.773` |
| 6 teal | `#225E5E` | `#588B8F` | `2.340 / 2.079` | `1.945` |

Ground 6 has OKLCH hue 195.18°: 42.16° from dark sage, 47.61° from
light sage, at least 114.71° from brass and 164.12° from clay. Future cloth hues
remain at least 40° from all semantic primitives. Ratios use WCAG sRGB relative
luminance; inter-ground checks use CIE76 and hue checks use OKLCH.

### 7.3 Where each surface gets cover art

| Surface | Treatment | Reasoning |
| --- | --- | --- |
| Class | 3:4 shelf covers; full-bleed mobile detail hero / desktop cover, growing with the caption | Cloth identifies the class; Berean names and Hanken leader lists share a faux caption plate |
| Lesson | **A 6px cloth band, plus the rail** — not a big image | Reading content stays above decoration |
| Sermon | 16:9 letterbox plate | A sermon is a dated object — a bulletin |
| Profile | The avatar becomes a **bookplate**: initials stamped in a cloth ring | A library card rather than a social avatar |
| Compact class row | 44px cloth thumb | The smallest retained identifying plate |

**Real photos later:** nothing structural. Only a church's own material — a
building, a logo, series art — on a nullable `cover_url`, with cloth as the
fallback so nothing renders empty. `next.config.mjs` sets
`images.unoptimized: true`, which must be revisited then.

### 7.4 The preview sheet is a retained gate

Before a production screen renders cloth, the admin-only `/dev/cloth` route shows
both themes side by side with:

1. every ground × motif at 126×168, 144×192 and 168×224;
2. captioned and uncaptioned covers;
3. every motif in the real 280×93.33 and 320×106.67 3:1 crops, at every allowed
   rotation and minimum/maximum rhythm;
4. every motif as a 44×44 thumb, 200×6 band and 6×96 spine;
5. default hashes from narrow real class, lesson and sermon ID readers;
6. visible total-element counts for the heaviest samples;
7. production Berean Serif and Hanken, Google-split Hanken and upstream Source Serif 4 controls;
8. real-name greeting samples rendered wholly in Berean Serif, plus 22px/24px scripture and 44px/70px clipping checks.

The `.cloth-scope` grid items allow shrinking with `min-inline-size: 0`. Fixed-size art in `.cloth-grid` keeps its explicit audit dimensions inside a bounded horizontal scroller when wider than the available space; it never expands the page. At 320px and 360px, Chrome's native focusable scrollers show a focus ring and respond to arrow keys. Keyboard verification waits for native smooth scrolling to settle before measuring visibility.

Caption plates are unblurred faux material. Both caption lines use primary text.
The production browser rasterized all six grounds and six motif inks in both
themes with Dark Reader disabled for the audit. All 24 cells pass: the minimum
light ratio is 13.65:1 and the minimum dark ratio is 12.49:1 (dark over motif ink
4). The 0.94 plate alpha therefore remains approved.

The final DOM audit rendered 522 cloth SVGs: maximum declared and actual count 30,
zero count mismatches, zero over-limit samples and zero decimal geometry values.
All eight motifs remain identifiable across their allowed rotations and minimum/
maximum rhythms. The audit raised the minimum-rhythm wave into the middle third
and removed comb's cross-like 90° rotation before passing.

`proxy.ts` and the page both enforce the admin gate. Keep the route until explicit
approval; do not delete it automatically when production plates land.

---

## 8. Voice and honesty

These are product rules, not style preferences, and they are the reason a Batch 1
exists at all.

- **Never ship a control that does nothing.** Wire it or remove it. A dead
  `.icon-button`, a heart that can never increment, a tab that never switches —
  all are defects, not placeholders.
- **Never show a hard-coded figure as data.** `3 THOUGHTS`, `18%`, `LESSONS 0`
  are lies the UI tells. Every number traces to a query.
- **A label must match its data.** If a query orders ascending and returns the
  first row, the label is not `CONTINUE READING`.
- **A disabled control states its reason in visible text beside it.** A disabled
  button is not focusable, so a tooltip would never be announced.
- **A skeleton, not a spinner**, for content of known shape.
- **One job and one primary action per screen.** A button that adds a repeater row
  belongs with the repeater, not in the footer beside Save; a destructive action
  belongs at the end, not one slip from the primary.
- **Reading text is the most comfortable text in the app.** Nothing decorative
  goes above it, and nothing blurs behind it.

---

## 9. Rules that each caught a real bug

Keep these; they are cheap and they were expensive to learn.

1. **No CSS rule may target a bare element tag inside a component block.**
   `.lesson-index > span` (0-1-1) silently outranked `.meta` (0-1-0) and rendered
   the `Week 1` label as 27px gold serif. Style by class. This trap is one
   keystroke away on every new component.
2. **Token values use hex, `rgb()` or comma-form `rgba()`** — no `color-mix()`,
   no `oklch()` in a
   `--*` property (§3.5).
3. **Text on a brass fill is always ink** (§1.4).
4. **A control's border reaches 3:1 against the surface it sits on**, and the
   surface it *actually* sits on is the one to measure (§1.4).
5. **Server Actions return `{ error: string | null }`, never throw.** Next.js
   redacts a thrown Server Action message in production: it looks fine in
   `npm run dev` and becomes a useless generic error once deployed. A converted
   action also needs its **call site** to handle the returned error, or a throw
   just becomes a silently-dropped result.
6. **Time-of-day logic names its timezone** through `Intl.DateTimeFormat`, and any
   zone from a request header goes through `safeTimeZone()` first — an unknown
   zone throws a `RangeError` that takes down the whole page render.
7. **`Intl.DateTimeFormat` is not the only thrower.** Anything derived from a
   request header is untrusted input.

---

## 10. Not yet built

Designed here so the feature work slots in without another redesign. **None of
this exists yet, and none of it may be rendered as a control until its backend
does.**

1. **Bookmarks, and the ribbon as a real save.** A `bookmarks` table (`user_id`,
   nullable `lesson_id`, nullable `sermon_id`, `created_at`, a constraint that
   exactly one target is set) with own-row read/insert/delete RLS. Returns three
   things: the reading-header save toggle, the sermon bookmark button, and
   `Bookmarked notes` in the library. **This is what makes the ribbon mean
   *kept*, not only *where I am*.**
2. **Per-user lesson progress.** `lesson_progress` (`user_id`, `lesson_id`,
   `percent`, `last_read_at`, PK on user+lesson), own-row RLS. Returns the rail
   stub on the `/home` card, the current-lesson marker in rows, a truthful
   `CONTINUE READING`, the `LESSONS` stat, and an honest `% READ`. Together with
   item 1 this is the **full four-instance ribbon system**.
3. **Reflections as a real surface.** No library rows render yet: the list
   (`insights` where `author_id = you`, joined to lesson titles) and editing
   (`updateInsight` / `deleteInsight` exist, unused) both wait for their batch.
4. **Reading settings that sync across devices.** Cookies cover one device; a
   `reading_settings` table carries them across.
5. **Hearting.** `insights.hearts` and `discussions.hearts` are real columns with
   nothing that increments them, which is why the affordances are removed now.
   Needs a conflict-safe increment, an own-heart row, and an un-heart.
6. **Replies.** `createDiscussionReply` / `updateDiscussionReply` /
   `deleteDiscussionReply` all exist with no UI.
7. **Notifications.** The bell, as a feature.
8. **Authoring surfaces that are missing.** `createSermon` / `publishSermon`,
   `createPrayerPoint` / `publishPrayerPoint` (members can write draft prayers and
   have no screen to do it on), and `createDiscussionTopic` are wired server-side
   and unreachable from the UI.
9. **Author-supplied cover photography.** A nullable `cover_url` on `classes`,
   `sermons` and `lessons`, cloth as the fallback, `next/image` with explicit
   dimensions, and a decision about `images.unoptimized: true`.
10. **A Library tab or route.** Revisit once 1–3 exist. The Profile sections
    built then are the content that would move.

### 10.1 Batch 3 progress — Classes and Home composition implemented

The Classes index and class detail contracts are implemented in §6.9–§6.10,
with the unclosed validation gates in §6.11. Their approved amendments supersede
the earlier two-column Other-class tiles, Hanken display titles, sticky detail
header, compact name echo and repeated lesson empty headings.

- Classes uses a column-edge shelf with 24px gutters and 20px/24px third-cover
  peeks at 320px/360px. Other classes are whole-row links. Lessons remain last
  and eligibility-scoped, with the actual class name in their metadata.
- Detail uses a full, unclamped identity caption over a growing cloth hero/cover.
  Its two chips are faux and opaque, never filtered. Tools switch on detail
  `viewerRole`; a named-leader non-member note is not a join control.
- Personal class/lesson data is active explicit memberships plus the separately
  modelled active led class. Existing `getClassLeaders()` supplies every leader;
  do not replace it with direct profile lookups or `member_display()`.

Home is one server-rendered editorial flow: visitor-zone date and one complete
`Welcome back` greeting; Latest lesson; the lesson's scripture; the shared class
shelf; Sermons and Community destinations; one review question; one thought on
the latest lesson; and Prayer corner. Latest lesson alone keeps a quiet note when
no eligible lesson exists. The verse, question and thought modules are omitted
when their required lesson data is absent; Prayer is omitted when no published
prayer exists. Sermons and Community retain truthful empty inset panels, and an
empty `.home-reflections` wrapper is never rendered.

`app/home/page.tsx` starts the existing independent readers together. The eligible
`getLatestLesson()` summary feeds `getHomeLessonHighlights(id)`, a bounded,
user-scoped reader which intentionally mirrors `getLesson()`'s RLS behavior while
selecting at most one lesson row, the first question by `sort_order`, and the
newest insight by `created_at`. Its one optional `member_display()` call receives
exactly that insight's author id. Home never calls `getLesson()`. “Latest lesson”
means the existing creation-ordered eligible published result; the UI never says
“just published”.

The Home class section filters `getClassCatalog()` by `isMine`; with no personal
rows it relabels and renders the complete active catalog as `Classes at your
church`. The shared `ClassShelf` retains its semantic list, focus order, native
snap and visible continuation. Sermons uses `getSermons(1)`, Community uses the
real `getLatestDiscussionPrompt()`, and Prayer uses `getPrayerPoints(1)`. Prayer
is static selectable text with no chevron, count or link until Sermons exposes a
real `#prayer-points` destination.

`.home-page` gives the existing 720px `.page-wrap` 24px gutters so only the shelf
bleeds to the column edges. `.home-welcome`, `.home-section`, `.home-latest`,
`.home-verse`, `.home-destinations`, `.home-destination`, `.home-reflections`,
`.home-reflection-link`, `.home-thought` and `.home-prayer` families scope the
composition. They reuse `.card`, `.card--borderless`, `.row`, `.folio`,
`.reading-deck--scripture`, the shelf/caption classes and existing tokens. The
verse is a borderless card with existing spacing tokens and the same tokenized
3px inline-start accent rule as `.margin-note`; `--accent-rule` exists so the
shared thickness is not duplicated as a component literal. The single borderless
rule is `:is(.class-detail, .classes-page, .home-page) .card--borderless`; no
treatment is duplicated. Destination tiles stack at 320px and use two
`minmax(0, 1fr)` columns from 360px. Their `--bg-raised` outer surface
stays raised at rest, hover and press while the inset remains `--bg-sunken`, so
the two surfaces never merge; hover exposes the existing `--line` hairline and
press uses `--line-strong`. From 768px question and thought share two columns,
Prayer remains last and spans the row, and any lone reflection module spans both
columns; DOM and keyboard order never change, and no text surface has a fixed
height.

Home's only signature motion reveals the fixed `--cloth-band` strip with
`clip-path: inset(0 100% 0 0)` to `inset(0)`, mirrored under `[dir='rtl']`, over
`calc(var(--dur-slow) + var(--dur-fast))` with `var(--ease-out)`. It runs once only
inside `prefers-reduced-motion: no-preference`; the base strip is fully visible,
so reduced motion and unsupported clipping lose no content or geometry. No other
Home entrance animates. The strip uses `CoverCloth`'s production `strip` variant,
with no new asset or dependency.

The existing bottom nav, Sermons, Profile and shared branded loader are unchanged.
Real `backdrop-filter` remains limited to `.bottom-nav` and `.reading-header`.
Authoring lesson forms continue to hide nav through the shared route matcher.
Classes index, class detail and Home retain static, shape-matched route loaders.
The Home loader reuses the production Header, gutters, shelf widths, destination
breakpoint and reflection order without links, controls, cloth SVGs, words,
figures or animation. `:is(.classes-skeleton, .home-skeleton) .skeleton-block`
widens the existing static block declaration with the same specificity and values;
it does not change either Classes loader, while class detail keeps its separate
`class-detail-skeleton__*` pattern. The admin-only `/dev/cloth` route remains the
retained cloth/font gate, and removing it still requires explicit approval. This
Home pass adds one bounded reader and its presentation type, but no migration,
new RPC, RLS surface, service-key path, action, font or image file.

### 10.2 Home validation boundary — 2026-11-07

All evidence in this section is **synthetic**. The canonical populated fixture used
real production components with fixed lesson, scripture, class, sermon, discussion,
question, thought and prayer props; a separate synthetic fixture removed the
lesson-dependent highlights and prayer; another forced destination hover and press.
The static loader fixture rendered the production `app/home/loading.tsx`. Checks and
captures covered 320px light plus 360px light and dark. The 360px destination labels
were also checked at 200% CSS text resize: both wrapped only when their 128px and
171.66px natural widths exceeded the 96px available width, and document width stayed
360px. Native browser page zoom was not tested.

Pass 2 raster checks sampled exact foreground and painted card pixels from PNGs at
DPR 1 rather than relying on computed colors alone:

| Pair | Light | Dark | Requirement |
| --- | ---: | ---: | --- |
| Verse reference / raised card | 5.93:1 | 6.11:1 | 4.5:1 ✓ |
| `Open lesson` / raised card | 5.63:1 | 8.19:1 | 4.5:1 ✓ |
| `Read lesson` / raised card | 5.63:1 | 8.19:1 | 4.5:1 ✓ |
| Raised tile / sunken panel | 1.22:1 | 1.13:1 | Nested-surface distinction; no WCAG text claim |
| Press edge / raised tile | 3.81:1 | — | 3:1 ✓ in the sampled light state |

The corresponding fixes put the verse in a raised borderless card with a tokenized
3px inline-start rule; omitted absent verse, question, thought and prayer modules;
kept destination cards raised through hover and press; reduced destination padding
and header gap; changed label wrapping to `break-word`; aligned both panel bottoms
through a `1fr` panel row; and restored Latest lesson to the same raised surface as
the verse. Computed Latest/verse backgrounds matched at `rgb(255, 255, 255)` in
light and `rgb(29, 36, 56)` in dark. At 360px both destination cards ended at
1346.64px and both panels at 1333.64px.

The synthetic Home loader has one `Loading home…` status outside one hidden inert
geometry wrapper, with `aria-busy="true"` on `main`. The wrapper contains zero text,
links, buttons or SVGs. At 360px its shelf measured 360px locally with 504px of
scroll content; at 320px it measured 320px with 450px of scroll content. Destination
tiles were two 150px columns at 360px and two stacked 272px cards at 320px. The
loader document was 1960px tall against 2208px for the canonical populated fixture,
a delta of -248px (the loader is 88.8% of populated height).

Rendered route-root UTF-8 HTML from the same synthetic development fixture measured:

| Route-local root | Bytes | Loader delta |
| --- | ---: | ---: |
| Retired branded Home loader | 409 | +5172 |
| Static Home skeleton | 5581 | — |
| Canonical populated Home | 9444 | -3863 |

These are serialized route-root `outerHTML` bytes, not a production transfer-size
claim and not the Next.js document, hydration scripts or compression. Before/after
browser signatures for the Classes loader were field-for-field equal across shared
block display, fill and radius plus title, cover, row and shelf geometry. The same
comparison passed for class-detail header blocks, art block, lines, folio and hero;
its CSS selector was not widened.

Live signed-in member, leader and admin behavior under current RLS remains
unverified, including no-class and no-lesson accounts. Safari, older WebViews,
native page zoom and developer signed-in sign-off also remain unverified. The
synthetic fixtures, raster checks, typecheck and build do not close those gates.

---

## 11. Changing this document

- Update **here first**, then the code, in one change — never the reverse.
- Every token, class and rule documented must exist in `globals.css` when the
  change lands. Nothing aspirational in §1–§8; aspirational work goes in §10.
- A new component class is documented in §6 and in `AGENTS.md` if it carries a
  rule rather than just a style.
- Anything in §9 needs a bug behind it. Don't add speculation.
