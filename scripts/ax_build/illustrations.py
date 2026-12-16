"""Predictable AX illustration paths under site/static/img/ax/."""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
AX_IMG = ROOT / "site" / "static" / "img" / "ax"


def ax_public_path(filename: str) -> str:
    return f"img/ax/{filename}"


def ax_file_exists(filename: str) -> bool:
    return (AX_IMG / filename).is_file()


def ana_portrait() -> tuple[str, bool]:
    return ax_public_path("ana.jpg"), ax_file_exists("ana.jpg")


def principle_image(number: str) -> tuple[str, bool]:
    """number like 2.1 -> principle-2-1.jpg"""
    n = number.replace(".", "-")
    name = f"principle-{n}.jpg"
    return ax_public_path(name), ax_file_exists(name)


def pattern_image(number: str) -> tuple[str, bool]:
    """number like 3.1 -> pattern-3-1.jpg"""
    n = number.replace(".", "-")
    name = f"pattern-{n}.jpg"
    return ax_public_path(name), ax_file_exists(name)


def pattern_image_for_slug(slug: str, pattern_number: str) -> tuple[str, bool]:
    return pattern_image(pattern_number)


def hero_illustration() -> tuple[str, bool]:
    """Landing hero: Ana portrait until a dedicated hero asset exists."""
    return ana_portrait()