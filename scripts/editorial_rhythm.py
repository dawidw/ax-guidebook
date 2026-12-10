"""Editorial spacing + typography helpers for narrative pages."""
from __future__ import annotations

import html as html_lib
import re
from typing import Any

DISPLAY_MAX_WORDS = 14
MEDIUM_MAX_WORDS = 24

TREATMENTS = (
    "default",
    "tone",
    "offset",
    "narrow",
    "hero",
    "figure",
    "light",
)


def _plain_words(text: str) -> list[str]:
    t = re.sub(r"\*\*([^*]+)\*\*", r"\1", text or "")
    t = re.sub(r"[*_`]", "", t)
    return [w for w in re.split(r"\s+", t.strip()) if w]


def word_count(text: str) -> int:
    return len(_plain_words(text))


def statement_size_class(text: str) -> str:
    n = word_count(text)
    if n <= DISPLAY_MAX_WORDS:
        return "display"
    if n <= MEDIUM_MAX_WORDS:
        return "medium"
    return "lead"


def statement_two_tone_html(text: str, md_inline_fn) -> str:
    """Grey lead-in + white emphasis; keep spaces before/after **markers**."""
    if "**" not in text:
        return md_inline_fn(text.strip())
    parts = re.split(r"\*\*([^*]+)\*\*", text)
    out: list[str] = []
    last_ix = len(parts) - 1
    for i, part in enumerate(parts):
        if not part and i not in (0, last_ix):
            continue
        if i == 0:
            part = part.lstrip("\n\r\t ")
        if i == last_ix:
            part = part.rstrip("\n\r\t ")
        if i % 2 == 1:
            inner = part.strip()
            if not inner:
                continue
            chunk = md_inline_fn(inner)
            out.append(f'<span class="editorial-tone-em">{chunk}</span>')
        else:
            if not part:
                continue
            chunk = md_inline_fn(part)
            if not chunk:
                continue
            out.append(f'<span class="editorial-tone-rest">{chunk}</span>')
    return "".join(out)


_WORD_GLUE_RE = re.compile(
    r'<span class="editorial-tone-rest">([^<]*)</span><span class="editorial-tone-em">',
)


def two_tone_spacing_errors(html: str, *, source: str = "") -> list[str]:
    """Detect missing space between tone-rest and tone-em (e.g. belegible)."""
    errors: list[str] = []
    prefix = f"{source}: " if source else ""
    for m in _WORD_GLUE_RE.finditer(html):
        tail = html_lib.unescape(m.group(1))
        if tail and tail[-1].isalnum():
            errors.append(f"{prefix}two-tone missing space before emphasis ({tail[-12:]!r}…)")
    em_rest = re.compile(
        r'<span class="editorial-tone-em">([^<]*)</span><span class="editorial-tone-rest">([^<]*)',
    )
    for m in em_rest.finditer(html):
        em_tail = html_lib.unescape(m.group(1))
        rest_head = html_lib.unescape(m.group(2))
        if em_tail and rest_head and em_tail[-1].isalnum() and rest_head[0].isalnum():
            errors.append(f"{prefix}two-tone missing space after emphasis")
    return errors


def selfcheck_two_tone_renderer() -> list[str]:
    errors: list[str] = []

    def plain(html: str) -> str:
        t = re.sub(r"<[^>]+>", "", html)
        return html_lib.unescape(t)

    cases = [
        ("People need agents to be **legible**.", "be legible"),
        ('Closer to **briefing** a colleague', "to briefing a"),
    ]
    for raw, needle in cases:
        html = statement_two_tone_html(raw, lambda s: s)
        flat = plain(html)
        if needle not in flat:
            errors.append(f"two-tone selfcheck: {needle!r} not in {flat!r}")
        errors.extend(two_tone_spacing_errors(html, source="selfcheck"))
    return errors


FIGURE_RE = re.compile(
    r"(?P<num>\b\d+(?:\s+of\s+\d+)?\b|\b\d+\s+duplicates?\b|\b\d+\s+accounts?\b|\b\d+\s+emails?\b|\b\d+\s+changes?\b|\b\d+\s+steps?\b|\b\d+\s+lookups?\b)",
    re.I,
)


def statement_figure_html(text: str, md_inline_fn) -> tuple[str, bool]:
    m = FIGURE_RE.search(text)
    if not m:
        return md_inline_fn(text.strip()), False
    before = text[: m.start()].strip()
    after = text[m.end() :].strip()
    num = m.group("num")
    cap = (before + " " + after).strip() or text.replace(num, "").strip()
    cap_html = md_inline_fn(cap) if cap else ""
    return (
        f'<span class="editorial-figure-wrap">'
        f'<span class="editorial-figure-num" aria-hidden="true">{num}</span>'
        f'<span class="editorial-figure-caption">{cap_html}</span>'
        f"</span>",
        True,
    )


def pick_treatment(beat_index: int, size: str, text: str, prev: str | None) -> str:
    pool = list(TREATMENTS)
    if size != "display":
        pool = [t for t in pool if t not in ("hero", "figure", "default")]
    if "**" not in text:
        pool = [t for t in pool if t != "tone"]
    if not FIGURE_RE.search(text):
        pool = [t for t in pool if t != "figure"]
    if size == "lead":
        pool = [t for t in pool if t in ("light", "narrow", "offset", "tone")]
    if not pool:
        pool = ["light" if size == "lead" else "default"]
    choice = pool[beat_index % len(pool)]
    if prev and choice == prev and len(pool) > 1:
        choice = pool[(beat_index + 1) % len(pool)]
    return choice


def statement_modifier_classes(
    size: str, treatment: str, *, display_slot: bool
) -> str:
    mods = [f"editorial-statement--{size}"]
    if display_slot and size == "display":
        mods.append("editorial-statement--display")
    if treatment and treatment != "default":
        mods.append(f"editorial-statement--{treatment}")
    if size == "lead":
        mods.append("editorial-statement--weight-light")
    elif size == "display":
        mods.append("editorial-statement--weight-medium")
    return " ".join(mods)


def enrich_sections_editorial(sections: list[dict[str, Any]], md_inline_fn) -> None:
    beat_ix = 0
    prev_treatment: str | None = None
    last_display = False

    for sec in sections:
        stype = sec.get("type")
        if stype == "beat":
            raw = (sec.get("statement") or "").strip()
            if raw:
                size = statement_size_class(raw)
                if size == "display" and last_display:
                    size = "medium"
                treatment = pick_treatment(beat_ix, size, raw, prev_treatment)
                prev_treatment = treatment

                html = ""
                used_figure = False
                if treatment == "figure":
                    html, used_figure = statement_figure_html(raw, md_inline_fn)
                elif treatment == "tone" or "**" in raw:
                    html = statement_two_tone_html(raw, md_inline_fn)
                else:
                    html = md_inline_fn(raw)

                display_slot = size == "display"
                sec["statement_html"] = html
                sec["statement_modifiers"] = statement_modifier_classes(
                    size, treatment if not used_figure else "figure", display_slot=display_slot
                )
                sec["statement_is_display"] = display_slot
                last_display = display_slot
            else:
                sec.pop("statement_is_display", None)
                last_display = False
            if sec.get("time") and sec.get("scene_rule"):
                sec["time_class"] = "editorial-time--hang"
            beat_ix += 1
        elif stype == "demo":
            intro = (sec.get("intro_statement") or "").strip()
            if intro:
                size = statement_size_class(intro)
                size = "lead" if size == "display" or last_display else size
                sec["intro_statement_html"] = md_inline_fn(intro)
                sec["intro_statement_modifiers"] = statement_modifier_classes(
                    size, "default", display_slot=False
                )
                sec.pop("intro_statement", None)
            last_display = False
        else:
            last_display = False