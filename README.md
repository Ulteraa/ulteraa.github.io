# Fariborz Taherkhani — portfolio

Static portfolio hosted at https://ulteraa.github.io through GitHub Pages.

## Local preview

No build step or package installation is required:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`.

## Content and presentation

- `index.html`: introduction with career highlights, three featured case studies, areas of expertise linked to project evidence, the complete project library, experience and engineering approach, publications and research histories, and contact links.
- `css/portfolio.css` and `js/portfolio.js`: responsive presentation, mobile navigation, active-section highlighting, project previews, and category filters. Core content and links work without JavaScript.
- `projects/*.html` and `css/case-study.css`: five detailed project pages and their shared presentation layer.
- `img/`, `media/`, and `downloads/`: original research visuals, controlled-playback demonstrations, and release artifacts.

Preserve existing project fragment IDs and case-study URLs when updating content. Put evaluation scope next to numerical results. Distinguish synthetic experiments, qualitative prototypes, historical artifacts, and held-out benchmarks; do not imply production validation from research results.

## Verification

```sh
python3 check_site.py
node --check js/portfolio.js
```

The Python check uses only the standard library. It checks the homepage and maintained case studies for broken local assets/anchors, duplicate IDs, structural landmarks, image descriptions, video controls, external link isolation, and valid structured data.

Before publishing, also inspect desktop and narrow mobile layouts, keyboard navigation, menu dismissal, all category filters, project preview buttons, expandable notes, and demo playback. Verify the GitHub Pages build and deployment after changes to the configured `main` source.
