# AI RAG lightweight optimization report

Date: 2026-12-20 (Asia/Calcutta). Scope: active OpenRouter RAG embedding and index path. No Docker image was built.

## Architecture and dependency change

| Area | Previous | Optimized |
| --- | --- | --- |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` through Sentence Transformers/PyTorch | FastEmbed 0.10.0 with `BAAI/bge-small-en-v1.5`, ONNX Runtime 1.32.0 CPU package, explicit `CPUExecutionProvider` |
| Vectors | 384-dimensional MiniLM rows in `portfolio_rag_chunks` | 384-dimensional BGE-small rows in the same PostgreSQL/pgvector table |
| Identity | Model name only | FastEmbed version, model name, encoding method and SHA-256 of all downloaded model assets |
| Model storage | Prior Hugging Face cache on C | `backend/model-cache` on D; ignored by Git and excluded from Docker build context |
| Production image | PyTorch dependencies and model download at runtime | Locked CPU dependencies and model download in builder; copied model cache in runtime |

The existing embedding provider interface, OpenRouter free-only pricing gate, PostgreSQL usage limits, approved knowledge manifest, global assistant, AI Lab inspector, SSE transport, conversation history and source-path metadata remain in place. The index rebuild changed only rows in `portfolio_rag_chunks`; it did not drop a database, volume or unrelated table. Ingestion computes and validates vectors before its database transaction. Retrieval requires exact corpus and embedding identities, so stale vectors cannot be silently mixed.

The selected BGE-small model is FastEmbed's documented default and produces normalized 384-dimensional vectors here. The [FastEmbed 0.10.0 metadata](https://pypi.org/project/fastembed/0.10.0/) documents its CPU ONNX design and Python compatibility; the [versioned package dependencies](https://github.com/qdrant/fastembed/blob/v0.10.0/pyproject.toml) require `onnxruntime`, while the separate GPU package is not selected. The installed ONNX Runtime exposes `CPUExecutionProvider` and `AzureExecutionProvider` on this Windows machine; the adapter selects CPU.

## Removed and added dependencies

`uv.lock` was regenerated. Removed packages include `sentence-transformers`, `torch`, `transformers`, `triton`, `safetensors`, `scikit-learn`, `scipy` and the `nvidia-*` CUDA family. Added direct dependency: `fastembed==0.10.0`; added transitive runtime dependencies include `onnxruntime==1.32.0`, `flatbuffers`, `mmh3`, `protobuf`, `pillow`, `loguru` and `py-rust-stemmers`. A scan of all 72 locked package names found no `torch`, `triton`, `sentence-transformers`, `nvidia-*`, `cuda*`, `onnxruntime-gpu` or `fastembed-gpu` package. This is a lockfile and installed-provider check, not a Linux image build check.

## Measured local storage and memory

| Measurement | Before | After |
| --- | ---: | ---: |
| C free | 22.81 GB | 22.45 GB |
| D free | 153.22 GB | 153.16 GB |
| Backend `.venv` file total on D | 998.6 MB | 246.6 MB |
| New model cache on D | 0 for this BGE model | 64.07 MB; ONNX file 63.39 MB |
| Backend Python process after a live browser request | Not measured | 257.7 MB working set, 289.3 MB peak working set |

The D-drive uv cache measured 1,010.7 MB after the sync. It includes older PyTorch archive files dated before this optimization; it was preserved as requested and is not the installed runtime dependency size. The C-drive uv cache measured 56.5 MB before work. The dependency sync uninstalled obsolete packages from the backend virtual environment. No cache, Docker volume, WSL distribution, database or user file was deleted.

## Index and retrieval verification

The database initially held eight rows under the MiniLM model name. `ingest --validate-only` accepted the eight approved documents, and `ingest --rebuild` replaced them with eight BGE-small rows under one fingerprint. A query using the old MiniLM identity returned zero rows. Contact retrieval ranked the `contact` source first at cosine similarity 0.715. A skills query returned `profile`, `contact`, `skills`, `api-lab` and `realtime-lab` in its top five, with `skills` at 0.638. Warm local retrieval was 31–37 ms for the measured queries; the first query took 2,124 ms including model startup. The prior live report recorded five MiniLM hits but no per-query scores or timings. Direct before/after quality comparison is therefore limited. One “RAG lab” query ranked other lab documents first because the approved manifest has no RAG-specific document; it should not be treated as a successful semantic match.

## Live verification and limits

The real OpenRouter catalog call and free-router completion returned HTTP 200. The live API emitted `meta`, `model`, `chunk`, `sources` and `done` SSE events on two contextual turns; the inspector reported five retrieved chunks and timing data. The global launcher and AI Lab inspector passed a live Chromium flow against local API and frontend servers. On the last completed two-turn run, the first answer had zero citations and the contextual follow-up had one. An earlier two-turn run had zero citations on both turns. A direct contact question retrieved the correct `contact` source but returned the knowledge-gap fallback. A trial of `google/gemma-4-31b-it:free` returned HTTP 429. A subsequent retry returned an uncited fallback and then hit the configured daily usage limit, so no further live provider requests were made. The verifier now labels a fallback separately and fails on missing citations or stream errors. Reliable citation accuracy and useful contextual answers remain unverified with the currently available free models; this is a production blocker.

Backend: 55 tests passed, one skipped; Ruff and Python compilation passed. Frontend: TypeScript typecheck, seven unit tests and production build passed. One live Chromium assistant/inspector journey passed. Repository-wide Prettier lint reported 67 existing style failures; no frontend source was changed in this phase. The skipped backend test and provider-dependent answer quality remain limitations. The frontend mock-based unit tests are regression checks only; live verification used the real configured provider.

## Docker build preparation

The Dockerfile now installs only locked CPU dependencies and fetches the model during the builder stage, then copies the environment and model into the runtime stage. The model cache is excluded from the build context. Based on the measured 247 MB installed Windows environment, 64 MB model, slim Python stages and duplicate build layers, a Linux build is estimated to need roughly 2–4 GB of temporary Docker storage; reserve at least 5 GB of Docker data capacity in addition to the required 10 GB free on C. Linux wheel extraction, build-layer behavior and final image size have not been measured. **No Docker build was executed.** The build requires explicit owner approval and another disk check immediately before it.

## Remaining production blockers

- Obtain a free model that reliably emits grounded citations and verify contextual answer quality with real requests.
- Build and inspect the Linux image only after explicit approval; measure actual layers, runtime memory and Docker data location.
- Review current OpenRouter provider privacy and retention behavior, and production rate-limit, proxy and TLS settings.
- Complete the existing content, asset, contact and domain approvals recorded in `docs/IMPLEMENTATION_STATUS.md`.
