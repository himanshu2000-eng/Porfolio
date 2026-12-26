"""Owner-run minimal live model check; never prints the API key."""

import argparse
import asyncio
import os

from dotenv import dotenv_values
from google import genai
from google.genai import errors

from app.core.config import get_settings
from app.rag.gemini import GeminiError, GeminiProvider


async def main() -> None:
    parser = argparse.ArgumentParser(description="Verify Gemini access without printing the key")
    parser.add_argument("--list-models", action="store_true")
    args = parser.parse_args()
    if args.list_models:
        key = (
            os.getenv("GEMINI_API_KEY")
            or dotenv_values(".env").get("GEMINI_API_KEY")
            or dotenv_values("../.env").get("GEMINI_API_KEY")
        )
        if not key:
            raise SystemExit("Set GEMINI_API_KEY in the backend environment")
        client = genai.Client(api_key=key)
        try:
            pager = await client.aio.models.list()
            listed: list[tuple[str, list[str]]] = []
            async for model in pager:
                name = str(model.name or "").removeprefix("models/")
                actions = sorted(str(action) for action in model.supported_actions or [])
                listed.append((name, actions))
            for name, actions in sorted(listed):
                print(f"{name}\t{','.join(actions) or 'methods unspecified'}")
            print(f"Total models returned: {len(listed)}")
        except errors.APIError as error:
            detail = (str(getattr(error, "message", "")) + " " + str(error)).casefold()
            status = (
                "api_disabled"
                if ("has not been used" in detail or "it is disabled" in detail)
                else "access_denied"
                if getattr(error, "code", 0) == 403
                else "provider_error"
            )
            raise SystemExit(
                f"Could not list Gemini models (HTTP {getattr(error, 'code', 'unknown')}, {status})"
            ) from None
        except Exception:
            raise SystemExit("Could not list Gemini models (network or SDK error)") from None
        finally:
            await client.aio.aclose()
        return
    settings = get_settings()
    if not settings.gemini_api_key or not settings.gemini_model:
        raise SystemExit("Set GEMINI_API_KEY and GEMINI_MODEL in the backend environment")
    provider = GeminiProvider(settings)
    try:
        await provider.verify()
        print(
            "Gemini generation and 256-dimensional embedding succeeded: "
            f"{settings.gemini_model} / {provider.model}"
        )
    except GeminiError as error:
        raise SystemExit(f"Gemini verification failed: {error.kind}") from None
    except Exception:
        raise SystemExit("Gemini verification failed: network or SDK error") from None
    finally:
        await provider.close()


if __name__ == "__main__":
    asyncio.run(main())
