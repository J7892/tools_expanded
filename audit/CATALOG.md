# Jellykit Complete Tool & Implementation Catalog

> Audited from `https://jellykit.site/` on 2026-12-01.
> - **Total Public Tool Routes:** 546
> - **Categories:** 12
> - **Unique Underlying Implementations (`impl`):** 160 (386 additional routes are preset/SEO variants sharing one of the 160 implementations; 425 routes explicitly set `impl != id`)

## Table of Contents

1. [Category Overview](#1-category-overview)
2. [All 160 Unique Implementations (Grouped by Primary Category)](#2-all-160-unique-implementations-grouped-by-primary-category)
3. [Complete 546-Tool Catalog by Category](#3-complete-546-tool-catalog-by-category)
   - [Images (86 primary tools)](#category-images)
   - [PDF (61 primary tools)](#category-pdf)
   - [Data (25 primary tools)](#category-data)
   - [Developer (91 primary tools)](#category-developer)
   - [Text (60 primary tools)](#category-text)
   - [Design (33 primary tools)](#category-design)
   - [Files (12 primary tools)](#category-files)
   - [Utilities (78 primary tools)](#category-utilities)
   - [Business (23 primary tools)](#category-business)
   - [Social (17 primary tools)](#category-social)
   - [Security (20 primary tools)](#category-security)
   - [Media (40 primary tools)](#category-media)

## 1. Category Overview

| Category | ID | Primary Tools | Cross-Listed (`alsoIn`) | Total Shown | Unique `impl`s | Description |
|---|---|---:|---:|---:|---:|---|
| **Images** | `images` | 86 | 13 | 99 | 26 | Edit, convert, optimize and transform images locally. |
| **PDF** | `pdf` | 61 | 0 | 61 | 24 | Work with PDFs privately. Merge, split, organize, sign and convert. |
| **Data** | `data` | 25 | 13 | 38 | 6 | Explore, clean, chart and convert CSV and JSON. |
| **Developer** | `developer` | 91 | 43 | 134 | 33 | Formatters, encoders, decoders, generators and references. |
| **Text** | `text` | 60 | 8 | 68 | 13 | Write, clean, count and transform text. |
| **Design** | `design` | 33 | 12 | 45 | 14 | Color, gradients, CSS, SVG and typography. |
| **Files** | `files` | 12 | 5 | 17 | 8 | Inspect, archive, rename, compare and analyze files. |
| **Utilities** | `utilities` | 78 | 12 | 90 | 23 | Unit converters and everyday calculators. |
| **Business** | `business` | 23 | 9 | 32 | 2 | Invoices, receipts, quotes and the numbers behind a business. |
| **Social** | `social` | 17 | 16 | 33 | 3 | Post images, captions, hashtags and character limits for every platform. |
| **Security** | `security` | 20 | 16 | 36 | 8 | Passwords, secrets, metadata removal and redaction. |
| **Media** | `media` | 40 | 1 | 41 | 12 | Inspect and trim audio, extract video frames, make GIFs. |

## 2. All 160 Unique Implementations (Grouped by Primary Category)

When building our own version, **these 160 components are the actual engines** behind all 546 pages.

### Images — 23 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `image-effects` | **Image Effects** | 20 | `image` | No | 21 effects: duotone, halftone, sketch, emboss, edges, posterize and more *(Variants: `grayscale-image`, `sepia-filter`, `invert-image`, `duotone-generator`, `posterize-image` (+14 more))* |
| `image-convert` ★ | **Image Converter** | 11 | `image`, `svg` | Yes | Convert between PNG, JPEG, WebP and AVIF *(Variants: `jpg-to-png`, `png-to-jpg`, `jpg-to-webp`, `png-to-webp`, `webp-to-jpg` (+5 more))* |
| `image-transform` | **Rotate, Flip & Crop (Batch)** | 7 | `image` | Yes | Rotate, flip, crop to a ratio and frame, one image or hundreds *(Variants: `image-flip`, `batch-rotate`, `batch-crop`, `image-border`, `rounded-corners` (+1 more))* |
| `screenshot-studio` ★ | **Screenshot Studio** | 6 | `image` | No | Frame screenshots with backgrounds, shadows and annotations *(Variants: `browser-mockup`, `macos-window-frame`, `windows-window-frame`, `phone-mockup`, `laptop-mockup`)* |
| `image-metadata` ★ | **Image Metadata** | 5 | `image` | Yes | Inspect EXIF, camera, GPS and dimensions *(Variants: `remove-metadata`, `image-dimensions`, `exif-viewer`, `exif-remover`)* |
| `background-remover` | **Remove Solid Background** | 4 | `image` | No | Make plain or white backgrounds transparent, logos, products, signatures *(Variants: `remove-background`, `remove-white-background`, `signature-extractor`, `green-screen-remover`)* |
| `favicon-generator` | **Favicon Generator** | 4 | `image`, `svg` | No | favicon.ico, PNG favicons, Apple touch and PWA icons from a logo or letter *(Variants: `text-favicon`, `image-to-ico`, `app-icon-generator`)* |
| `photo-editor` ★ | **Photo Editor** | 4 | `image` | No | Crop, adjust, filter, annotate and layer photos *(Variants: `image-crop`, `image-rotate`, `image-filters`)* |
| `image-caption` | **Meme Generator** | 3 | `image` | No | Classic top and bottom text on any image *(Variants: `meme-generator`, `add-caption`, `add-text-to-image`)* |
| `image-combine` | **Image Combiner** | 3 | `image` | Yes | Join images side by side or stacked *(Variants: `screenshot-stitch-vertical`, `screenshot-stitch-horizontal`)* |
| `color-extractor` | **Color Extractor** | 2 | `image` | No | Pull the dominant colors out of an image *(Variants: `image-palette`)* |
| `gif-maker` | **GIF Maker** | 2 | `image` | Yes | Animated GIFs from a sequence of images *(Variants: `gif-maker-media`)* |
| `image-compress` ★ | **Image Compressor** | 2 | `image` | No | Make images smaller with a live quality preview *(Variants: `image-optimizer`)* |
| `image-redact` | **Blur & Redact** | 2 | `image` | No | Hide faces, names and numbers before sharing *(Variants: `image-pixelate`)* |
| `contact-sheet` | **Contact Sheet** | 1 | `image` | Yes | Lay out many images in a captioned grid |
| `image-ascii` | **Image to ASCII Art** | 1 | `image` | No | Text art from an image, plain, Unicode blocks or coloured HTML *(Variants: `image-to-ascii`)* |
| `image-compare` | **Image Compare** | 1 | `image` | Yes | Compare two images with a slider or difference view |
| `image-resize` ★ | **Image Resizer** | 1 | `image` | No | Resize by pixels or percentage with aspect lock |
| `image-split` | **Image Splitter** | 1 | `image` | No | Cut an image into a grid of tiles |
| `image-viewer` | **Image Viewer** | 1 | `image` | Yes | Zoom, pan and flip through images with the keyboard |
| `image-watermark` | **Image Watermark** | 1 | `image` | Yes | Stamp text across one or many images |
| `placeholder-image` | **Placeholder Image Generator** | 1 | — | No | Dummy images of any size as PNG, JPG, WebP or SVG |
| `sprite-sheet` | **Sprite Sheet Generator** | 1 | `image` | Yes | Pack icons or frames into one PNG with CSS and JSON *(Variants: `sprite-sheet-generator`)* |

### PDF — 24 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `pdf-studio` | **PDF Studio** | 9 | `pdf` | Yes | Organize, annotate, sign and watermark, all in one workspace *(Variants: `pdf-delete-pages`, `pdf-reorder`, `pdf-rotate`, `pdf-duplicate`, `pdf-reverse` (+3 more))* |
| `pdf-structure` | **PDF Structure Inspector** | 7 | `pdf` | No | Version, pages, fonts, attachments, color spaces and annotations *(Variants: `pdf-page-counter`, `pdf-page-dimensions`, `pdf-version`, `pdf-fonts`, `pdf-attachments` (+1 more))* |
| `pdf-layout` | **N-up PDF (Pages per Sheet)** | 6 | `pdf` | Yes | Put 2, 4, 6, 9 or 16 pages on each sheet to save paper *(Variants: `pdf-n-up`, `pdf-booklet`, `pdf-crop`, `pdf-resize`, `pdf-margins` (+1 more))* |
| `pdf-password` ★ | **Unlock PDF** | 4 | `pdf` | No | Remove a PDF’s password or printing/copying restrictions *(Variants: `pdf-unlock`, `pdf-protect`, `pdf-change-password`, `pdf-restrict`)* |
| `pdf-split` ★ | **Split PDF** | 4 | `pdf` | No | Split by ranges, every page or every N pages *(Variants: `pdf-extract`, `pdf-delete-blank`, `pdf-extract-odd-even`)* |
| `pdf-to-images` ★ | **PDF to Images** | 4 | `pdf` | No | Render pages to PNG or JPEG at any DPI *(Variants: `pdf-to-webp`, `pdf-to-jpg`, `pdf-to-png`)* |
| `pdf-inspector` | **PDF Metadata** | 3 | `pdf` | No | View and edit title, author and document info *(Variants: `pdf-remove-metadata`, `pdf-size-analyzer`)* |
| `pdf-stamp` | **PDF Header & Footer** | 3 | `pdf` | No | Add file name, dates and page numbers to the top and bottom *(Variants: `pdf-header-footer`, `pdf-add-date`, `pdf-bates`)* |
| `text-to-pdf` | **Text to PDF** | 3 | `html`, `markdown`, `text` | No | Turn plain text into a clean, paginated PDF *(Variants: `markdown-to-pdf`, `html-to-pdf`)* |
| `office-to-pdf` | **Word to PDF** | 2 | — | No | Convert Word documents (DOCX) to PDF with selectable text *(Variants: `docx-to-pdf`, `pptx-to-pdf`)* |
| `pdf-text-stats` | **PDF Word Counter** | 2 | `pdf` | No | Words, characters, reading time and per-page counts *(Variants: `pdf-word-counter`, `pdf-to-html`)* |
| `pdf-viewer` | **PDF Viewer** | 2 | `pdf` | No | Fast, private PDF reading with zoom and search *(Variants: `pdf-screenshot`)* |
| `images-to-pdf` ★ | **Images to PDF** | 1 | `image` | Yes | Combine images into a single PDF |
| `pdf-compare` | **Compare PDFs** | 1 | `pdf` | Yes | Side-by-side, overlay, blink and difference views with per-page change scores |
| `pdf-compress` ★ | **Compress PDF** | 1 | `pdf` | No | Reduce PDF file size locally |
| `pdf-editor` ★ | **PDF Editor** | 1 | `pdf` | Yes | Add text, images and signatures, fill forms, organize pages and redact PDFs |
| `pdf-flatten` | **Flatten PDF Form** | 1 | `pdf` | No | Turn filled-in form fields into fixed page content |
| `pdf-images` | **Extract PDF Images** | 1 | `pdf` | No | Save the images embedded inside a PDF |
| `pdf-merge` ★ | **Merge PDF** | 1 | `pdf` | Yes | Combine multiple PDFs in any order |
| `pdf-page-numbers` | **Add Page Numbers** | 1 | `pdf` | No | Number pages with your choice of format and position |
| `pdf-present` | **PDF Presentation Mode** | 1 | `pdf` | No | Full-screen slides with keyboard navigation *(Variants: `pdf-presentation`)* |
| `pdf-redact` ★ | **Redact PDF (secure)** | 1 | `pdf` | No | Black out text so it’s truly removed, search or draw, then flatten |
| `pdf-to-text` | **PDF to Text** | 1 | `pdf` | No | Extract the text layer from every page |
| `pdf-watermark` | **Add Watermark** | 1 | `pdf` | No | Stamp text diagonally across pages |

### Data — 5 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `csv-studio` ★ | **CSV Studio** | 9 | `csv` | No | Explore, profile, clean, chart and export tabular data *(Variants: `csv-analyzer`, `csv-cleaner`, `csv-chart`, `csv-duplicates`, `csv-missing` (+3 more))* |
| `csv-convert` | **TSV to CSV** | 5 | `csv`, `text` | No | Tab-separated to comma-separated, with correct quoting *(Variants: `tsv-to-csv`, `csv-to-tsv`, `csv-delimiter-converter`, `csv-validator`, `csv-formatter`)* |
| `json-studio` ★ | **JSON Studio** | 5 | `json` | No | Format, validate, explore and convert JSON *(Variants: `json-formatter`, `json-validator`, `json-viewer`, `json-schema`)* |
| `statistics-calculator` | **Statistics Calculator** | 3 | `text` | No | Mean, median, mode, standard deviation, percentiles and outliers *(Variants: `standard-deviation`, `percentile-calculator`)* |
| `json-csv` | **CSV to JSON** | 2 | `csv`, `json` | No | Turn CSV rows into a JSON array of objects *(Variants: `csv-to-json`, `json-to-csv`)* |

### Developer — 33 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `encoding-converter` | **Hex Encoder** | 11 | `text` | No | Text to hexadecimal UTF-8 bytes *(Variants: `hex-encoder`, `hex-decoder`, `binary-converter`, `ascii-converter`, `octal-converter` (+6 more))* |
| `json-transform` | **JSON Minifier** | 8 | `json` | No | Remove whitespace and see the size saved *(Variants: `json-minifier`, `json-sort-keys`, `json-flatten`, `json-unflatten`, `json-escape` (+3 more))* |
| `git-tools` | **Gitignore Generator** | 6 | — | No | Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes *(Variants: `gitignore-generator`, `conventional-commit`, `git-branch-name`, `semver-calculator`, `semver-parser` (+1 more))* |
| `http-client` | **HTTP Client** | 6 | — | No | Send GET, POST, PUT, PATCH and DELETE requests from your browser *(Variants: `curl-converter`, `curl-generator`, `fetch-generator`, `axios-generator`, `httpie-generator`)* |
| `url-tools` ★ | **URL Parser** | 6 | `text` | No | Break a URL into protocol, host, path, query and fragment *(Variants: `url-parser`, `url-cleaner`, `utm-cleaner`, `query-string-builder`, `query-string-parser` (+1 more))* |
| `network-tools` | **Subnet / CIDR Calculator** | 5 | — | No | Network, broadcast, host range and mask for any IPv4 CIDR *(Variants: `subnet-calculator`, `cidr-splitter`, `ip-range-to-cidr`, `ipv6-calculator`, `ip-converter`)* |
| `code-format` | **HTML Formatter** | 4 | `html` | No | Beautify HTML with consistent indentation *(Variants: `html-formatter`, `html-minifier`, `css-formatter`, `css-minifier`)* |
| `diff-checker` ★ | **Diff Checker** | 4 | `csv`, `json`, `markdown`, `sql`, `text` | Yes | Compare text, JSON or code side by side *(Variants: `json-diff`, `text-diff`, `markdown-diff`)* |
| `sql-tools` | **CSV to SQL INSERT** | 4 | `csv`, `json` | No | INSERT statements (and CREATE TABLE) from CSV *(Variants: `csv-to-sql`, `json-to-sql`, `sql-insert-generator`, `sql-in-clause`)* |
| `base64` ★ | **Base64 Encoder** | 3 | `any`, `image`, `text` | No | Encode text or files as Base64 and data URLs *(Variants: `image-to-base64`, `base64-decode`)* |
| `code-playground` | **HTML / CSS / JS Playground** | 3 | — | No | Write code and see it run in a locked-down sandbox *(Variants: `html-playground`, `css-playground`, `javascript-playground`)* |
| `mock-data` ★ | **Mock Data Generator** | 3 | — | No | Synthetic users, orders and more, JSON, CSV, SQL or TypeScript *(Variants: `mock-data-generator`, `mock-json`, `mock-csv`)* |
| `reference` | **HTTP Headers Reference** | 3 | — | No | What every common request and response header does *(Variants: `http-headers-reference`, `git-commands`, `ascii-table`)* |
| `regex-tools` | **Regex Escape** | 3 | — | No | Escape special characters so text matches literally *(Variants: `regex-escape`, `regex-splitter`, `regex-match-extractor`)* |
| `hash-generator` ★ | **Hash Generator** | 2 | `any` | No | SHA-1, SHA-256, SHA-384, SHA-512 and HMAC *(Variants: `file-hash`)* |
| `html-entities` | **HTML Encoder** | 2 | `html`, `text` | No | Escape text as HTML entities *(Variants: `html-decode`)* |
| `jwt-decoder` ★ | **JWT Decoder** | 2 | — | No | Decode header and claims, verify HMAC signatures *(Variants: `jwt-inspect`)* |
| `regex-tester` ★ | **Regex Tester** | 2 | `text` | No | Live matching, capture groups and replace *(Variants: `regex-library`)* |
| `sql-formatter` | **SQL Formatter** | 2 | `sql` | No | Format and highlight SQL for many dialects *(Variants: `sql-minifier`)* |
| `timestamp-converter` ★ | **Timestamp Converter** | 2 | — | No | Unix time, ISO 8601 and time zones *(Variants: `unix-timestamp`)* |
| `url-encoder` | **URL Encoder** | 2 | `text` | No | Percent-encode text and parse query strings *(Variants: `url-decoder`)* |
| `uuid-generator` ★ | **UUID Generator** | 2 | — | No | Generate UUID v4 and time-ordered v7 IDs *(Variants: `nanoid-generator`)* |
| `xml-formatter` | **XML Formatter** | 2 | `xml` | No | Pretty-print, minify and validate XML *(Variants: `xml-validator`)* |
| `yaml-formatter` | **YAML Formatter** | 2 | `json`, `yaml` | No | Validate and format YAML, convert to JSON *(Variants: `yaml-json`)* |
| `browser-info` | **Browser Info** | 1 | — | No | Screen, features and capabilities of this browser |
| `chmod-calculator` | **chmod Calculator** | 1 | — | No | Unix permissions: checkboxes, octal, symbolic and umask |
| `code-to-image` | **Code to Image** | 1 | `text` | No | Beautiful highlighted code screenshots for slides and posts |
| `cron-helper` | **Cron Expression Helper** | 1 | — | No | Explain cron schedules and preview next runs |
| `http-status` | **HTTP Status Codes** | 1 | — | No | Every status code with meaning and usage |
| `jwt-generator` | **JWT Generator / Signer** | 1 | — | No | Sign JWTs with HS256, RS256, PS256, ES256 or EdDSA |
| `keyboard-tester` | **Keyboard Inspector** | 1 | — | No | See key, code and modifiers for any keypress, plus app shortcuts |
| `mime-lookup` | **MIME Type Lookup** | 1 | — | No | Find the MIME type for an extension, or the reverse |
| `user-agent` | **User-Agent Inspector** | 1 | — | No | Parse browser, engine, OS and device from a UA string |

### Text — 12 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `text-cleaner` ★ | **Text Cleaner** | 16 | `csv`, `markdown`, `text` | No | Trim, dedupe, sort and clean up messy text *(Variants: `remove-duplicate-lines`, `sort-lines`, `reverse-lines`, `remove-empty-lines`, `extract-urls` (+10 more))* |
| `case-converter` ★ | **Case Converter** | 12 | `text` | No | UPPER, lower, Title, Sentence and code cases *(Variants: `camel-case`, `pascal-case`, `snake-case`, `kebab-case`, `constant-case` (+6 more))* |
| `fancy-text` | **Fancy Text Generator** | 9 | `text` | No | 30 Unicode styles: bold, script, bubbles, upside-down, that paste anywhere *(Variants: `fancy-text-generator`, `bold-text-generator`, `italic-text-generator`, `cursive-text-generator`, `strikethrough-text` (+4 more))* |
| `text-analyzer` ★ | **Text Analyzer** | 7 | `markdown`, `text` | No | Words, sentences, paragraphs, reading time *(Variants: `word-counter`, `character-counter`, `reading-time`, `sentence-counter`, `paragraph-counter` (+1 more))* |
| `markdown-tools` | **Markdown to HTML** | 5 | `html`, `markdown` | No | Convert Markdown to clean, sanitized HTML *(Variants: `markdown-to-html`, `html-to-markdown`, `markdown-toc`, `markdown-link-extractor`, `markdown-formatter`)* |
| `markdown-editor` ★ | **Markdown Editor** | 2 | `markdown`, `text` | No | Write Markdown with a live, sanitized preview *(Variants: `markdown-preview`)* |
| `text-repeats` | **Duplicate Word Finder** | 2 | `text` | No | Overused words and accidental doubles like “the the” *(Variants: `duplicate-word-finder`, `repeated-phrase-finder`)* |
| `find-replace` | **Find & Replace** | 1 | `text` | No | Replace text with plain or regex search |
| `line-numbers` | **Line Numbers** | 1 | `text` | No | Add or remove line numbers |
| `lorem-ipsum` | **Lorem Ipsum** | 1 | — | No | Placeholder paragraphs, sentences or words |
| `slug-generator` | **Slug Generator** | 1 | `text` | No | Turn titles into clean URL slugs |
| `whitespace-visualizer` | **Whitespace Visualizer** | 1 | `text` | No | Reveal tabs, NBSPs and invisible characters |

### Design — 13 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `css-generator` | **Text Shadow Generator** | 7 | — | No | Layered, 3D and neo-brutal text shadows *(Variants: `text-shadow-generator`, `glassmorphism-generator`, `neumorphism-generator`, `neo-brutalism-generator`, `css-button-generator` (+2 more))* |
| `pattern-generator` | **Pattern Generator** | 5 | — | No | Dots, grids, stripes, waves, checks and geometric patterns *(Variants: `background-generator`, `mesh-gradient-generator`, `noise-texture-generator`, `css-pattern-generator`)* |
| `svg-tools` | **SVG Viewer** | 4 | `svg` | No | Preview and inspect SVG safely *(Variants: `svg-optimizer`, `svg-to-png`, `svg-inspector`)* |
| `clamp-generator` | **CSS clamp() Generator** | 2 | — | No | Fluid font sizes and spacing between two viewport widths *(Variants: `responsive-font-calculator`)* |
| `color-blindness-simulator` | **Color Blindness Simulator** | 2 | `image` | No | See images and palettes as people with color vision deficiencies do *(Variants: `image-color-blindness`)* |
| `color-tools` ★ | **Color Picker** | 2 | — | No | Pick and convert HEX, RGB, HSL, HSV and OKLCH *(Variants: `palette-generator`)* |
| `css-shadow` | **Shadow Generator** | 2 | — | No | Layered CSS box-shadows with live preview *(Variants: `border-radius`)* |
| `contrast-checker` ★ | **Contrast Checker** | 1 | — | No | WCAG 2 contrast ratio for text and UI |
| `font-inspector` | **Font Preview** | 1 | `font` | No | Preview local font files and type specimens |
| `font-pairing` | **Font Pairing** | 1 | — | No | Try heading and body font combinations |
| `gradient-generator` ★ | **Gradient Generator** | 1 | — | No | Linear, radial and conic CSS gradients |
| `spacing-calculator` | **Spacing Calculator** | 1 | — | No | px ⇄ rem and spacing scales as CSS tokens |
| `type-scale` | **Type Scale** | 1 | — | No | Modular typographic scale as CSS |

### Files — 8 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `batch-images` | **Batch Image Processor** | 4 | `image` | Yes | Resize, convert and compress many images to a ZIP *(Variants: `batch-resize`, `batch-convert`, `batch-compress`)* |
| `zip-tool` ★ | **ZIP Extractor** | 3 | `any`, `zip` | Yes | Browse a ZIP and extract selected files *(Variants: `zip-create`, `zip-browser`)* |
| `file-inspector` ★ | **File Inspector** | 2 | `any` | No | Type, signature, metadata and hex for any file *(Variants: `file-type-detector`)* |
| `file-size-analyzer` | **File Size Analyzer** | 2 | `any` | Yes | See what takes up space in a folder *(Variants: `folder-inspector`)* |
| `batch-rename` | **Batch Rename** | 1 | `any` | Yes | Rename many files with patterns, then download as ZIP |
| `duplicate-files` | **Duplicate File Finder** | 1 | `any` | Yes | Find identical files by content hash |
| `file-compare` | **File Compare** | 1 | `any` | Yes | Check whether two files are byte-for-byte identical |
| `hex-viewer` | **Hex Viewer** | 1 | `any` | No | Raw bytes of any file in hex and ASCII, with search and an inspector |

### Utilities — 22 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `formula-calculator` | **Simple Interest** | 40 | — | No | Interest on a principal without compounding *(Variants: `simple-interest`, `sip-calculator`, `inflation-calculator`, `savings-goal`, `rule-of-72` (+35 more))* |
| `unit-converter` ★ | **Unit Converter** | 8 | — | No | Length, mass, temperature, data, speed and more *(Variants: `length-converter`, `weight-converter`, `temperature-converter`, `speed-converter`, `area-converter` (+2 more))* |
| `date-tools` | **Week Number** | 6 | — | No | ISO week number, day of year and week date ranges *(Variants: `week-number`, `iso-8601-formatter`, `relative-time`, `countdown-timer`, `duration-calculator` (+1 more))* |
| `random-generator` | **Random Number Generator** | 5 | — | No | Secure random numbers in any range, unique or sorted *(Variants: `random-number`, `random-color`, `random-name`, `random-picker`, `dice-roller`)* |
| `number-tools` | **Number Base Converter** | 4 | — | No | Binary, octal, decimal, hex and any base 2–36, any size *(Variants: `number-base-converter`, `roman-numerals`, `number-to-words`, `amount-in-words`)* |
| `barcode-generator` | **Barcode Generator** | 3 | — | No | Code 128, EAN-13, UPC-A, EAN-8 and Code 39 *(Variants: `ean-barcode`, `upc-barcode`)* |
| `loan-calculator` | **Loan Calculator** | 3 | — | No | Monthly payment, total interest and amortization *(Variants: `emi-calculator`, `mortgage-calculator`)* |
| `qr-generator` ★ | **QR Code Generator** | 3 | — | No | Links, text, Wi-Fi, contacts and more, PNG or SVG *(Variants: `wifi-qr`, `vcard-qr`)* |
| `timer` | **Countdown Timer** | 3 | — | No | Minutes-and-seconds timer with an alarm *(Variants: `stopwatch`, `pomodoro-timer`)* |
| `date-difference` | **Date Difference** | 2 | — | No | Days, weeks and business days between dates *(Variants: `add-days`)* |
| `dpi-calculator` | **DPI & Print Size** | 2 | — | No | Pixels, inches and DPI for printing *(Variants: `resolution-calculator`)* |
| `percentage-calculator` | **Percentage Calculator** | 2 | — | No | Percent of, what percent, change and difference *(Variants: `percentage-change`)* |
| `ratio-calculator` | **Ratio Calculator** | 2 | — | No | Simplify ratios and solve a : b = c : x *(Variants: `proportion-calculator`)* |
| `timezone-converter` | **Time Zone Converter** | 2 | — | No | Compare a moment across time zones *(Variants: `world-clock`)* |
| `tip-calculator` | **Tip Calculator** | 2 | — | No | Tip and split the bill *(Variants: `split-bill`)* |
| `aspect-ratio` | **Aspect Ratio Calculator** | 1 | — | No | Calculate and scale dimensions by ratio |
| `cagr-calculator` | **CAGR Calculator** | 1 | — | No | Compound annual growth rate between two values |
| `compound-interest` ★ | **Compound Interest** | 1 | — | No | Growth with contributions, year by year |
| `discount-calculator` | **Discount Calculator** | 1 | — | No | Sale price, savings and stacked discounts |
| `qr-scanner` | **QR Code Scanner** | 1 | `image` | No | Read QR codes from images, screenshots or your camera |
| `scientific-calculator` | **Scientific Calculator** | 1 | — | No | Trigonometry, logs, powers, factorials and history |
| `time-calculator` | **Time Calculator** | 1 | — | No | Add and subtract hours, minutes and seconds |

### Business — 1 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `document-generator` ★ | **Invoice Generator** | 10 | — | No | Professional invoices with line items, tax and discounts, saved as PDF *(Variants: `invoice-generator`, `receipt-generator`, `quote-generator`, `bill-generator`, `expense-report` (+5 more))* |

### Social — 3 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `social-image` ★ | **Social Image Maker** | 12 | `image` | No | Post images for every platform, photo, background, headline *(Variants: `social-image-maker`, `social-image-resizer`, `instagram-post-image`, `instagram-story-image`, `x-post-image` (+7 more))* |
| `social-text` | **Social Character Counter** | 4 | `text` | No | Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS *(Variants: `social-character-counter`, `caption-formatter`, `line-break-formatter`, `hashtag-formatter`)* |
| `thread-splitter` | **Thread Splitter** | 1 | `text` | No | Split long text into numbered posts for X, Threads, Bluesky or Mastodon |

### Security — 5 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `password-generator` ★ | **Password Generator** | 7 | — | No | Strong random passwords with entropy estimate *(Variants: `passphrase-generator`, `random-string`, `secret-generator`, `random-hex`, `random-base64` (+1 more))* |
| `encryptor` | **Encrypt File** | 4 | `any`, `text` | No | Lock any file with a password (AES-256-GCM) *(Variants: `encrypt-file`, `decrypt-file`, `encrypt-text`, `decrypt-text`)* |
| `key-generator` | **Key Pair Generator** | 3 | — | No | Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK *(Variants: `key-pair-generator`, `ssh-key-generator`, `rsa-key-generator`)* |
| `text-redactor` | **Text Redactor** | 1 | `text` | No | Black out emails, phone numbers, cards and names |
| `totp-generator` | **2FA Code Generator (TOTP)** | 1 | — | No | Live authenticator codes from a secret or otpauth:// link, plus setup QR codes |

### Media — 11 Unique Implementations

| `impl` ID | Representative Tool | Routes Powered | File Inputs (`accepts`) | Multi-File | Description / Variants |
|---|---|---:|---|---|---|
| `audio-tools` | **Change Audio Speed** | 8 | `audio`, `video` | No | Speed up or slow down audio (pitch follows, like a tape) *(Variants: `audio-speed`, `audio-tempo`, `audio-pitch`, `reverse-audio`, `normalize-audio` (+3 more))* |
| `video-editor` ★ | **Trim Video** | 8 | `video` | No | Cut a clip out of a video and save it (re-encoded in real time) *(Variants: `video-trim`, `video-crop`, `video-compress`, `video-resize`, `mute-video` (+3 more))* |
| `tone-generator` | **Tone Generator** | 6 | — | No | Sine, square, saw and triangle tones at any frequency *(Variants: `noise-generator`, `frequency-sweep`, `binaural-beats`, `dtmf-generator`, `metronome`)* |
| `audio-trimmer` ★ | **Audio Trimmer** | 4 | `audio`, `video` | No | Cut a section of audio and save it as WAV *(Variants: `extract-audio`, `audio-volume`, `audio-fade`)* |
| `recorder` | **Screen Recorder** | 4 | — | No | Record your screen, a window or a tab, with mic and system audio *(Variants: `screen-recorder`, `webcam-recorder`, `voice-recorder`, `webcam-photo`)* |
| `video-frames` | **Video Frame Extractor** | 3 | `video` | No | Save frames at any time or interval as images *(Variants: `video-inspector`, `video-thumbnails`)* |
| `audio-inspector` | **Audio Inspector** | 2 | `audio` | No | Format, duration, sample rate, tags and waveform *(Variants: `audio-waveform`)* |
| `audio-joiner` | **Audio Joiner** | 1 | `audio` | Yes | Merge several audio files into one, with gaps or crossfades |
| `audio-spectrogram` | **Audio Spectrogram** | 1 | `audio` | No | See frequencies over time; find the dominant pitch |
| `gif-frames` | **GIF Frame Extractor** | 1 | `image` | No | Split an animated GIF into individual frames |
| `video-to-gif` | **Video to GIF** | 1 | `video` | No | Turn a short clip into an animated GIF |

## 3. Complete 546-Tool Catalog by Category

Every tool route (`/tools/<id>/`) listed under its primary category, including its underlying `impl` and any `preset` configuration.

<a id="category-images"></a>
### Images (86 Primary Tools, 13 Cross-Listed)

*Edit, convert, optimize and transform images locally.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `photo-editor` ★ | Photo Editor | **self** | — | `image` | Crop, adjust, filter, annotate and layer photos |
| 2 | `screenshot-studio` ★ | Screenshot Studio | **self** | — | `image` | Frame screenshots with backgrounds, shadows and annotations |
| 3 | `image-compress` ★ | Image Compressor | **self** | — | `image` | Make images smaller with a live quality preview |
| 4 | `image-convert` ★ | Image Converter | **self** | — | `image`, `svg` *(multi)* | Convert between PNG, JPEG, WebP and AVIF |
| 5 | `image-resize` ★ | Image Resizer | **self** | — | `image` | Resize by pixels or percentage with aspect lock |
| 6 | `image-crop` | Image Cropper | `photo-editor` | `{"mode":"crop"}` | `image` | Crop to any aspect ratio, then export |
| 7 | `image-rotate` | Image Rotator | `photo-editor` | `{"mode":"crop"}` | `image` | Rotate, flip and straighten images |
| 8 | `image-metadata` | Image Metadata | **self** | — | `image` | Inspect EXIF, camera, GPS and dimensions |
| 9 | `remove-metadata` ★ | Remove Metadata | `image-metadata` | `{"strip":true}` | `image` *(multi)* | Strip EXIF and GPS data without re-encoding |
| 10 | `image-optimizer` | Image Optimizer | `image-compress` | `{"format":"image/webp","quality":80,"maxSide":2560}` | `image` | One-click WebP optimization for the web |
| 11 | `batch-resize` | Batch Resize | `batch-images` | `{"op":"resize"}` | `image` *(multi)* | Resize dozens of images at once |
| 12 | `batch-convert` | Batch Converter | `batch-images` | `{"op":"convert"}` | `image` *(multi)* | Convert many images to one format |
| 13 | `batch-compress` | Batch Compressor | `batch-images` | `{"op":"compress"}` | `image` *(multi)* | Compress a whole folder of images |
| 14 | `image-redact` | Blur & Redact | **self** | — | `image` | Hide faces, names and numbers before sharing |
| 15 | `image-pixelate` | Pixelate | `image-redact` | `{"tool":"pixelate"}` | `image` | Pixelate selected areas of an image |
| 16 | `image-split` | Image Splitter | **self** | — | `image` | Cut an image into a grid of tiles |
| 17 | `image-combine` | Image Combiner | **self** | — | `image` *(multi)* | Join images side by side or stacked |
| 18 | `contact-sheet` | Contact Sheet | **self** | — | `image` *(multi)* | Lay out many images in a captioned grid |
| 19 | `color-extractor` | Color Extractor | **self** | — | `image` | Pull the dominant colors out of an image |
| 20 | `image-palette` | Palette from Image | `color-extractor` | `{"count":6}` | `image` | Turn a photo into a CSS-ready palette |
| 21 | `image-dimensions` | Image Dimensions | `image-metadata` | `{"focus":"dimensions"}` | `image` | Width, height, aspect ratio and megapixels |
| 22 | `image-compare` | Image Compare | **self** | — | `image` *(multi)* | Compare two images with a slider or difference view |
| 23 | `image-watermark` | Image Watermark | **self** | — | `image` *(multi)* | Stamp text across one or many images |
| 24 | `image-filters` | Image Filters | `photo-editor` | `{"mode":"filters"}` | `image` | Apply film looks like Noir, Warm and Matte |
| 25 | `image-effects` | Image Effects | **self** | — | `image` | 21 effects: duotone, halftone, sketch, emboss, edges, posterize and more |
| 26 | `grayscale-image` | Grayscale Image | `image-effects` | `{"effect":"grayscale"}` | `image` | Convert a photo to black and white |
| 27 | `sepia-filter` | Sepia Filter | `image-effects` | `{"effect":"sepia"}` | `image` | Warm vintage brown tones |
| 28 | `invert-image` | Invert Colors | `image-effects` | `{"effect":"invert"}` | `image` | Negative of an image |
| 29 | `duotone-generator` | Duotone Effect | `image-effects` | `{"effect":"duotone"}` | `image` | Map shadows and highlights to two colors |
| 30 | `posterize-image` | Posterize Image | `image-effects` | `{"effect":"posterize"}` | `image` | Reduce to a few color levels |
| 31 | `threshold-image` | Black & White Threshold | `image-effects` | `{"effect":"threshold"}` | `image` | Pure black and white, adjustable cutoff |
| 32 | `emboss-image` | Emboss Effect | `image-effects` | `{"effect":"emboss"}` | `image` | Raised relief look |
| 33 | `edge-detection` | Edge Detection | `image-effects` | `{"effect":"edges"}` | `image` | Sobel edges: outlines of an image |
| 34 | `photo-to-sketch` | Photo to Pencil Sketch | `image-effects` | `{"effect":"sketch"}` | `image` | Turn a photo into a pencil drawing |
| 35 | `halftone-generator` | Halftone Generator | `image-effects` | `{"effect":"halftone"}` | `image` | Comic-style dot screens |
| 36 | `pixel-art-maker` | Pixelate Image | `image-effects` | `{"effect":"pixelate"}` | `image` | Blocky pixel-art look for the whole image |
| 37 | `colorize-image` | Colorize Image | `image-effects` | `{"effect":"colorize"}` | `image` | Tint a whole image with one color |
| 38 | `vignette-effect` | Vignette | `image-effects` | `{"effect":"vignette"}` | `image` | Darken the edges to focus attention |
| 39 | `film-grain` | Film Grain | `image-effects` | `{"effect":"grain"}` | `image` | Add analog grain and noise |
| 40 | `blur-image` | Blur Image | `image-effects` | `{"effect":"blur"}` | `image` | Blur a whole image (for backgrounds) |
| 41 | `sharpen-image` | Sharpen Image | `image-effects` | `{"effect":"sharpen"}` | `image` | Crisper detail |
| 42 | `gamma-correction` | Gamma Correction | `image-effects` | `{"effect":"gamma"}` | `image` | Brighten or darken midtones |
| 43 | `hue-shift` | Hue Shift | `image-effects` | `{"effect":"hue-saturation"}` | `image` | Rotate every color around the color wheel |
| 44 | `solarize-image` | Solarize | `image-effects` | `{"effect":"solarize"}` | `image` | Partially inverted, surreal tones |
| 45 | `image-color-blindness` | Color Blindness Check (Image) | `color-blindness-simulator` | — | `image` | Preview a screenshot or chart under four types of color blindness |
| 46 | `image-viewer` | Image Viewer | **self** | — | `image` *(multi)* | Zoom, pan and flip through images with the keyboard |
| 47 | `image-transform` | Rotate, Flip & Crop (Batch) | **self** | `{"focus":"rotate"}` | `image` *(multi)* | Rotate, flip, crop to a ratio and frame, one image or hundreds |
| 48 | `image-flip` | Image Flipper | `image-transform` | `{"focus":"rotate","flip":"h"}` | `image` | Mirror an image horizontally or vertically |
| 49 | `batch-rotate` | Batch Rotate | `image-transform` | `{"focus":"rotate"}` | `image` *(multi)* | Rotate or flip many images at once |
| 50 | `batch-crop` | Batch Crop to Ratio | `image-transform` | `{"focus":"crop"}` | `image` *(multi)* | Crop many images to 1:1, 4:5, 16:9 and more |
| 51 | `image-border` | Add Border & Frame | `image-transform` | `{"focus":"frame"}` | `image` *(multi)* | Borders, padding, shadows and a background around photos |
| 52 | `rounded-corners` | Rounded Corners | `image-transform` | `{"focus":"round"}` | `image` *(multi)* | Round the corners of any image (transparent PNG) |
| 53 | `circle-crop` | Circle Crop | `image-transform` | `{"focus":"crop","shape":"circle"}` | `image` | Crop to a circle, for avatars and profile photos |
| 54 | `screenshot-stitch-vertical` | Stitch Screenshots (Vertical) | `image-combine` | `{"direction":"vertical"}` | `image` *(multi)* | Combine screenshots into one long image |
| 55 | `screenshot-stitch-horizontal` | Stitch Images (Side by Side) | `image-combine` | `{"direction":"horizontal"}` | `image` *(multi)* | Join images left to right |
| 56 | `browser-mockup` | Browser Mockup | `screenshot-studio` | `{"frame":"browser"}` | `image` | Put a screenshot in a browser window |
| 57 | `macos-window-frame` | macOS Window Frame | `screenshot-studio` | `{"frame":"macos"}` | `image` | Screenshot in a macOS window with traffic lights |
| 58 | `windows-window-frame` | Windows Window Frame | `screenshot-studio` | `{"frame":"windows"}` | `image` | Screenshot in a Windows-style title bar |
| 59 | `phone-mockup` | Phone Mockup | `screenshot-studio` | `{"frame":"phone"}` | `image` | Screenshot inside a modern phone frame |
| 60 | `laptop-mockup` | Laptop Mockup | `screenshot-studio` | `{"frame":"laptop"}` | `image` | Screenshot on a laptop screen |
| 61 | `jpg-to-png` | JPG to PNG | `image-convert` | `{"format":"image/png"}` | `image` *(multi)* | Convert JPG images to PNG, one or many |
| 62 | `png-to-jpg` | PNG to JPG | `image-convert` | `{"format":"image/jpeg"}` | `image` *(multi)* | Convert PNG images to JPG, one or many |
| 63 | `jpg-to-webp` | JPG to WebP | `image-convert` | `{"format":"image/webp"}` | `image` *(multi)* | Convert JPG images to WebP, one or many |
| 64 | `png-to-webp` | PNG to WebP | `image-convert` | `{"format":"image/webp"}` | `image` *(multi)* | Convert PNG images to WebP, one or many |
| 65 | `webp-to-jpg` | WebP to JPG | `image-convert` | `{"format":"image/jpeg"}` | `image` *(multi)* | Convert WebP images to JPG, one or many |
| 66 | `webp-to-png` | WebP to PNG | `image-convert` | `{"format":"image/png"}` | `image` *(multi)* | Convert WebP images to PNG, one or many |
| 67 | `avif-to-jpg` | AVIF to JPG | `image-convert` | `{"format":"image/jpeg"}` | `image` *(multi)* | Convert AVIF images to JPG, one or many |
| 68 | `avif-to-png` | AVIF to PNG | `image-convert` | `{"format":"image/png"}` | `image` *(multi)* | Convert AVIF images to PNG, one or many |
| 69 | `bmp-to-png` | BMP to PNG | `image-convert` | `{"format":"image/png"}` | `image` *(multi)* | Convert BMP images to PNG, one or many |
| 70 | `gif-to-png` | GIF to PNG | `image-convert` | `{"format":"image/png"}` | `image` *(multi)* | Convert GIF images to PNG, one or many |
| 71 | `gif-maker` | GIF Maker | **self** | — | `image` *(multi)* | Animated GIFs from a sequence of images |
| 72 | `favicon-generator` | Favicon Generator | **self** | — | `image`, `svg` | favicon.ico, PNG favicons, Apple touch and PWA icons from a logo or letter |
| 73 | `text-favicon` | Letter / Emoji Favicon | `favicon-generator` | `{"source":"text"}` | — | A favicon from a letter, initials or an emoji |
| 74 | `image-to-ico` | Image to ICO | `favicon-generator` | `{"mode":"ico"}` | `image`, `svg` | Convert PNG, JPG or SVG to a multi-size .ico file |
| 75 | `app-icon-generator` | App Icon Generator | `favicon-generator` | `{"mode":"app"}` | `image`, `svg` | Every iOS and Android launcher icon size from one image |
| 76 | `remove-background` | Remove Solid Background | `background-remover` | `{"mode":"flood"}` | `image` | Make plain or white backgrounds transparent, logos, products, signatures |
| 77 | `remove-white-background` | Remove White Background | `background-remover` | `{"mode":"global","color":"#ffffff"}` | `image` | Turn white pixels transparent, including inside letters |
| 78 | `signature-extractor` | Signature Extractor | `background-remover` | `{"mode":"global"}` | `image` | Lift a handwritten signature off paper as a transparent PNG |
| 79 | `green-screen-remover` | Green Screen Remover | `background-remover` | `{"mode":"chroma"}` | `image` | Chroma-key green or blue backgrounds with spill suppression |
| 80 | `meme-generator` | Meme Generator | `image-caption` | `{"mode":"meme"}` | `image` | Classic top and bottom text on any image |
| 81 | `add-caption` | Add Caption to Image | `image-caption` | `{"mode":"caption"}` | `image` | A clean caption bar above or below an image |
| 82 | `add-text-to-image` | Add Text to Image | `image-caption` | `{"mode":"text"}` | `image` | Place text with outline, font and position on a photo |
| 83 | `image-to-ascii` | Image to ASCII Art | `image-ascii` | — | `image` | Text art from an image, plain, Unicode blocks or coloured HTML |
| 84 | `sprite-sheet-generator` | Sprite Sheet Generator | `sprite-sheet` | — | `image` *(multi)* | Pack icons or frames into one PNG with CSS and JSON |
| 85 | `placeholder-image` | Placeholder Image Generator | **self** | — | — | Dummy images of any size as PNG, JPG, WebP or SVG |
| 86 | `image-to-base64` | Image to Base64 | `base64` | `{"tab":"file"}` | `image` | Encode an image as a Base64 data URI for HTML or CSS |

**Also cross-listed in Images:** `batch-images` *(from files)*, `images-to-pdf` *(from pdf)*, `pdf-to-images` *(from pdf)*, `pdf-images` *(from pdf)*, `svg-to-png` *(from design)*, `color-blindness-simulator` *(from design)*, `background-generator` *(from design)*, `mesh-gradient-generator` *(from design)*, `pattern-generator` *(from design)*, `noise-texture-generator` *(from design)*, `css-pattern-generator` *(from design)*, `gif-frames` *(from media)*, `webcam-photo` *(from media)*

<a id="category-pdf"></a>
### PDF (61 Primary Tools, 0 Cross-Listed)

*Work with PDFs privately. Merge, split, organize, sign and convert.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `images-to-pdf` ★ | Images to PDF | **self** | — | `image` *(multi)* | Combine images into a single PDF |
| 2 | `pdf-studio` | PDF Studio | **self** | — | `pdf` *(multi)* | Organize, annotate, sign and watermark, all in one workspace |
| 3 | `pdf-editor` ★ | PDF Editor | **self** | — | `pdf` *(multi)* | Add text, images and signatures, fill forms, organize pages and redact PDFs |
| 4 | `pdf-viewer` | PDF Viewer | **self** | — | `pdf` | Fast, private PDF reading with zoom and search |
| 5 | `pdf-compress` ★ | Compress PDF | **self** | — | `pdf` | Reduce PDF file size locally |
| 6 | `pdf-merge` ★ | Merge PDF | **self** | — | `pdf` *(multi)* | Combine multiple PDFs in any order |
| 7 | `pdf-split` ★ | Split PDF | **self** | — | `pdf` | Split by ranges, every page or every N pages |
| 8 | `pdf-extract` | Extract Pages | `pdf-split` | `{"mode":"extract"}` | `pdf` | Pick pages and save them as a new PDF |
| 9 | `pdf-delete-pages` | Delete Pages | `pdf-studio` | `{"focus":"delete"}` | `pdf` *(multi)* | Remove unwanted pages |
| 10 | `pdf-reorder` | Reorder Pages | `pdf-studio` | `{"focus":"reorder"}` | `pdf` *(multi)* | Drag pages into a new order |
| 11 | `pdf-rotate` | Rotate Pages | `pdf-studio` | `{"focus":"rotate"}` | `pdf` *(multi)* | Turn individual pages or all of them |
| 12 | `pdf-duplicate` | Duplicate Pages | `pdf-studio` | `{"focus":"duplicate"}` | `pdf` *(multi)* | Copy pages within a document |
| 13 | `pdf-reverse` | Reverse Pages | `pdf-studio` | `{"focus":"reverse"}` | `pdf` *(multi)* | Flip the page order |
| 14 | `pdf-organizer` | Page Organizer | `pdf-studio` | `{"focus":"organize"}` | `pdf` *(multi)* | Visual page grid for any document |
| 15 | `pdf-annotate` | PDF Annotator | `pdf-studio` | `{"focus":"annotate"}` | `pdf` *(multi)* | Highlight, underline, draw and comment |
| 16 | `pdf-sign` | Sign PDF | `pdf-studio` | `{"focus":"sign"}` | `pdf` *(multi)* | Draw or type a signature and place it |
| 17 | `pdf-to-images` ★ | PDF to Images | **self** | — | `pdf` | Render pages to PNG or JPEG at any DPI |
| 18 | `pdf-to-text` | PDF to Text | **self** | — | `pdf` | Extract the text layer from every page |
| 19 | `pdf-inspector` | PDF Metadata | **self** | — | `pdf` | View and edit title, author and document info |
| 20 | `pdf-remove-metadata` | Remove PDF Metadata | `pdf-inspector` | `{"view":"strip"}` | `pdf` | Strip author, software and XMP metadata |
| 21 | `pdf-size-analyzer` | PDF Size Analyzer | `pdf-inspector` | `{"view":"size"}` | `pdf` | See what makes a PDF large: images, fonts, pages |
| 22 | `pdf-watermark` | Add Watermark | **self** | — | `pdf` | Stamp text diagonally across pages |
| 23 | `pdf-page-numbers` | Add Page Numbers | **self** | — | `pdf` | Number pages with your choice of format and position |
| 24 | `pdf-images` | Extract PDF Images | **self** | — | `pdf` | Save the images embedded inside a PDF |
| 25 | `pdf-screenshot` | PDF Screenshot | `pdf-viewer` | `{"capture":true}` | `pdf` | Capture a region of a page as a crisp PNG |
| 26 | `pdf-delete-blank` | Remove Pages by Range | `pdf-split` | `{"mode":"remove"}` | `pdf` | Drop page ranges like 2-4, 9 |
| 27 | `pdf-compare` | Compare PDFs | **self** | — | `pdf` *(multi)* | Side-by-side, overlay, blink and difference views with per-page change scores |
| 28 | `pdf-redact` ★ | Redact PDF (secure) | **self** | — | `pdf` | Black out text so it’s truly removed, search or draw, then flatten |
| 29 | `pdf-header-footer` | PDF Header & Footer | `pdf-stamp` | `{"mode":"header-footer"}` | `pdf` | Add file name, dates and page numbers to the top and bottom |
| 30 | `pdf-add-date` | Add Date to PDF | `pdf-stamp` | `{"mode":"date"}` | `pdf` | Stamp today’s (or any) date on every page |
| 31 | `pdf-bates` | Bates Numbering | `pdf-stamp` | `{"mode":"bates"}` | `pdf` | Sequential legal numbering like ACME-000001 |
| 32 | `pdf-flatten` | Flatten PDF Form | **self** | — | `pdf` | Turn filled-in form fields into fixed page content |
| 33 | `pdf-structure` | PDF Structure Inspector | **self** | — | `pdf` | Version, pages, fonts, attachments, color spaces and annotations |
| 34 | `pdf-page-counter` | PDF Page Counter | `pdf-structure` | `{"tab":"overview"}` | `pdf` | How many pages: plus paper sizes and orientation |
| 35 | `pdf-page-dimensions` | PDF Page Size & Orientation | `pdf-structure` | `{"tab":"pages"}` | `pdf` | Exact size, paper name, rotation and boxes for every page |
| 36 | `pdf-version` | PDF Version Checker | `pdf-structure` | `{"tab":"overview"}` | `pdf` | PDF version, encryption, tagging and fast web view |
| 37 | `pdf-fonts` | PDF Font Inspector | `pdf-structure` | `{"tab":"fonts"}` | `pdf` | Which fonts are used, embedded or substituted |
| 38 | `pdf-attachments` | PDF Attachment Extractor | `pdf-structure` | `{"tab":"attachments"}` | `pdf` | List and save files embedded inside a PDF |
| 39 | `pdf-color-space` | PDF Color Space Inspector | `pdf-structure` | `{"tab":"images"}` | `pdf` | Image color spaces (RGB, CMYK, gray) and annotation types |
| 40 | `text-to-pdf` | Text to PDF | **self** | `{"source":"text"}` | `text` | Turn plain text into a clean, paginated PDF |
| 41 | `markdown-to-pdf` | Markdown to PDF | `text-to-pdf` | `{"source":"markdown"}` | `markdown` | Print Markdown as a styled PDF (any language) |
| 42 | `docx-to-pdf` | Word to PDF | `office-to-pdf` | `{"kind":"docx"}` | — | Convert Word documents (DOCX) to PDF with selectable text |
| 43 | `pptx-to-pdf` | PowerPoint to PDF | `office-to-pdf` | `{"kind":"pptx"}` | — | Convert PowerPoint slides (PPTX) to a PDF, one slide per page |
| 44 | `html-to-pdf` | HTML to PDF | `text-to-pdf` | `{"source":"html"}` | `html` | Print sanitized HTML as a PDF via your browser |
| 45 | `pdf-word-counter` | PDF Word Counter | `pdf-text-stats` | `{"mode":"stats"}` | `pdf` | Words, characters, reading time and per-page counts |
| 46 | `pdf-to-html` | PDF to HTML | `pdf-text-stats` | `{"mode":"html"}` | `pdf` | Convert the text layer into simple semantic HTML |
| 47 | `pdf-presentation` | PDF Presentation Mode | `pdf-present` | — | `pdf` | Full-screen slides with keyboard navigation |
| 48 | `pdf-to-webp` | PDF to WebP | `pdf-to-images` | `{"format":"image/webp"}` | `pdf` | Render pages as WebP images (where the browser supports it) |
| 49 | `pdf-to-jpg` | PDF to JPG | `pdf-to-images` | `{"format":"image/jpeg"}` | `pdf` | Render pages as JPEG images |
| 50 | `pdf-to-png` | PDF to PNG | `pdf-to-images` | `{"format":"image/png"}` | `pdf` | Render pages as lossless PNG images |
| 51 | `pdf-extract-odd-even` | Extract Odd or Even Pages | `pdf-split` | `{"mode":"extract"}` | `pdf` | Split out odd or even pages (e.g. for duplex scans) |
| 52 | `pdf-unlock` ★ | Unlock PDF | `pdf-password` | `{"mode":"unlock"}` | `pdf` | Remove a PDF’s password or printing/copying restrictions |
| 53 | `pdf-protect` | Protect PDF | `pdf-password` | `{"mode":"protect"}` | `pdf` | Encrypt a PDF with a password (AES-256) |
| 54 | `pdf-change-password` | Change PDF Password | `pdf-password` | `{"mode":"change"}` | `pdf` | Replace the password or permissions of a protected PDF |
| 55 | `pdf-restrict` | Restrict PDF Permissions | `pdf-password` | `{"mode":"restrict"}` | `pdf` | Block copying, editing or printing without an open password |
| 56 | `pdf-n-up` | N-up PDF (Pages per Sheet) | `pdf-layout` | `{"mode":"nup"}` | `pdf` | Put 2, 4, 6, 9 or 16 pages on each sheet to save paper |
| 57 | `pdf-booklet` | PDF Booklet Maker | `pdf-layout` | `{"mode":"booklet"}` | `pdf` | Impose pages for printing and folding into a booklet |
| 58 | `pdf-crop` | Crop PDF | `pdf-layout` | `{"mode":"crop"}` | `pdf` | Trim page margins, with automatic white-space detection |
| 59 | `pdf-resize` | Resize PDF Pages | `pdf-layout` | `{"mode":"resize"}` | `pdf` | Scale pages to A4, Letter, A3, A5 or Legal |
| 60 | `pdf-margins` | Add Margins to PDF | `pdf-layout` | `{"mode":"margins"}` | `pdf` | Add white space around pages for binding or notes |
| 61 | `pdf-interleave` | Merge Front & Back Scans | `pdf-layout` | `{"mode":"alternate"}` | `pdf` *(multi)* | Interleave two PDFs: front 1, back 1, front 2… |

<a id="category-data"></a>
### Data (25 Primary Tools, 13 Cross-Listed)

*Explore, clean, chart and convert CSV and JSON.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `csv-studio` ★ | CSV Studio | **self** | — | `csv` | Explore, profile, clean, chart and export tabular data |
| 2 | `json-studio` | JSON Studio | **self** | — | `json` | Format, validate, explore and convert JSON |
| 3 | `csv-analyzer` | CSV Analyzer | `csv-studio` | `{"tab":"columns"}` | `csv` | Column types, statistics, distributions and outliers |
| 4 | `csv-cleaner` | CSV Cleaner | `csv-studio` | `{"tab":"table","focus":"clean"}` | `csv` | Trim, dedupe, rename, split and convert columns |
| 5 | `csv-chart` | CSV Charts | `csv-studio` | `{"tab":"chart"}` | `csv` | Bar, line, histogram, scatter and pie charts |
| 6 | `csv-duplicates` | Duplicate Row Finder | `csv-studio` | `{"tab":"table","focus":"clean"}` | `csv` | Count and remove exact duplicate rows |
| 7 | `csv-missing` | Missing Value Analyzer | `csv-studio` | `{"tab":"columns"}` | `csv` | Find empty cells per column at a glance |
| 8 | `csv-split-column` | Column Splitter | `csv-studio` | `{"tab":"table","focus":"clean"}` | `csv` | Split one column into several by a delimiter |
| 9 | `csv-merge-columns` | Column Merger | `csv-studio` | `{"tab":"table","focus":"clean"}` | `csv` | Join columns into one with a separator |
| 10 | `csv-sort-filter` | Sort & Filter Data | `csv-studio` | `{"tab":"table"}` | `csv` | Sort by any column and filter rows instantly |
| 11 | `csv-to-json` | CSV to JSON | `json-csv` | `{"direction":"csv-to-json"}` | `csv` | Turn CSV rows into a JSON array of objects |
| 12 | `json-to-csv` | JSON to CSV | `json-csv` | `{"direction":"json-to-csv"}` | `json` | Flatten JSON arrays into a spreadsheet |
| 13 | `json-formatter` ★ | JSON Formatter | `json-studio` | `{"view":"raw"}` | `json` | Beautify or minify JSON with your indentation |
| 14 | `json-validator` | JSON Validator | `json-studio` | `{"view":"raw"}` | `json` | Find syntax errors with exact line and column |
| 15 | `json-viewer` | JSON Viewer | `json-studio` | `{"view":"tree"}` | `json` | Collapsible tree view for large documents |
| 16 | `json-schema` | JSON Schema Generator | `json-studio` | `{"view":"schema"}` | `json` | Infer a JSON Schema from sample data |
| 17 | `json-diff` | JSON Diff | `diff-checker` | `{"mode":"json"}` | `json` *(multi)* | Compare two JSON documents, key order ignored |
| 18 | `tsv-to-csv` | TSV to CSV | `csv-convert` | `{"mode":"convert","from":"tsv","to":"csv"}` | `csv`, `text` | Tab-separated to comma-separated, with correct quoting |
| 19 | `csv-to-tsv` | CSV to TSV | `csv-convert` | `{"mode":"convert","to":"tsv"}` | `csv` | Comma-separated to tab-separated |
| 20 | `csv-delimiter-converter` | CSV Delimiter Converter | `csv-convert` | `{"mode":"convert"}` | `csv` | Switch between comma, semicolon, tab and pipe |
| 21 | `csv-validator` | CSV Validator | `csv-convert` | `{"mode":"validate"}` | `csv` | Find ragged rows, duplicate headers and parse errors |
| 22 | `csv-formatter` | CSV Formatter | `csv-convert` | `{"mode":"convert"}` | `csv` | Normalize quoting, trim cells and fix line endings |
| 23 | `statistics-calculator` | Statistics Calculator | **self** | — | `text` | Mean, median, mode, standard deviation, percentiles and outliers |
| 24 | `standard-deviation` | Standard Deviation Calculator | `statistics-calculator` | — | — | Sample and population standard deviation and variance |
| 25 | `percentile-calculator` | Percentile Calculator | `statistics-calculator` | — | — | Quartiles, IQR and P10–P99 |

**Also cross-listed in Data:** `yaml-json` *(from developer)*, `json-minifier` *(from developer)*, `json-sort-keys` *(from developer)*, `json-flatten` *(from developer)*, `json-unflatten` *(from developer)*, `json-escape` *(from developer)*, `json-unescape` *(from developer)*, `json-path` *(from developer)*, `json-to-typescript` *(from developer)*, `csv-to-sql` *(from developer)*, `json-to-sql` *(from developer)*, `mock-data-generator` *(from developer)*, `mock-csv` *(from developer)*

<a id="category-developer"></a>
### Developer (91 Primary Tools, 43 Cross-Listed)

*Formatters, encoders, decoders, generators and references.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `regex-tester` ★ | Regex Tester | **self** | — | `text` | Live matching, capture groups and replace |
| 2 | `regex-library` | Regex Patterns | `regex-tester` | `{"library":true}` | — | Ready-made patterns for emails, URLs, dates and more |
| 3 | `diff-checker` ★ | Diff Checker | **self** | — | `text`, `json`, `markdown`, `sql`, `csv` *(multi)* | Compare text, JSON or code side by side |
| 4 | `jwt-decoder` ★ | JWT Decoder | **self** | — | — | Decode header and claims, verify HMAC signatures |
| 5 | `base64` ★ | Base64 Encoder | **self** | `{"dir":"encode"}` | `any` | Encode text or files as Base64 and data URLs |
| 6 | `base64-decode` | Base64 Decoder | `base64` | `{"dir":"decode"}` | `text` | Decode Base64 back to text or a file |
| 7 | `url-encoder` | URL Encoder | **self** | `{"dir":"encode"}` | `text` | Percent-encode text and parse query strings |
| 8 | `url-decoder` | URL Decoder | `url-encoder` | `{"dir":"decode"}` | `text` | Decode percent-encoded URLs and parameters |
| 9 | `html-entities` | HTML Encoder | **self** | `{"dir":"encode"}` | `text`, `html` | Escape text as HTML entities |
| 10 | `html-decode` | HTML Decoder | `html-entities` | `{"dir":"decode"}` | `text`, `html` | Turn &amp; and &#x27; back into characters |
| 11 | `hash-generator` ★ | Hash Generator | **self** | — | `any` | SHA-1, SHA-256, SHA-384, SHA-512 and HMAC |
| 12 | `uuid-generator` ★ | UUID Generator | **self** | — | — | Generate UUID v4 and time-ordered v7 IDs |
| 13 | `nanoid-generator` | Nano ID Generator | `uuid-generator` | `{"kind":"nanoid"}` | — | Short, URL-safe random IDs with custom alphabets |
| 14 | `timestamp-converter` ★ | Timestamp Converter | **self** | — | — | Unix time, ISO 8601 and time zones |
| 15 | `sql-formatter` | SQL Formatter | **self** | — | `sql` | Format and highlight SQL for many dialects |
| 16 | `sql-minifier` | SQL Minifier | `sql-formatter` | `{"mode":"minify"}` | `sql` | Collapse SQL onto a single line |
| 17 | `yaml-formatter` | YAML Formatter | **self** | — | `yaml` | Validate and format YAML, convert to JSON |
| 18 | `yaml-json` | YAML ⇄ JSON | `yaml-formatter` | `{"mode":"to-json"}` | `yaml`, `json` | Convert between YAML and JSON both ways |
| 19 | `xml-formatter` | XML Formatter | **self** | — | `xml` | Pretty-print, minify and validate XML |
| 20 | `xml-validator` | XML Validator | `xml-formatter` | `{"mode":"validate"}` | `xml` | Check that XML is well-formed |
| 21 | `cron-helper` | Cron Expression Helper | **self** | — | — | Explain cron schedules and preview next runs |
| 22 | `http-status` | HTTP Status Codes | **self** | — | — | Every status code with meaning and usage |
| 23 | `mime-lookup` | MIME Type Lookup | **self** | — | — | Find the MIME type for an extension, or the reverse |
| 24 | `user-agent` | User-Agent Inspector | **self** | — | — | Parse browser, engine, OS and device from a UA string |
| 25 | `browser-info` | Browser Info | **self** | — | — | Screen, features and capabilities of this browser |
| 26 | `keyboard-tester` | Keyboard Inspector | **self** | — | — | See key, code and modifiers for any keypress, plus app shortcuts |
| 27 | `hex-encoder` | Hex Encoder | `encoding-converter` | `{"codec":"hex","dir":"encode"}` | `text` | Text to hexadecimal UTF-8 bytes |
| 28 | `hex-decoder` | Hex Decoder | `encoding-converter` | `{"codec":"hex","dir":"decode"}` | `text` | Hexadecimal bytes back to text |
| 29 | `binary-converter` | Text ⇄ Binary | `encoding-converter` | `{"codec":"binary","dir":"encode"}` | `text` | Text to 8-bit binary and back |
| 30 | `ascii-converter` | Text ⇄ ASCII Codes | `encoding-converter` | `{"codec":"decimal","dir":"encode"}` | `text` | Characters to decimal byte values and back |
| 31 | `octal-converter` | Text ⇄ Octal | `encoding-converter` | `{"codec":"octal","dir":"encode"}` | `text` | Characters to octal byte values |
| 32 | `unicode-converter` | Unicode Escape Converter | `encoding-converter` | `{"codec":"unicode-escape","dir":"encode"}` | `text` | Text ⇄ \u escapes, code points and back |
| 33 | `code-point-converter` | Text ⇄ Unicode Code Points | `encoding-converter` | `{"codec":"codepoints","dir":"encode"}` | `text` | U+0041 notation for every character |
| 34 | `base32-encoder` | Base32 Encode / Decode | `encoding-converter` | `{"codec":"base32","dir":"encode"}` | `text` | RFC 4648 Base32 (used by TOTP secrets) |
| 35 | `rot13` | ROT13 | `encoding-converter` | `{"codec":"rot13","dir":"encode"}` | `text` | The classic letter-rotation cipher |
| 36 | `morse-code` | Morse Code Translator | `encoding-converter` | `{"codec":"morse","dir":"encode"}` | `text` | Text ⇄ Morse code |
| 37 | `unicode-inspector` | Unicode Character Inspector | `encoding-converter` | `{"mode":"inspect"}` | `text` | Code point, UTF-8/16 bytes and type of every character |
| 38 | `json-minifier` | JSON Minifier | `json-transform` | `{"op":"minify"}` | `json` | Remove whitespace and see the size saved |
| 39 | `json-sort-keys` | JSON Sort Keys | `json-transform` | `{"op":"sort"}` | `json` | Alphabetize keys at every level |
| 40 | `json-flatten` | JSON Flatten | `json-transform` | `{"op":"flatten"}` | `json` | Nested objects to dot-path keys |
| 41 | `json-unflatten` | JSON Unflatten | `json-transform` | `{"op":"unflatten"}` | `json` | Dot-path keys back to nested JSON |
| 42 | `json-escape` | JSON Escape | `json-transform` | `{"op":"escape"}` | `json` | Turn text into a JSON string literal |
| 43 | `json-unescape` | JSON Unescape | `json-transform` | `{"op":"unescape"}` | `json` | Turn a JSON string literal back into text |
| 44 | `json-path` | JSONPath Tester | `json-transform` | `{"op":"path"}` | `json` | Query JSON with $.store.book[*].title and filters |
| 45 | `json-to-typescript` | JSON to TypeScript | `json-transform` | `{"op":"typescript"}` | `json` | Generate interfaces from a JSON sample |
| 46 | `url-parser` | URL Parser | `url-tools` | `{"mode":"parse"}` | `text` | Break a URL into protocol, host, path, query and fragment |
| 47 | `url-cleaner` ★ | URL Cleaner | `url-tools` | `{"mode":"clean"}` | — | Strip utm_, fbclid, gclid and other tracking from links |
| 48 | `utm-cleaner` | UTM Cleaner | `url-tools` | `{"mode":"clean"}` | — | Remove UTM campaign parameters from a link |
| 49 | `query-string-builder` | Query String Builder | `url-tools` | `{"mode":"query"}` | — | Build properly encoded ?key=value strings |
| 50 | `query-string-parser` | Query String Parser | `url-tools` | `{"mode":"parse"}` | — | See every parameter in a URL, decoded |
| 51 | `utm-builder` | UTM Link Builder | `url-tools` | `{"mode":"utm"}` | — | Campaign URLs with utm_source, medium and campaign |
| 52 | `http-client` | HTTP Client | **self** | — | — | Send GET, POST, PUT, PATCH and DELETE requests from your browser |
| 53 | `curl-converter` | cURL Converter | `http-client` | `{"tab":"code","mode":"import"}` | — | Turn a cURL command into fetch, Axios, Python, Go or PHP |
| 54 | `curl-generator` | cURL Generator | `http-client` | `{"tab":"code","target":"curl"}` | — | Build a cURL command from a request form |
| 55 | `fetch-generator` | fetch() Code Generator | `http-client` | `{"tab":"code","target":"fetch"}` | — | JavaScript fetch code for any request |
| 56 | `axios-generator` | Axios Code Generator | `http-client` | `{"tab":"code","target":"axios"}` | — | Axios request code for any request |
| 57 | `httpie-generator` | HTTPie Command Generator | `http-client` | `{"tab":"code","target":"httpie"}` | — | HTTPie commands for any request |
| 58 | `http-headers-reference` | HTTP Headers Reference | `reference` | `{"set":"http-headers"}` | — | What every common request and response header does |
| 59 | `git-commands` | Git Command Reference | `reference` | `{"set":"git"}` | — | Everyday git commands, with undo recipes |
| 60 | `ascii-table` | ASCII Table | `reference` | `{"set":"ascii"}` | — | All 128 ASCII characters with decimal, hex, octal and binary |
| 61 | `gitignore-generator` | Gitignore Generator | `git-tools` | `{"mode":"gitignore"}` | — | Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes |
| 62 | `conventional-commit` | Conventional Commit Builder | `git-tools` | `{"mode":"commit"}` | — | Well-formed commit messages with type, scope and breaking changes |
| 63 | `git-branch-name` | Git Branch Name Generator | `git-tools` | `{"mode":"branch"}` | — | Clean branch names from a ticket and description |
| 64 | `semver-calculator` | SemVer Calculator | `git-tools` | `{"mode":"semver"}` | — | Parse, compare and bump versions; check npm ranges |
| 65 | `semver-parser` | SemVer Parser | `git-tools` | `{"mode":"semver"}` | — | Major, minor, patch, pre-release and build parts |
| 66 | `github-url-parser` | GitHub URL Parser | `git-tools` | `{"mode":"github"}` | — | Owner, repo, branch and path, plus raw, clone and ZIP links |
| 67 | `csv-to-sql` | CSV to SQL INSERT | `sql-tools` | `{"mode":"insert","from":"csv"}` | `csv` | INSERT statements (and CREATE TABLE) from CSV |
| 68 | `json-to-sql` | JSON to SQL INSERT | `sql-tools` | `{"mode":"insert","from":"json"}` | `json` | INSERT statements from an array of JSON objects |
| 69 | `sql-insert-generator` | SQL INSERT Generator | `sql-tools` | `{"mode":"insert"}` | — | Batch INSERTs for PostgreSQL, MySQL, SQLite and SQL Server |
| 70 | `sql-in-clause` | SQL IN Clause Generator | `sql-tools` | `{"mode":"in"}` | — | Turn a list of values into IN (…) |
| 71 | `mock-data-generator` ★ | Mock Data Generator | `mock-data` | — | — | Synthetic users, orders and more, JSON, CSV, SQL or TypeScript |
| 72 | `mock-json` | Mock JSON Generator | `mock-data` | `{"format":"json"}` | — | Synthetic JSON records from a schema |
| 73 | `mock-csv` | Mock CSV Generator | `mock-data` | `{"format":"csv"}` | — | Synthetic CSV datasets from a schema |
| 74 | `html-formatter` | HTML Formatter | `code-format` | `{"lang":"html","op":"format"}` | `html` | Beautify HTML with consistent indentation |
| 75 | `html-minifier` | HTML Minifier | `code-format` | `{"lang":"html","op":"minify"}` | `html` | Remove whitespace and comments from HTML |
| 76 | `css-formatter` | CSS Formatter | `code-format` | `{"lang":"css","op":"format"}` | — | Beautify CSS rules and media queries |
| 77 | `css-minifier` | CSS Minifier | `code-format` | `{"lang":"css","op":"minify"}` | — | Smaller CSS with strings and comments handled safely |
| 78 | `html-playground` | HTML / CSS / JS Playground | `code-playground` | `{"focus":"html"}` | — | Write code and see it run in a locked-down sandbox |
| 79 | `css-playground` | CSS Playground | `code-playground` | `{"focus":"css"}` | — | Try CSS against live HTML |
| 80 | `javascript-playground` | JavaScript Playground | `code-playground` | `{"focus":"js"}` | — | Run JavaScript with a console, no network access |
| 81 | `regex-escape` | Regex Escape | `regex-tools` | `{"mode":"escape"}` | — | Escape special characters so text matches literally |
| 82 | `regex-splitter` | Regex Splitter | `regex-tools` | `{"mode":"split"}` | — | Split text on a regular expression |
| 83 | `regex-match-extractor` | Regex Match Extractor | `regex-tools` | `{"mode":"extract"}` | — | Pull every match or capture group into a list |
| 84 | `jwt-generator` | JWT Generator / Signer | **self** | — | — | Sign JWTs with HS256, RS256, PS256, ES256 or EdDSA |
| 85 | `subnet-calculator` | Subnet / CIDR Calculator | `network-tools` | `{"mode":"subnet"}` | — | Network, broadcast, host range and mask for any IPv4 CIDR |
| 86 | `cidr-splitter` | Subnet Splitter | `network-tools` | `{"mode":"split"}` | — | Divide a network into equal smaller subnets |
| 87 | `ip-range-to-cidr` | IP Range to CIDR | `network-tools` | `{"mode":"range"}` | — | The smallest set of CIDR blocks covering a range |
| 88 | `ipv6-calculator` | IPv6 Calculator | `network-tools` | `{"mode":"ipv6"}` | — | Compress, expand and analyse IPv6 addresses and prefixes |
| 89 | `ip-converter` | IP Address Converter | `network-tools` | `{"mode":"convert"}` | — | IPv4 as integer, hex, binary and IPv4-mapped IPv6 |
| 90 | `chmod-calculator` | chmod Calculator | **self** | — | — | Unix permissions: checkboxes, octal, symbolic and umask |
| 91 | `code-to-image` | Code to Image | **self** | — | `text` | Beautiful highlighted code screenshots for slides and posts |

**Also cross-listed in Developer:** `favicon-generator` *(from images)*, `app-icon-generator` *(from images)*, `sprite-sheet-generator` *(from images)*, `placeholder-image` *(from images)*, `image-to-base64` *(from images)*, `html-to-pdf` *(from pdf)*, `json-studio` *(from data)*, `json-formatter` *(from data)*, `json-validator` *(from data)*, `json-viewer` *(from data)*, `json-schema` *(from data)*, `json-diff` *(from data)*, `unix-timestamp` *(from utilities)*, `camel-case` *(from text)*, `pascal-case` *(from text)*, `snake-case` *(from text)*, `kebab-case` *(from text)*, `slug-generator` *(from text)*, `whitespace-visualizer` *(from text)*, `constant-case` *(from text)*, `dot-case` *(from text)*, `path-case` *(from text)*, `lowercase` *(from text)*, `uppercase` *(from text)*, `title-case` *(from text)*, `sentence-case` *(from text)*, `color-tools` *(from design)*, `contrast-checker` *(from design)*, `clamp-generator` *(from design)*, `hex-viewer` *(from files)*, `px-to-rem` *(from design)*, `viewport-calculator` *(from design)*, `grid-calculator` *(from design)*, `golden-ratio` *(from design)*, `number-base-converter` *(from utilities)*, `random-string` *(from security)*, `secret-generator` *(from security)*, `file-hash` *(from security)*, `totp-generator` *(from security)*, `key-pair-generator` *(from security)*, `ssh-key-generator` *(from security)*, `rsa-key-generator` *(from security)*, `og-image-maker` *(from social)*

<a id="category-text"></a>
### Text (60 Primary Tools, 8 Cross-Listed)

*Write, clean, count and transform text.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `markdown-editor` ★ | Markdown Editor | **self** | — | `markdown`, `text` | Write Markdown with a live, sanitized preview |
| 2 | `markdown-preview` | Markdown Preview | `markdown-editor` | `{"layout":"preview"}` | `markdown` | Render a Markdown file full-width |
| 3 | `text-cleaner` ★ | Text Cleaner | **self** | — | `text`, `csv`, `markdown` | Trim, dedupe, sort and clean up messy text |
| 4 | `text-analyzer` | Text Analyzer | **self** | — | `text`, `markdown` | Words, sentences, paragraphs, reading time |
| 5 | `word-counter` ★ | Word Counter | `text-analyzer` | `{"focus":"words"}` | `text` | Count words as you type or paste |
| 6 | `character-counter` | Character Counter | `text-analyzer` | `{"focus":"characters"}` | `text` | Characters with and without spaces, bytes |
| 7 | `reading-time` | Reading Time | `text-analyzer` | `{"focus":"time"}` | `text` | Estimate reading and speaking time |
| 8 | `remove-duplicate-lines` | Remove Duplicate Lines | `text-cleaner` | `{"ops":"dedupeLines"}` | `text` | Keep the first of every repeated line |
| 9 | `sort-lines` | Sort Lines | `text-cleaner` | `{"ops":"sortNatural"}` | `text` | Alphabetical, natural or by length |
| 10 | `reverse-lines` | Reverse Lines | `text-cleaner` | `{"ops":"reverseLines"}` | `text` | Flip the order of lines |
| 11 | `remove-empty-lines` | Remove Empty Lines | `text-cleaner` | `{"ops":"removeEmptyLines"}` | `text` | Delete blank lines |
| 12 | `extract-urls` | Extract URLs | `text-cleaner` | `{"mode":"extract","kind":"urls"}` | `text` | Pull every link out of text |
| 13 | `extract-emails` | Extract Emails | `text-cleaner` | `{"mode":"extract","kind":"emails"}` | `text` | Find every email address |
| 14 | `extract-hashtags` | Extract Hashtags | `text-cleaner` | `{"mode":"extract","kind":"hashtags"}` | `text` | Collect #hashtags from posts |
| 15 | `extract-mentions` | Extract Mentions | `text-cleaner` | `{"mode":"extract","kind":"mentions"}` | `text` | Collect @mentions from posts |
| 16 | `case-converter` ★ | Case Converter | **self** | — | `text` | UPPER, lower, Title, Sentence and code cases |
| 17 | `camel-case` | camelCase | `case-converter` | `{"case":"camel"}` | `text` | Convert text to camelCase |
| 18 | `pascal-case` | PascalCase | `case-converter` | `{"case":"pascal"}` | `text` | Convert text to PascalCase |
| 19 | `snake-case` | snake_case | `case-converter` | `{"case":"snake"}` | `text` | Convert text to snake_case |
| 20 | `kebab-case` | kebab-case | `case-converter` | `{"case":"kebab"}` | `text` | Convert text to kebab-case |
| 21 | `slug-generator` | Slug Generator | **self** | — | `text` | Turn titles into clean URL slugs |
| 22 | `lorem-ipsum` | Lorem Ipsum | **self** | — | — | Placeholder paragraphs, sentences or words |
| 23 | `text-diff` | Text Diff | `diff-checker` | `{"mode":"text"}` | `text` *(multi)* | Compare two versions of any text |
| 24 | `find-replace` | Find & Replace | **self** | — | `text` | Replace text with plain or regex search |
| 25 | `line-numbers` | Line Numbers | **self** | — | `text` | Add or remove line numbers |
| 26 | `whitespace-visualizer` | Whitespace Visualizer | **self** | — | `text` | Reveal tabs, NBSPs and invisible characters |
| 27 | `markdown-to-html` | Markdown to HTML | `markdown-tools` | `{"mode":"to-html"}` | `markdown` | Convert Markdown to clean, sanitized HTML |
| 28 | `html-to-markdown` | HTML to Markdown | `markdown-tools` | `{"mode":"from-html"}` | `html` | Convert HTML (sanitized first) into Markdown |
| 29 | `markdown-toc` | Markdown TOC Generator | `markdown-tools` | `{"mode":"toc"}` | `markdown` | Table of contents with GitHub-style anchors |
| 30 | `markdown-link-extractor` | Markdown Link Extractor | `markdown-tools` | `{"mode":"links"}` | `markdown` | Every link, image and reference in a Markdown file |
| 31 | `markdown-formatter` | Markdown Formatter | `markdown-tools` | `{"mode":"format"}` | `markdown` | Consistent headings, bullets and spacing |
| 32 | `duplicate-word-finder` | Duplicate Word Finder | `text-repeats` | `{"mode":"words"}` | `text` | Overused words and accidental doubles like “the the” |
| 33 | `repeated-phrase-finder` | Repeated Phrase Finder | `text-repeats` | `{"mode":"phrases"}` | `text` | Phrases you used more than once |
| 34 | `shuffle-lines` | Shuffle Lines | `text-cleaner` | `{"ops":"shuffleLines"}` | `text` | Randomize the order of lines |
| 35 | `trim-whitespace` | Trim Whitespace | `text-cleaner` | `{"ops":"trimLines"}` | `text` | Remove spaces at the start and end of every line |
| 36 | `remove-extra-spaces` | Remove Extra Spaces | `text-cleaner` | `{"ops":"collapseSpaces"}` | `text` | Collapse runs of spaces into one |
| 37 | `strip-html-tags` | Strip HTML Tags | `text-cleaner` | `{"ops":"stripHtml"}` | `text` | Plain text from HTML markup |
| 38 | `smart-quotes` | Smart Quotes to Straight | `text-cleaner` | `{"ops":"smartQuotesToStraight"}` | `text` | Replace curly quotes and apostrophes with straight ones |
| 39 | `extract-numbers` | Extract Numbers | `text-cleaner` | `{"mode":"extract","kind":"numbers"}` | `text` | Pull every number out of text |
| 40 | `extract-phone-numbers` | Extract Phone Numbers | `text-cleaner` | `{"mode":"extract","kind":"phones"}` | `text` | Find phone numbers in text |
| 41 | `constant-case` | CONSTANT_CASE | `case-converter` | `{"case":"screamingSnake"}` | `text` | Convert text to CONSTANT_CASE |
| 42 | `dot-case` | dot.case | `case-converter` | `{"case":"dot"}` | `text` | Convert text to dot.case |
| 43 | `path-case` | path/case | `case-converter` | `{"case":"path"}` | `text` | Convert text to path/case |
| 44 | `lowercase` | lowercase | `case-converter` | `{"case":"lower"}` | `text` | Convert text to lowercase |
| 45 | `uppercase` | UPPERCASE | `case-converter` | `{"case":"upper"}` | `text` | Convert text to UPPERCASE |
| 46 | `title-case` | Title Case | `case-converter` | `{"case":"title"}` | `text` | Convert text to Title Case |
| 47 | `sentence-case` | Sentence case | `case-converter` | `{"case":"sentence"}` | `text` | Convert text to Sentence case |
| 48 | `sentence-counter` | Sentence Counter | `text-analyzer` | — | `text` | Sentences, average length and readability |
| 49 | `paragraph-counter` | Paragraph Counter | `text-analyzer` | — | `text` | How many paragraphs, words per paragraph |
| 50 | `line-counter` | Line Counter | `text-analyzer` | — | `text` | Lines, blank lines and the longest line |
| 51 | `markdown-diff` | Markdown Diff | `diff-checker` | — | `markdown`, `text` | Compare two Markdown documents line by line |
| 52 | `fancy-text-generator` | Fancy Text Generator | `fancy-text` | — | `text` | 30 Unicode styles: bold, script, bubbles, upside-down, that paste anywhere |
| 53 | `bold-text-generator` | Bold Text Generator | `fancy-text` | `{"style":"bold"}` | — | 𝐁𝐨𝐥𝐝 Unicode text for posts and bios |
| 54 | `italic-text-generator` | Italic Text Generator | `fancy-text` | `{"style":"italic"}` | — | 𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere |
| 55 | `cursive-text-generator` | Cursive Text Generator | `fancy-text` | `{"style":"script"}` | — | 𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters |
| 56 | `strikethrough-text` | Strikethrough Text | `fancy-text` | `{"style":"strikethrough"}` | — | S̶t̶r̶i̶k̶e̶ through text with combining marks |
| 57 | `upside-down-text` | Upside Down Text | `fancy-text` | `{"style":"upside-down"}` | — | Flip text upside down (ʇxǝʇ uʍop ǝpısdn) |
| 58 | `small-caps-text` | Small Caps Text | `fancy-text` | `{"style":"small-caps"}` | — | sᴍᴀʟʟ ᴄᴀᴘs Unicode text |
| 59 | `bubble-text` | Bubble Text | `fancy-text` | `{"style":"circled"}` | — | Ⓒⓘⓡⓒⓛⓔⓓ and squared letters |
| 60 | `fancy-to-plain-text` | Fancy Text to Plain Text | `fancy-text` | `{"dir":"plain"}` | `text` | Turn Unicode-styled text back into normal letters |

**Also cross-listed in Text:** `image-to-ascii` *(from images)*, `pdf-to-text` *(from pdf)*, `text-to-pdf` *(from pdf)*, `markdown-to-pdf` *(from pdf)*, `unicode-inspector` *(from developer)*, `text-redactor` *(from security)*, `encrypt-text` *(from security)*, `decrypt-text` *(from security)*

<a id="category-design"></a>
### Design (33 Primary Tools, 12 Cross-Listed)

*Color, gradients, CSS, SVG and typography.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `color-tools` ★ | Color Picker | **self** | — | — | Pick and convert HEX, RGB, HSL, HSV and OKLCH |
| 2 | `palette-generator` | Palette Generator | `color-tools` | `{"tab":"harmony"}` | — | Harmonies, shades, tints and full scales |
| 3 | `gradient-generator` ★ | Gradient Generator | **self** | — | — | Linear, radial and conic CSS gradients |
| 4 | `css-shadow` | Shadow Generator | **self** | `{"tab":"shadow"}` | — | Layered CSS box-shadows with live preview |
| 5 | `border-radius` | Border Radius | `css-shadow` | `{"tab":"radius"}` | — | Per-corner border-radius CSS |
| 6 | `contrast-checker` ★ | Contrast Checker | **self** | — | — | WCAG 2 contrast ratio for text and UI |
| 7 | `type-scale` | Type Scale | **self** | — | — | Modular typographic scale as CSS |
| 8 | `font-pairing` | Font Pairing | **self** | — | — | Try heading and body font combinations |
| 9 | `font-inspector` | Font Preview | **self** | — | `font` | Preview local font files and type specimens |
| 10 | `svg-tools` | SVG Viewer | **self** | — | `svg` | Preview and inspect SVG safely |
| 11 | `svg-optimizer` | SVG Optimizer | `svg-tools` | `{"view":"code"}` | `svg` | Minify SVG and strip editor metadata |
| 12 | `svg-to-png` | SVG to PNG | `svg-tools` | `{"focus":"export"}` | `svg` | Rasterize SVG at any size |
| 13 | `svg-inspector` | SVG Inspector | `svg-tools` | `{"focus":"inspect"}` | `svg` | viewBox, dimensions, elements and safety report |
| 14 | `spacing-calculator` | Spacing Calculator | **self** | — | — | px ⇄ rem and spacing scales as CSS tokens |
| 15 | `text-shadow-generator` | Text Shadow Generator | `css-generator` | `{"generator":"text-shadow"}` | — | Layered, 3D and neo-brutal text shadows |
| 16 | `glassmorphism-generator` | Glassmorphism Generator | `css-generator` | `{"generator":"glassmorphism"}` | — | Frosted-glass cards with backdrop blur |
| 17 | `neumorphism-generator` | Neumorphism Generator | `css-generator` | `{"generator":"neumorphism"}` | — | Soft UI surfaces: flat, concave, convex, pressed |
| 18 | `neo-brutalism-generator` | Neo-Brutalism Generator | `css-generator` | `{"generator":"neo-brutalism"}` | — | Thick borders, hard shadows and tactile states |
| 19 | `css-button-generator` | CSS Button Generator | `css-generator` | `{"generator":"button"}` | — | Solid, outline, soft and neo-brutal buttons with hover states |
| 20 | `css-blob-generator` | CSS Blob Generator | `css-generator` | `{"generator":"blob"}` | — | Organic blob shapes with pure border-radius |
| 21 | `css-noise-generator` | CSS Noise Generator | `css-generator` | `{"generator":"noise"}` | — | Grain texture as a tiny inline SVG |
| 22 | `clamp-generator` | CSS clamp() Generator | **self** | — | — | Fluid font sizes and spacing between two viewport widths |
| 23 | `responsive-font-calculator` | Responsive Font Calculator | `clamp-generator` | — | — | Font size that scales with the viewport, as clamp() |
| 24 | `color-blindness-simulator` | Color Blindness Simulator | **self** | — | `image` | See images and palettes as people with color vision deficiencies do |
| 25 | `background-generator` | Background Generator | `pattern-generator` | `{"kind":"mesh"}` | — | Wallpapers: mesh, gradients, noise and patterns at any size |
| 26 | `mesh-gradient-generator` | Mesh Gradient Generator | `pattern-generator` | `{"kind":"mesh"}` | — | Soft, blended multi-color gradients |
| 27 | `pattern-generator` | Pattern Generator | **self** | `{"kind":"dots"}` | — | Dots, grids, stripes, waves, checks and geometric patterns |
| 28 | `noise-texture-generator` | Noise Texture Generator | `pattern-generator` | `{"kind":"noise"}` | — | Grainy textures as PNG |
| 29 | `css-pattern-generator` | CSS Pattern Generator | `pattern-generator` | `{"kind":"stripes"}` | — | Patterns you can copy as pure CSS backgrounds |
| 30 | `px-to-rem` | px ⇄ rem / em Converter | `formula-calculator` | `{"formula":"px-rem"}` | — | Pixels to rem and em (and back) for any root size |
| 31 | `viewport-calculator` | Viewport Unit Calculator | `formula-calculator` | `{"formula":"viewport"}` | — | vw, vh, vmin and vmax to pixels |
| 32 | `grid-calculator` | 8px Grid Calculator | `formula-calculator` | `{"formula":"grid-8"}` | — | Snap sizes to an 8-point (or any) grid |
| 33 | `golden-ratio` | Golden Ratio Calculator | `formula-calculator` | `{"formula":"golden-ratio"}` | — | Split a size by φ and build a golden type scale |

**Also cross-listed in Design:** `color-extractor` *(from images)*, `image-palette` *(from images)*, `favicon-generator` *(from images)*, `text-favicon` *(from images)*, `sprite-sheet-generator` *(from images)*, `placeholder-image` *(from images)*, `css-formatter` *(from developer)*, `css-playground` *(from developer)*, `code-to-image` *(from developer)*, `lorem-ipsum` *(from text)*, `aspect-ratio` *(from utilities)*, `dpi-calculator` *(from utilities)*

<a id="category-files"></a>
### Files (12 Primary Tools, 5 Cross-Listed)

*Inspect, archive, rename, compare and analyze files.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `batch-images` | Batch Image Processor | **self** | — | `image` *(multi)* | Resize, convert and compress many images to a ZIP |
| 2 | `file-inspector` ★ | File Inspector | **self** | — | `any` | Type, signature, metadata and hex for any file |
| 3 | `zip-tool` ★ | ZIP Extractor | **self** | `{"tab":"extract"}` | `zip` *(multi)* | Browse a ZIP and extract selected files |
| 4 | `zip-create` | ZIP Creator | `zip-tool` | `{"tab":"create"}` | `any` *(multi)* | Bundle files and folders into a ZIP |
| 5 | `file-type-detector` | File Type Detector | `file-inspector` | `{"focus":"type"}` | `any` | Identify a file by its contents, not its name |
| 6 | `file-size-analyzer` | File Size Analyzer | **self** | — | `any` *(multi)* | See what takes up space in a folder |
| 7 | `batch-rename` | Batch Rename | **self** | — | `any` *(multi)* | Rename many files with patterns, then download as ZIP |
| 8 | `duplicate-files` | Duplicate File Finder | **self** | — | `any` *(multi)* | Find identical files by content hash |
| 9 | `file-compare` | File Compare | **self** | — | `any` *(multi)* | Check whether two files are byte-for-byte identical |
| 10 | `folder-inspector` | Folder Overview | `file-size-analyzer` | `{"view":"types"}` | `any` *(multi)* | Count files by type across a dropped folder |
| 11 | `zip-browser` | Archive Browser | `zip-tool` | `{"tab":"extract"}` | `zip` | Look inside ZIP files without extracting |
| 12 | `hex-viewer` | Hex Viewer | **self** | — | `any` | Raw bytes of any file in hex and ASCII, with search and an inspector |

**Also cross-listed in Files:** `contact-sheet` *(from images)*, `mime-lookup` *(from developer)*, `file-hash` *(from security)*, `encrypt-file` *(from security)*, `decrypt-file` *(from security)*

<a id="category-utilities"></a>
### Utilities (78 Primary Tools, 12 Cross-Listed)

*Unit converters and everyday calculators.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `unix-timestamp` | Unix Timestamp | `timestamp-converter` | `{"now":true}` | — | Current epoch time and conversions |
| 2 | `aspect-ratio` | Aspect Ratio Calculator | **self** | — | — | Calculate and scale dimensions by ratio |
| 3 | `unit-converter` ★ | Unit Converter | **self** | — | — | Length, mass, temperature, data, speed and more |
| 4 | `length-converter` | Length Converter | `unit-converter` | `{"category":"length"}` | — | Convert length units instantly |
| 5 | `weight-converter` | Weight Converter | `unit-converter` | `{"category":"mass"}` | — | Convert weight units instantly |
| 6 | `temperature-converter` | Temperature Converter | `unit-converter` | `{"category":"temperature"}` | — | Convert temperature units instantly |
| 7 | `speed-converter` | Speed Converter | `unit-converter` | `{"category":"speed"}` | — | Convert speed units instantly |
| 8 | `area-converter` | Area Converter | `unit-converter` | `{"category":"area"}` | — | Convert area units instantly |
| 9 | `volume-converter` | Volume Converter | `unit-converter` | `{"category":"volume"}` | — | Convert volume units instantly |
| 10 | `bytes-converter` | Bytes Converter | `unit-converter` | `{"category":"data"}` | — | Convert bytes units instantly |
| 11 | `percentage-calculator` | Percentage Calculator | **self** | — | — | Percent of, what percent, change and difference |
| 12 | `percentage-change` | Percentage Change | `percentage-calculator` | `{"focus":"change"}` | — | Increase or decrease between two values |
| 13 | `ratio-calculator` | Ratio Calculator | **self** | — | — | Simplify ratios and solve a : b = c : x |
| 14 | `compound-interest` ★ | Compound Interest | **self** | — | — | Growth with contributions, year by year |
| 15 | `cagr-calculator` | CAGR Calculator | **self** | — | — | Compound annual growth rate between two values |
| 16 | `loan-calculator` | Loan Calculator | **self** | — | — | Monthly payment, total interest and amortization |
| 17 | `emi-calculator` | EMI Calculator | `loan-calculator` | `{"label":"EMI"}` | — | Equated monthly installment for any loan |
| 18 | `discount-calculator` | Discount Calculator | **self** | — | — | Sale price, savings and stacked discounts |
| 19 | `tip-calculator` | Tip Calculator | **self** | — | — | Tip and split the bill |
| 20 | `time-calculator` | Time Calculator | **self** | — | — | Add and subtract hours, minutes and seconds |
| 21 | `date-difference` | Date Difference | **self** | — | — | Days, weeks and business days between dates |
| 22 | `timezone-converter` | Time Zone Converter | **self** | — | — | Compare a moment across time zones |
| 23 | `dpi-calculator` | DPI & Print Size | **self** | — | — | Pixels, inches and DPI for printing |
| 24 | `resolution-calculator` | Resolution Calculator | `dpi-calculator` | `{"mode":"resolution"}` | — | Megapixels, aspect ratio and pixel density |
| 25 | `scientific-calculator` | Scientific Calculator | **self** | — | — | Trigonometry, logs, powers, factorials and history |
| 26 | `simple-interest` | Simple Interest | `formula-calculator` | `{"formula":"simple-interest"}` | — | Interest on a principal without compounding |
| 27 | `sip-calculator` | SIP Calculator | `formula-calculator` | `{"formula":"sip"}` | — | Future value of a monthly investment plan |
| 28 | `inflation-calculator` | Inflation Calculator | `formula-calculator` | `{"formula":"inflation"}` | — | Future cost and purchasing power over time |
| 29 | `savings-goal` | Savings Goal Calculator | `formula-calculator` | `{"formula":"savings-goal"}` | — | How long until you reach a savings target |
| 30 | `rule-of-72` | Rule of 72 | `formula-calculator` | `{"formula":"rule-of-72"}` | — | Years for an investment to double |
| 31 | `unit-price` | Unit Price Comparison | `formula-calculator` | `{"formula":"unit-price"}` | — | Which pack is better value per gram, ml or piece |
| 32 | `vat-calculator` | VAT / GST / Sales Tax | `formula-calculator` | `{"formula":"vat"}` | — | Add or remove tax from a price |
| 33 | `average-calculator` | Average Calculator | `formula-calculator` | `{"formula":"average"}` | — | Mean, sum and count of a list of numbers |
| 34 | `weighted-average` | Weighted Average | `formula-calculator` | `{"formula":"weighted-average"}` | — | Average where each value has a weight |
| 35 | `prime-checker` | Prime Number Checker | `formula-calculator` | `{"formula":"prime"}` | — | Is it prime? Prime factorization and the next prime |
| 36 | `gcd-lcm` | GCD & LCM Calculator | `formula-calculator` | `{"formula":"gcd-lcm"}` | — | Greatest common divisor and least common multiple |
| 37 | `factorial-calculator` | Factorial Calculator | `formula-calculator` | `{"formula":"factorial"}` | — | Exact n! for large numbers |
| 38 | `exponent-calculator` | Exponent & Root Calculator | `formula-calculator` | `{"formula":"exponent"}` | — | Powers and nth roots |
| 39 | `logarithm-calculator` | Logarithm Calculator | `formula-calculator` | `{"formula":"logarithm"}` | — | log in any base, ln and log₂ |
| 40 | `modulo-calculator` | Modulo Calculator | `formula-calculator` | `{"formula":"modulo"}` | — | Modulo vs. remainder, and the integer quotient |
| 41 | `quadratic-solver` | Quadratic Equation Solver | `formula-calculator` | `{"formula":"quadratic"}` | — | Real and complex roots of ax² + bx + c |
| 42 | `fraction-calculator` | Fraction Calculator | `formula-calculator` | `{"formula":"fraction"}` | — | Add, subtract, multiply and divide fractions |
| 43 | `split-bill` | Split Bill Calculator | `tip-calculator` | — | — | Split a bill and tip between people |
| 44 | `proportion-calculator` | Proportion Calculator | `ratio-calculator` | — | — | Solve a : b = c : x and simplify ratios |
| 45 | `mortgage-calculator` | Mortgage Calculator | `loan-calculator` | — | — | Monthly payment, total interest and amortization |
| 46 | `world-clock` | World Clock | `timezone-converter` | — | — | Current time across cities and time zones |
| 47 | `qr-generator` ★ | QR Code Generator | **self** | — | — | Links, text, Wi-Fi, contacts and more, PNG or SVG |
| 48 | `wifi-qr` | Wi-Fi QR Code | `qr-generator` | `{"kind":"wifi"}` | — | Let guests join your Wi-Fi by scanning |
| 49 | `vcard-qr` | Contact QR Code (vCard) | `qr-generator` | `{"kind":"vcard"}` | — | A scannable business card |
| 50 | `qr-scanner` | QR Code Scanner | **self** | — | `image` | Read QR codes from images, screenshots or your camera |
| 51 | `barcode-generator` | Barcode Generator | **self** | — | — | Code 128, EAN-13, UPC-A, EAN-8 and Code 39 |
| 52 | `ean-barcode` | EAN-13 Barcode | `barcode-generator` | `{"format":"ean13"}` | — | Retail product barcodes with automatic check digit |
| 53 | `upc-barcode` | UPC-A Barcode | `barcode-generator` | `{"format":"upca"}` | — | US/Canada retail barcodes |
| 54 | `week-number` | Week Number | `date-tools` | `{"mode":"week"}` | — | ISO week number, day of year and week date ranges |
| 55 | `iso-8601-formatter` | ISO 8601 Formatter | `date-tools` | `{"mode":"iso"}` | — | A date in ISO 8601, RFC 2822, Unix and more |
| 56 | `relative-time` | Relative Time | `date-tools` | `{"mode":"relative"}` | — | “3 days ago” or “in 2 hours” for any date |
| 57 | `countdown-timer` | Countdown | `date-tools` | `{"mode":"countdown"}` | — | Live countdown to (or time since) any date |
| 58 | `duration-calculator` | Duration Calculator | `date-tools` | `{"mode":"duration"}` | — | Add durations like 1h 30m + 2:20:00, convert to ISO 8601 |
| 59 | `working-days` | Working Days Calculator | `date-tools` | `{"mode":"workdays"}` | — | Business days between dates, skipping weekends and holidays |
| 60 | `add-days` | Add / Subtract Days | `date-difference` | `{"mode":"add"}` | — | The date N days before or after another |
| 61 | `random-number` | Random Number Generator | `random-generator` | `{"mode":"number"}` | — | Secure random numbers in any range, unique or sorted |
| 62 | `random-color` | Random Color Generator | `random-generator` | `{"mode":"color"}` | — | Random colors with HEX, RGB and HSL |
| 63 | `random-name` | Random Name Generator | `random-generator` | `{"mode":"name"}` | — | Made-up names and usernames for testing |
| 64 | `random-picker` | Random Picker | `random-generator` | `{"mode":"picker"}` | — | Pick winners or shuffle a list fairly |
| 65 | `dice-roller` | Dice Roller & Coin Flip | `random-generator` | `{"mode":"dice"}` | — | Roll any dice (d4–d100) or flip a coin |
| 66 | `number-base-converter` | Number Base Converter | `number-tools` | `{"mode":"base"}` | — | Binary, octal, decimal, hex and any base 2–36, any size |
| 67 | `roman-numerals` | Roman Numeral Converter | `number-tools` | `{"mode":"roman"}` | — | Numbers to Roman numerals and back (1–3999) |
| 68 | `number-to-words` | Number to Words | `number-tools` | `{"mode":"words","style":"standard"}` | — | Write any number out in English words |
| 69 | `amount-in-words` | Amount in Words (Cheque Writer) | `number-tools` | `{"mode":"words","style":"cheque"}` | — | Money amounts written out for cheques and invoices |
| 70 | `stopwatch` | Stopwatch | `timer` | `{"mode":"stopwatch"}` | — | Precise stopwatch with lap times |
| 71 | `timer` | Countdown Timer | **self** | `{"mode":"timer"}` | — | Minutes-and-seconds timer with an alarm |
| 72 | `pomodoro-timer` | Pomodoro Timer | `timer` | `{"mode":"pomodoro"}` | — | Focus and break rounds (25/5/15) with sound |
| 73 | `bmi-calculator` | BMI Calculator | `formula-calculator` | `{"formula":"bmi"}` | — | Body mass index and the healthy weight range for your height |
| 74 | `calorie-calculator` | Calorie Calculator (TDEE) | `formula-calculator` | `{"formula":"calories"}` | — | Daily calories to maintain, lose or gain weight |
| 75 | `age-calculator` | Age Calculator | `formula-calculator` | `{"formula":"age"}` | — | Exact age in years, months and days, and the next birthday |
| 76 | `fuel-cost-calculator` | Fuel Cost Calculator | `formula-calculator` | `{"formula":"fuel-cost"}` | — | Trip fuel cost from distance, economy and price |
| 77 | `electricity-cost-calculator` | Electricity Cost Calculator | `formula-calculator` | `{"formula":"electricity-cost"}` | — | Running cost of a device per day, month and year |
| 78 | `pace-calculator` | Running Pace Calculator | `formula-calculator` | `{"formula":"running-pace"}` | — | Pace, speed and race-time predictions |

**Also cross-listed in Utilities:** `statistics-calculator` *(from data)*, `timestamp-converter` *(from developer)*, `px-to-rem` *(from design)*, `viewport-calculator` *(from design)*, `grid-calculator` *(from design)*, `golden-ratio` *(from design)*, `tone-generator` *(from media)*, `noise-generator` *(from media)*, `metronome` *(from media)*, `salary-calculator` *(from business)*, `roi-calculator` *(from business)*, `freelance-rate-calculator` *(from business)*

<a id="category-business"></a>
### Business (23 Primary Tools, 9 Cross-Listed)

*Invoices, receipts, quotes and the numbers behind a business.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `invoice-generator` ★ | Invoice Generator | `document-generator` | `{"kind":"invoice"}` | — | Professional invoices with line items, tax and discounts, saved as PDF |
| 2 | `receipt-generator` | Receipt Generator | `document-generator` | `{"kind":"receipt"}` | — | Payment receipts as printable PDFs |
| 3 | `quote-generator` | Quote / Estimate Generator | `document-generator` | `{"kind":"quote"}` | — | Price quotes with validity dates |
| 4 | `bill-generator` | Simple Bill Generator | `document-generator` | `{"kind":"bill"}` | — | A quick bill for a customer |
| 5 | `expense-report` | Expense Report | `document-generator` | `{"kind":"expense"}` | — | Itemized expenses for reimbursement |
| 6 | `packing-slip` | Packing Slip | `document-generator` | `{"kind":"packing"}` | — | Shipment contents without prices |
| 7 | `profit-margin` | Profit Margin Calculator | `formula-calculator` | `{"formula":"profit-margin"}` | — | Margin, markup and profit from cost and price |
| 8 | `markup-calculator` | Markup Calculator | `formula-calculator` | `{"formula":"markup"}` | — | Selling price from cost and markup |
| 9 | `break-even-calculator` | Break-even Calculator | `formula-calculator` | `{"formula":"break-even"}` | — | Units and revenue needed to cover costs |
| 10 | `revenue-calculator` | Revenue Calculator | `formula-calculator` | `{"formula":"revenue"}` | — | Revenue now and projected with monthly growth |
| 11 | `commission-calculator` | Commission Calculator | `formula-calculator` | `{"formula":"commission"}` | — | Sales commission and total earnings |
| 12 | `salary-calculator` | Hourly ↔ Annual Salary | `formula-calculator` | `{"formula":"salary"}` | — | Convert between hourly, weekly, monthly and yearly pay |
| 13 | `roi-calculator` | ROI Calculator | `formula-calculator` | `{"formula":"roi"}` | — | Return on investment, with annualized return |
| 14 | `roas-calculator` | ROAS Calculator | `formula-calculator` | `{"formula":"roas"}` | — | Return on ad spend |
| 15 | `conversion-rate` | Conversion Rate Calculator | `formula-calculator` | `{"formula":"conversion-rate"}` | — | Conversions as a share of visitors |
| 16 | `ctr-calculator` | CTR Calculator | `formula-calculator` | `{"formula":"ctr"}` | — | Click-through rate from impressions and clicks |
| 17 | `cpm-calculator` | CPM Calculator | `formula-calculator` | `{"formula":"cpm"}` | — | Cost per thousand impressions |
| 18 | `cpc-calculator` | CPC Calculator | `formula-calculator` | `{"formula":"cpc"}` | — | Cost per click |
| 19 | `invoice-hours` | Timesheet to Invoice | `document-generator` | `{"kind":"invoice","hourly":true}` | — | Turn hours × rate into an invoice |
| 20 | `purchase-order` | Purchase Order Generator | `document-generator` | `{"kind":"purchase"}` | — | Purchase orders to send to suppliers |
| 21 | `proforma-invoice` | Proforma Invoice | `document-generator` | `{"kind":"proforma"}` | — | A preliminary invoice for quotes and customs |
| 22 | `credit-note` | Credit Note | `document-generator` | `{"kind":"credit"}` | — | Credit notes for refunds and invoice corrections |
| 23 | `freelance-rate-calculator` | Freelance Rate Calculator | `formula-calculator` | `{"formula":"freelance-rate"}` | — | Hourly and day rate from your income goal, costs and tax |

**Also cross-listed in Business:** `signature-extractor` *(from images)*, `utm-builder` *(from developer)*, `simple-interest` *(from utilities)*, `vat-calculator` *(from utilities)*, `mortgage-calculator` *(from utilities)*, `qr-generator` *(from utilities)*, `vcard-qr` *(from utilities)*, `barcode-generator` *(from utilities)*, `amount-in-words` *(from utilities)*

<a id="category-social"></a>
### Social (17 Primary Tools, 16 Cross-Listed)

*Post images, captions, hashtags and character limits for every platform.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `social-image-maker` ★ | Social Image Maker | `social-image` | — | `image` | Post images for every platform, photo, background, headline |
| 2 | `social-image-resizer` | Social Image Resizer | `social-image` | `{"size":"instagram-post","resize":true}` | `image` | Fit a photo to any platform size with safe areas |
| 3 | `instagram-post-image` | Instagram Post (1080×1080) | `social-image` | `{"size":"instagram-post"}` | `image` | Square posts |
| 4 | `instagram-story-image` | Instagram Story (1080×1920) | `social-image` | `{"size":"instagram-story"}` | `image` | Stories and Reels covers with safe areas |
| 5 | `x-post-image` | X / Twitter Post Image (1600×900) | `social-image` | `{"size":"x-post"}` | `image` | In-feed images that don’t get cropped |
| 6 | `x-header-image` | X / Twitter Header (1500×500) | `social-image` | `{"size":"x-header"}` | `image` | Profile header with avatar overlap guide |
| 7 | `linkedin-post-image` | LinkedIn Post (1200×627) | `social-image` | `{"size":"linkedin-post"}` | `image` | Feed images and article covers |
| 8 | `linkedin-banner-image` | LinkedIn Banner (1584×396) | `social-image` | `{"size":"linkedin-banner"}` | `image` | Profile background banner |
| 9 | `youtube-thumbnail-image` | YouTube Thumbnail (1280×720) | `social-image` | `{"size":"youtube-thumbnail"}` | `image` | Bold thumbnails with big readable text |
| 10 | `youtube-banner-image` | YouTube Banner (2560×1440) | `social-image` | `{"size":"youtube-banner"}` | `image` | Channel art with the TV/desktop/mobile safe area |
| 11 | `og-image-maker` | Open Graph Image (1200×630) | `social-image` | `{"size":"og-image"}` | `image` | Link-preview images for websites and blogs |
| 12 | `profile-picture-maker` | Profile Picture Maker | `social-image` | `{"size":"profile"}` | `image` | Square or round avatars from any photo |
| 13 | `social-character-counter` | Social Character Counter | `social-text` | `{"mode":"counter"}` | `text` | Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS |
| 14 | `caption-formatter` | Caption Formatter | `social-text` | `{"mode":"caption"}` | `text` | Instagram-safe line breaks and tidy hashtags |
| 15 | `line-break-formatter` | Line Break Formatter | `social-text` | `{"mode":"caption"}` | — | Keep blank lines in Instagram and LinkedIn posts |
| 16 | `hashtag-formatter` | Hashtag Formatter | `social-text` | `{"mode":"hashtags"}` | — | Turn words into clean, unique #CamelCase hashtags |
| 17 | `thread-splitter` | Thread Splitter | **self** | — | `text` | Split long text into numbered posts for X, Threads, Bluesky or Mastodon |

**Also cross-listed in Social:** `meme-generator` *(from images)*, `add-caption` *(from images)*, `url-cleaner` *(from developer)*, `utm-builder` *(from developer)*, `code-to-image` *(from developer)*, `extract-hashtags` *(from text)*, `extract-mentions` *(from text)*, `fancy-text-generator` *(from text)*, `bold-text-generator` *(from text)*, `italic-text-generator` *(from text)*, `cursive-text-generator` *(from text)*, `strikethrough-text` *(from text)*, `upside-down-text` *(from text)*, `small-caps-text` *(from text)*, `bubble-text` *(from text)*, `qr-generator` *(from utilities)*

<a id="category-security"></a>
### Security (20 Primary Tools, 16 Cross-Listed)

*Passwords, secrets, metadata removal and redaction.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `password-generator` ★ | Password Generator | **self** | `{"mode":"password"}` | — | Strong random passwords with entropy estimate |
| 2 | `passphrase-generator` | Passphrase Generator | `password-generator` | `{"mode":"passphrase"}` | — | Memorable multi-word passphrases |
| 3 | `random-string` | Random String Generator | `password-generator` | `{"mode":"random"}` | — | Random strings from any character set |
| 4 | `secret-generator` | Secret Key Generator | `password-generator` | `{"mode":"secret"}` | — | 256-bit keys as hex, Base64 or Base64URL |
| 5 | `exif-viewer` | EXIF Viewer | `image-metadata` | — | `image` | See exactly what your photos reveal |
| 6 | `exif-remover` | EXIF Remover | `image-metadata` | `{"strip":true}` | `image` *(multi)* | Remove location and camera data from photos |
| 7 | `text-redactor` | Text Redactor | **self** | — | `text` | Black out emails, phone numbers, cards and names |
| 8 | `jwt-inspect` | Token Inspector | `jwt-decoder` | — | — | Check a JWT’s claims and expiry before using it |
| 9 | `random-hex` | Random Hex Generator | `password-generator` | `{"mode":"random","alphabet":"hex"}` | — | Secure random hexadecimal strings |
| 10 | `random-base64` | Random Base64 / Key Generator | `password-generator` | `{"mode":"secret"}` | — | Secure random bytes as hex, Base64 and Base64URL |
| 11 | `pin-generator` | PIN Generator | `password-generator` | `{"mode":"random","alphabet":"digits"}` | — | Random numeric PINs |
| 12 | `file-hash` | File Hash / Checksum | `hash-generator` | `{"tab":"file"}` | `any` | SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads |
| 13 | `encrypt-file` | Encrypt File | `encryptor` | `{"tab":"file","dir":"encrypt"}` | `any` | Lock any file with a password (AES-256-GCM) |
| 14 | `decrypt-file` | Decrypt File | `encryptor` | `{"tab":"file","dir":"decrypt"}` | `any` | Open a .enc file encrypted with Encrypt File |
| 15 | `encrypt-text` | Encrypt Text | `encryptor` | `{"tab":"text","dir":"encrypt"}` | `text` | Turn a message into password-protected Base64 |
| 16 | `decrypt-text` | Decrypt Text | `encryptor` | `{"tab":"text","dir":"decrypt"}` | `text` | Read a message encrypted with Encrypt Text |
| 17 | `totp-generator` | 2FA Code Generator (TOTP) | **self** | — | — | Live authenticator codes from a secret or otpauth:// link, plus setup QR codes |
| 18 | `key-pair-generator` | Key Pair Generator | `key-generator` | — | — | Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK |
| 19 | `ssh-key-generator` | SSH Key Generator | `key-generator` | `{"alg":"ed25519","view":"ssh"}` | — | id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub |
| 20 | `rsa-key-generator` | RSA Key Generator | `key-generator` | `{"alg":"rsa-3072","view":"pem"}` | — | 2048–4096-bit RSA keys in PEM (SPKI / PKCS#8) |

**Also cross-listed in Security:** `image-metadata` *(from images)*, `remove-metadata` *(from images)*, `image-redact` *(from images)*, `pdf-remove-metadata` *(from pdf)*, `pdf-redact` *(from pdf)*, `pdf-unlock` *(from pdf)*, `pdf-protect` *(from pdf)*, `pdf-change-password` *(from pdf)*, `pdf-restrict` *(from pdf)*, `jwt-decoder` *(from developer)*, `base64` *(from developer)*, `hash-generator` *(from developer)*, `uuid-generator` *(from developer)*, `url-cleaner` *(from developer)*, `jwt-generator` *(from developer)*, `file-inspector` *(from files)*

<a id="category-media"></a>
### Media (40 Primary Tools, 1 Cross-Listed)

*Inspect and trim audio, extract video frames, make GIFs.*

| # | Slug (`id`) | Name | Underlying `impl` | Preset | Accepts | Description |
|---:|---|---|---|---|---|---|
| 1 | `audio-inspector` | Audio Inspector | **self** | — | `audio` | Format, duration, sample rate, tags and waveform |
| 2 | `audio-waveform` | Waveform Viewer | `audio-inspector` | `{"focus":"waveform"}` | `audio` | Render a waveform image for any audio file |
| 3 | `audio-trimmer` ★ | Audio Trimmer | **self** | — | `audio` | Cut a section of audio and save it as WAV |
| 4 | `video-inspector` | Video Metadata | `video-frames` | `{"focus":"info"}` | `video` | Duration, resolution and frame preview |
| 5 | `video-frames` | Video Frame Extractor | **self** | — | `video` | Save frames at any time or interval as images |
| 6 | `video-thumbnails` | Video Thumbnails | `video-frames` | `{"focus":"sheet"}` | `video` | A grid of evenly spaced thumbnails from a video |
| 7 | `video-to-gif` | Video to GIF | **self** | — | `video` | Turn a short clip into an animated GIF |
| 8 | `gif-frames` | GIF Frame Extractor | **self** | — | `image` | Split an animated GIF into individual frames |
| 9 | `audio-spectrogram` | Audio Spectrogram | **self** | — | `audio` | See frequencies over time; find the dominant pitch |
| 10 | `extract-audio` | Extract Audio from Video | `audio-trimmer` | `{"source":"video"}` | `video` | Save a video’s soundtrack as WAV (trim and fade optional) |
| 11 | `audio-volume` | Change Audio Volume | `audio-trimmer` | — | `audio` | Make audio louder or quieter, with fades |
| 12 | `audio-fade` | Audio Fade In / Out | `audio-trimmer` | — | `audio` | Add smooth fades to a clip |
| 13 | `video-trim` ★ | Trim Video | `video-editor` | `{"focus":"trim"}` | `video` | Cut a clip out of a video and save it (re-encoded in real time) |
| 14 | `video-crop` | Crop Video | `video-editor` | `{"focus":"crop"}` | `video` | Crop to 1:1, 9:16, 4:5 or 16:9 |
| 15 | `video-compress` | Compress Video | `video-editor` | `{"focus":"compress"}` | `video` | Smaller video by lowering resolution and bitrate |
| 16 | `video-resize` | Resize Video | `video-editor` | `{"focus":"compress"}` | `video` | Scale a video down to any size |
| 17 | `mute-video` | Remove Audio from Video | `video-editor` | `{"focus":"trim"}` | `video` | A silent copy of your video |
| 18 | `gif-maker-media` | Images to GIF | `gif-maker` | — | `image` *(multi)* | Turn a set of images into an animated GIF |
| 19 | `screen-recorder` | Screen Recorder | `recorder` | `{"mode":"screen"}` | — | Record your screen, a window or a tab, with mic and system audio |
| 20 | `webcam-recorder` | Webcam Recorder | `recorder` | `{"mode":"webcam"}` | — | Record video from your camera and microphone |
| 21 | `voice-recorder` | Voice Recorder | `recorder` | `{"mode":"voice"}` | — | Record audio from your microphone, save as WebM/M4A or WAV |
| 22 | `webcam-photo` | Webcam Photo | `recorder` | `{"mode":"photo"}` | — | Take photos with your camera, with a countdown |
| 23 | `audio-speed` | Change Audio Speed | `audio-tools` | `{"op":"speed"}` | `audio`, `video` | Speed up or slow down audio (pitch follows, like a tape) |
| 24 | `audio-tempo` | Change Tempo (Keep Pitch) | `audio-tools` | `{"op":"tempo"}` | `audio`, `video` | Faster or slower audio without the chipmunk effect |
| 25 | `audio-pitch` | Pitch Shifter | `audio-tools` | `{"op":"pitch"}` | `audio`, `video` | Shift pitch up or down in semitones, keeping the length |
| 26 | `reverse-audio` | Reverse Audio | `audio-tools` | `{"op":"reverse"}` | `audio`, `video` | Play a recording backwards |
| 27 | `normalize-audio` | Normalize Audio | `audio-tools` | `{"op":"normalize"}` | `audio`, `video` | Raise the level so the loudest peak hits a target |
| 28 | `remove-silence` | Remove Silence | `audio-tools` | `{"op":"silence"}` | `audio`, `video` | Cut long pauses and trim silent starts and ends |
| 29 | `stereo-to-mono` | Stereo ↔ Mono | `audio-tools` | `{"op":"channels"}` | `audio`, `video` | Mix to mono, duplicate to stereo, swap or extract channels |
| 30 | `audio-converter` | Audio to WAV Converter | `audio-tools` | `{"op":"convert"}` | `audio`, `video` | Convert MP3, M4A, Ogg, FLAC or video audio to WAV (16/24/32-bit, any sample rate) |
| 31 | `audio-joiner` | Audio Joiner | **self** | — | `audio` *(multi)* | Merge several audio files into one, with gaps or crossfades |
| 32 | `tone-generator` | Tone Generator | **self** | `{"mode":"tone"}` | — | Sine, square, saw and triangle tones at any frequency |
| 33 | `noise-generator` | White / Pink / Brown Noise | `tone-generator` | `{"mode":"noise"}` | — | Noise for focus, sleep or acoustic testing |
| 34 | `frequency-sweep` | Frequency Sweep | `tone-generator` | `{"mode":"sweep"}` | — | A tone gliding from low to high, test speakers and hearing |
| 35 | `binaural-beats` | Binaural Beats | `tone-generator` | `{"mode":"binaural"}` | — | Slightly different tones in each ear (headphones) |
| 36 | `dtmf-generator` | DTMF Tone Generator | `tone-generator` | `{"mode":"dtmf"}` | — | Telephone keypad tones for any number |
| 37 | `metronome` | Metronome | `tone-generator` | `{"mode":"metronome"}` | — | Accurate clicks with accents, 30–260 BPM |
| 38 | `video-rotate` | Rotate / Flip Video | `video-editor` | `{"focus":"rotate"}` | `video` | Turn a sideways video upright or mirror it |
| 39 | `video-speed` | Change Video Speed | `video-editor` | `{"focus":"speed"}` | `video` | Speed up or slow down a video (audio pitch is kept) |
| 40 | `video-converter` | Video Converter (WebM / MP4) | `video-editor` | `{"focus":"convert"}` | `video` | Re-encode a video to WebM or MP4, whatever this browser can encode |

**Also cross-listed in Media:** `gif-maker` *(from images)*

