"""Sanitized operator checks. Run with python -m app.rag.verify_openrouter."""

import argparse
import asyncio

from app.core.config import get_settings
from app.rag.openrouter import OpenRouterError, OpenRouterProvider, is_free
from app.rag.pipeline import Chunk, Hit


async def verify(generate: bool, stream: bool, list_free: bool) -> None:
    settings = get_settings()
    print("Provider: openrouter")
    print(f"Selected model: {settings.openrouter_model or 'unconfigured'}")
    if not settings.openrouter_api_key:
        print("Authentication: pending (OPENROUTER_API_KEY missing)")
        return
    try:
        provider = OpenRouterProvider(settings)
        try:
            models = await provider.models()
            print("Authentication: succeeded")
            deepseek = [item for item in models if str(item.get("id", "")).startswith("deepseek/")]
            for item in deepseek:
                price = item.get("pricing", {})
                print(
                    f"{item['id']} context={item.get('context_length', 'unknown')} "
                    f"input={price.get('prompt', 'unknown')} "
                    f"output={price.get('completion', 'unknown')} free={is_free(item)} "
                    f"inputs={item.get('architecture', {}).get('input_modalities', 'unknown')} "
                    f"outputs={item.get('architecture', {}).get('output_modalities', 'unknown')}"
                )
            selected = next(
                (item for item in models if item.get("id") == provider.chat_model), None
            )
            if selected:
                print(f"Selected model pricing: {selected.get('pricing', {})}")
            if list_free:
                free_ids = (
                    str(item.get("id"))
                    for item in models
                    if is_free(item)
                    and "text" in item.get("architecture", {}).get("output_modalities", [])
                )
                print("Free text models: " + ", ".join(free_ids))
            chosen = await provider.verify_model()
            print(f"Selected model: verified ({chosen['id']})")
            if generate:
                response = await provider.client.post(
                    "chat/completions",
                    json={
                        "model": provider.chat_model,
                        "messages": [{"role": "user", "content": "Reply with OK."}],
                        "max_tokens": 8,
                        "provider": {
                            "allow_fallbacks": False,
                            **(
                                {"max_price": {"prompt": 0, "completion": 0}}
                                if settings.openrouter_free_only
                                else {}
                            ),
                        },
                    },
                )
                provider._check(response)
                print("Generation: succeeded")
            if stream:
                saw_text = False
                async for kind, value in provider.stream_answer(
                    "What is the approved skill?",
                    [
                        Hit(
                            Chunk(
                                "check",
                                "check",
                                "Verification",
                                "/",
                                "Python is an approved skill.",
                            ),
                            1.0,
                        )
                    ],
                    [],
                ):
                    if kind == "text" and value:
                        saw_text = True
                print(f"Streaming: {'succeeded' if saw_text else 'failed (no text)'}")
        finally:
            await provider.close()
    except OpenRouterError as error:
        print(f"Verification failed: {error.kind}")
        raise SystemExit(1) from None


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--generate", action="store_true")
    parser.add_argument("--stream", action="store_true")
    parser.add_argument("--list-free", action="store_true")
    args = parser.parse_args()
    asyncio.run(verify(args.generate, args.stream, args.list_free))


if __name__ == "__main__":
    main()
