# FAQ Section — Gutenberg Block

A custom Gutenberg block that displays FAQs from the `faq` Custom Post Type in an accessible accordion layout. Automatically generates `FAQPage` or individual `Question` structured data (JSON-LD) for SEO.

---

## Requirements

- WordPress 6.3+
- PHP 7.4+
- The `faq` CPT and `faq_category` taxonomy registered (provided by the Silicon child theme)

---

## Installation

1. Upload the `faq-gutenberg-block` folder to `wp-content/plugins/`.
2. Activate the plugin in **Plugins → Installed Plugins**.
3. The **FAQ Section** block will appear in the block inserter under the **Widgets** category.

---

## Usage

Insert the block on any post or page. Configure it via the **Settings** sidebar:

### Content
| Setting | Description |
|---|---|
| Section Heading | Text displayed above the accordion. |
| Heading Tag | Semantic tag for the heading — H2, H3, or H4. |
| Intro Text | Optional paragraph displayed below the heading. |

### FAQ Query
| Setting | Description |
|---|---|
| Filter Mode | **Latest FAQs** — most recent by date; **By Category** — filter by `faq_category` terms; **Manual Selection** — hand-pick FAQs and set their display order. |
| Number of FAQs | How many to show (Latest mode only). |
| Order By / Order | Sort field and direction (Latest mode only). |
| Content Source | Use the FAQ's full **Post Content** or its **Excerpt** as the answer. |

### Display
| Setting | Description |
|---|---|
| Initially Open | Start with all items closed, or the first item open. |
| Allow Multiple Open | When off, opening one item closes all others. |
| Schema Type | **FAQPage** (recommended for dedicated FAQ pages), **Individual Questions** (for FAQ sections embedded within other pages), or **None**. |
| Hide Block if No FAQs Found | Renders nothing on the front end if the query returns empty. |

### Advanced
| Setting | Description |
|---|---|
| Anchor ID | HTML `id` on the section wrapper for deep-linking (e.g. `/page#faqs`). |

Additional CSS classes can be added via the WordPress **Advanced** panel at the bottom of the sidebar.

---

## Structured Data

When **Schema Type** is set, a `<script type="application/ld+json">` block is output after the accordion containing either:

- **FAQPage** — a single schema with all questions as `mainEntity` items.
- **Individual Questions** — one `Question` schema per FAQ item.

Answer text is stripped of HTML and truncated to 5,000 characters to comply with Google's guidelines.

---

## Development

### Prerequisites
- Node.js 18+
- npm

### Setup

```bash
cd wp-content/plugins/faq-gutenberg-block
npm install
```

### Commands

| Command | Description |
|---|---|
| `npm run build` | Production build — compiles `src/` into `build/`. |
| `npm run start` | Watch mode for development. |
| `npm run lint:js` | Lint JavaScript source files. |
| `npm run lint:style` | Lint SCSS source files. |

### File structure

```
faq-gutenberg-block/
├── assets/
│   ├── css/
│   │   └── style.css          # Custom overrides (no build step needed)
│   └── js/
│       └── accordion.js       # Vanilla JS accordion (no Bootstrap dependency)
├── build/                     # Compiled assets (committed, do not edit directly)
├── includes/
│   └── render.php             # PHP server-side render callback
├── src/
│   ├── edit.js                # Gutenberg editor component
│   ├── editor.scss            # Editor-only styles
│   ├── index.js               # Block registration
│   └── style.scss             # Frontend + editor shared styles
├── block.json                 # Block metadata and attribute definitions
└── faq-gutenberg-block.php    # Plugin entry point
```

### Customisation

**To override styles without a build step**, add CSS rules to `assets/css/style.css`. These load after the compiled styles so they take precedence. Use the `is-open` class on `.faq-accordion-item` to target open state:

```css
.faq-accordion-item.is-open {
    /* styles for open accordion items */
}
```

**To modify core styles**, edit `src/style.scss` and run `npm run build`.
