#!/usr/bin/env python3
"""Offline checks for the maintained homepage, case studies, and reports; stdlib only."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import sys

ROOT = Path(__file__).resolve().parent


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = []
        self.references = []
        self.errors = []
        self.h1 = 0
        self.main = 0
        self.title = False
        self.language = False
        self.json_text = None
        self.feed(path.read_text(encoding="utf-8"))

    def issue(self, message):
        self.errors.append(f"{self.path.relative_to(ROOT)}:{self.getpos()[0]}: {message}")

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag == "html":
            self.language = bool(attrs.get("lang"))
        if tag == "h1":
            self.h1 += 1
        if tag == "main":
            self.main += 1
        if tag == "title":
            self.title = True
        if tag == "img" and not attrs.get("alt"):
            self.issue("Image is missing descriptive alt text")
        if tag == "video":
            if "autoplay" in attrs:
                self.issue("Video must be visitor-controlled")
            if "controls" not in attrs:
                self.issue("Video is missing playback controls")
        if tag == "a" and attrs.get("target") == "_blank":
            if "noopener" not in attrs.get("rel", "").split():
                self.issue("External new-tab link is missing noopener")
        for attr in ("href", "src", "poster"):
            if attrs.get(attr):
                self.references.append((attrs[attr], self.getpos()[0]))
        for source in attrs.get("srcset", "").split(","):
            if source.strip():
                self.references.append((source.strip().split()[0], self.getpos()[0]))
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.json_text = ""

    def handle_data(self, data):
        if self.json_text is not None:
            self.json_text += data

    def handle_endtag(self, tag):
        if tag == "script" and self.json_text is not None:
            try:
                json.loads(self.json_text)
            except json.JSONDecodeError as error:
                self.issue(f"Invalid structured data: {error}")
            self.json_text = None


def main():
    paths = [ROOT / "index.html", *sorted((ROOT / "projects").glob("*.html")),
             *sorted((ROOT / "reports").glob("*.html"))]
    pages = {path.resolve(): Page(path) for path in paths}
    errors = []
    reference_count = 0
    for path, page in pages.items():
        errors.extend(page.errors)
        for key, count in Counter(page.ids).items():
            if count > 1:
                errors.append(f"{path.name}: duplicate id #{key}")
        if page.h1 != 1 or page.main != 1 or not page.title or not page.language:
            errors.append(f"{path.name}: expected one h1/main, page title, and document language")
        for reference, line in page.references:
            url = urlsplit(reference)
            if url.scheme in ("mailto", "tel", "data"):
                continue
            if url.netloc and url.netloc.lower() != "ulteraa.github.io":
                continue
            decoded = unquote(url.path)
            target = (ROOT / decoded.lstrip("/") if decoded.startswith("/") or url.netloc
                      else path.parent / decoded if decoded else path)
            if target.is_dir():
                target /= "index.html"
            target = target.resolve()
            reference_count += 1
            if not target.is_relative_to(ROOT) or not target.is_file():
                errors.append(f"{path.name}:{line}: missing local target {reference}")
            elif url.fragment and target.suffix == ".html":
                target_page = pages.get(target) or Page(target)
                if unquote(url.fragment) not in target_page.ids:
                    errors.append(f"{path.name}:{line}: missing anchor {reference}")
    if errors:
        print("\n".join(errors))
        return 1
    print(f"PASS: {len(pages)} pages; {reference_count} local references; headings, anchors, media controls, image descriptions, and structured data.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
