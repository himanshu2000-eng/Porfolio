"""Fail-closed free pricing and Gemini-independent configuration."""

from app.core.config import Settings
from app.rag.openrouter import is_free


def test_free_pricing_requires_all_charges() -> None:
    assert is_free({"pricing": {"prompt": "0", "completion": "0", "request": "0"}})
    assert not is_free({"pricing": {"prompt": "0", "completion": "0"}})
    assert is_free({"id": "openrouter/free", "pricing": {"prompt": "0", "completion": "0"}})
    assert not is_free({"pricing": {"prompt": "0", "completion": "0.1", "request": "0"}})


def test_openrouter_does_not_require_gemini() -> None:
    settings = Settings(
        _env_file=None,
        llm_provider="openrouter",
        openrouter_api_key="test",
        openrouter_model="deepseek/example",
        gemini_api_key=None,
        gemini_model=None,
    )
    assert settings.llm_provider == "openrouter"
