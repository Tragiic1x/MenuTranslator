"""The app's language menu and the back end's allowed list must match."""

import re
from pathlib import Path
from typing import get_args

from app.schemas import Language

LANGUAGES_JS = Path(__file__).parents[2] / "frontend" / "src" / "languages.js"


def test_front_end_and_back_end_languages_match():
    names = re.findall(r'name: "([^"]+)"', LANGUAGES_JS.read_text(encoding="utf-8"))
    assert len(names) == len(set(names))
    assert set(names) == set(get_args(Language))
