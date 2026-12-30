"""Try the app without an API key. Every photo returns the same sample menu.

Run from backend/:  .venv/bin/uvicorn tests.fake_server:app --port 8000
"""

from app.main import app, get_translator
from tests.fakes import FakeTranslator

app.dependency_overrides[get_translator] = FakeTranslator
