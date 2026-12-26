# Phase 18 OpenRouter migration

See [the implementation report](OPENROUTER_DEEPSEEK_IMPLEMENTATION_REPORT.md) for
architecture, setup, files changed, limits and provider evidence.

Verification on 2026-12-20: Python compile and Ruff passed; backend pytest
passed (55, 1 skipped). Frontend typecheck, seven unit tests and production
build passed in a local Node container. Live OpenRouter authentication,
generation, streaming, MiniLM indexing and two API RAG turns succeeded.
The live Chromium check of the launcher and AI Lab inspector passed.
The Linux API image build remains unverified: it pulled CUDA libraries for a
CPU-only embedding workload and exhausted the system drive during export.
Unused build cache was reclaimed. The host Python backend, pgvector container
and temporary frontend container remain available on loopback.
