"""Small, non-executing HTML fragment checks for review_ui."""
from __future__ import annotations

import re
from dataclasses import dataclass
from html.parser import HTMLParser
from typing import Any

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param",
        "source", "track", "wbr"}
IGNORED = {"script", "style", "template"}


@dataclass
class Element:
    tag: str
    attrs: dict[str, str]
    line: int
    label: Element | None = None
    content: bool = False
    ignored: bool = False

    def report(self, issues: list, code: str, evidence: str, fix: str, severity: str = "error") -> None:
        target = self.tag + ("#" + self.attrs["id"] if self.attrs.get("id") else "")
        issues.append({"source": "html", "line": self.line, "target": target[:100], "code": code,
                       "evidence": evidence, "fix": fix, "severity": severity})


class Fragment(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.elements: list[Element] = []
        self.stack: list[Element] = []
        self.ids: dict[str, Element] = {}
        self.duplicates: list[tuple[Element, int]] = []
        self.truncated = False

    def handle_starttag(self, tag, attrs):
        if len(self.elements) >= 500 or len(self.stack) >= 500:
            self.truncated = True
            return
        if self.truncated:
            return
        attr = {name: value or "" for name, value in attrs}
        el = Element(tag, attr, self.getpos()[0])
        parent = self.stack[-1] if self.stack else None
        el.ignored = tag in IGNORED or "hidden" in attr or "inert" in attr or bool(parent and parent.ignored)
        if tag not in VOID:
            self.stack.append(el)
        if el.ignored:
            return
        if parent:
            el.label = parent if parent.tag == "label" else parent.label
            if attr.get("aria-hidden") != "true" and (attr.get("alt") or attr.get("aria-label")):
                parent.content = True
        self.elements.append(el)
        if attr.get("id"):
            first = self.ids.setdefault(attr["id"], el)
            if first is not el:
                self.duplicates.append((el, first.line))

    def handle_data(self, data):
        if self.stack and data.strip():
            self.stack[-1].content = True

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i].tag == tag:
                while len(self.stack) > i:
                    self._finish()
                break

    def _finish(self):
        el = self.stack.pop()
        if (self.stack and not el.ignored and el.attrs.get("aria-hidden") != "true"
                and el.tag not in {"select", "textarea"} and el.content):
            self.stack[-1].content = True

    def audit(self, html: str, issues: list[dict[str, Any]], warnings: list[str]) -> int:
        self.feed(html)
        self.close()
        while self.stack:
            self._finish()
        if self.truncated:
            warnings.append("Stopped at the element limit. Review a smaller fragment for full coverage.")
        for el, line in self.duplicates:
            el.report(issues, "duplicate-id", f"ID already used on line {line}.",
                      "Give each instance a unique ID and update label and ARIA references.")
        labels = {el.attrs["for"] for el in self.elements
                  if el.tag == "label" and el.attrs.get("for") and el.content}
        heading = 0
        for el in self.elements:
            a, tag = el.attrs, el.tag
            kind = a.get("type", "").lower()
            if tag == "input" and kind == "hidden":
                continue
            refs = a.get("aria-labelledby", "").split()
            named = (a.get("aria-label", "").strip() or a.get("title", "").strip() or
                     any(k in self.ids and self.ids[k].content for k in refs))
            if any(k not in self.ids for k in refs):
                el.report(issues, "label-reference", "Label target missing in this fragment.",
                          "Verify the referenced ID exists in the rendered document.", "review")
            if (tag == "img" and "alt" not in a and a.get("aria-hidden") != "true"
                    and a.get("role") not in {"none", "presentation"}):
                el.report(issues, "image-alt", "Image has no alt attribute.",
                          'Describe its purpose or use alt="" for a decorative image.', "review")
            if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
                level = int(tag[1])
                if heading and level > heading + 1:
                    el.report(issues, "heading-order", f"Heading jumps from h{heading} to {tag}.",
                              "Use the next heading level and style it independently.", "review")
                heading = level
            if tag in {"div", "span"} and "onclick" in a and "tabindex" not in a:
                el.report(issues, "keyboard-action", "Click handler on a non-focusable element.",
                          "Use a native button for an action or a link for navigation.")
            if re.fullmatch(r"\+?0*[1-9]\d*", a.get("tabindex", "").strip()):
                el.report(issues, "tab-order", "Positive tabindex changes focus order.",
                          "Arrange controls in reading order and remove the positive tabindex.", "review")
            if named or refs:
                continue
            action = tag == "button" or (tag == "a" and "href" in a) or a.get("role") in {"button", "link"}
            if action and not el.content:
                el.report(issues, "action-name", "No visible text or name found.",
                          "Give the control a visible action label or aria-label for an icon-only control.")
            if tag in {"input", "select", "textarea"}:
                if tag == "input" and (kind in {"reset", "submit"} or
                                      (kind == "button" and a.get("value", "").strip()) or
                                      (kind == "image" and a.get("alt", "").strip())):
                    continue
                if a.get("id") not in labels and not (el.label and el.label.content):
                    el.report(issues, "field-label", "No associated label found in the fragment.",
                              "Add a visible label with for matching the field ID, or wrap the field in a label.")
        return len(self.elements)
