"""Public profile integrations with fixed upstream targets."""

from fastapi import APIRouter

from app.services.github_public import github_cache

router = APIRouter(prefix="/integrations", tags=["integrations"])


@router.get("/github")
def github_public() -> dict[str, object]:
    return github_cache.snapshot()
