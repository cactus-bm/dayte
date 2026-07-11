"""Tests for the dayte placeholder package."""

import re
from pathlib import Path


def test_import_and_version():
    import dayte

    assert dayte.__version__ == "0.0.1.dev0"


def test_version_matches_pyproject():
    import dayte

    pyproject = Path(__file__).resolve().parents[1] / "pyproject.toml"
    match = re.search(r'^version = "([^"]+)"$', pyproject.read_text(), re.MULTILINE)
    assert match is not None
    assert match.group(1) == dayte.__version__
