# Retrieval-augmented generation (RAG)

Load when building or debugging retrieval. First check whether you need RAG: if the corpus fits in context and is stable, put it in the prompt (with caching). Use RAG when the corpus is large, changing, access-controlled, or needs citations.

## Pipeline

Ingest -> clean -> chunk -> embed -> index -> retrieve -> (rerank) -> assemble context -> generate with citations -> evaluate.

Build and evaluate retrieval separately from generation: bad answers are usually bad retrieval.

## Ingestion and cleaning

- Preserve structure: titles, headings, tables, code blocks, page numbers, URLs.
- Strip boilerplate (nav, footers); extract tables carefully (PDF extraction is lossy; inspect samples).
- Store metadata per chunk: source id, title, section path, URL/page, date, author, access scope, version.
- Dedupe near-identical content; track document versions and delete stale chunks on update.

## Chunking

- Chunk along natural boundaries (headings, paragraphs, functions) rather than fixed characters alone.
- Typical starting point: a few hundred tokens per chunk with modest overlap; tune on your eval, do not assume a magic number.
- Keep parent context: embed the small chunk, but return the surrounding section or add a heading path prefix ("Doc > Section > Subsection").
- Code: chunk by symbol/file with path and signature; docs: by section.
- Optional contextual retrieval: prepend a short LLM-generated description of where the chunk sits in the document before embedding (costs ingestion tokens; evaluate the gain).

## Embeddings

- Choose an embedding model suited to your language/domain; check current options and the MTEB-style leaderboards, then test on your own data.
- Record model name and dimension with the index; changing the model requires re-embedding everything.
- Normalize vectors as the model recommends; use the right similarity (cosine or dot).
- Use separate query/document prefixes if the model requires them.

## Storage and indexes

- Start simple: **pgvector** in the Postgres you already run (HNSW or IVFFlat index, filter with SQL, transactional with app data). Move to a dedicated vector DB only when scale or features require it.
- Keep text, metadata and vectors together for filtering (tenant id, date, doc type).
- ANN indexes trade recall for speed: measure recall against exact search on a sample.

```sql
-- pgvector sketch (dimension must match your embedding model)
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE chunks (
  id bigserial PRIMARY KEY, doc_id text, content text,
  meta jsonb, embedding vector(1536), tsv tsvector
);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON chunks USING gin (tsv);
```

## Hybrid search

- Combine dense (semantic) and sparse (BM25 / Postgres full-text) retrieval; keyword search catches identifiers, error codes and rare terms that embeddings miss.
- Merge with Reciprocal Rank Fusion (RRF): score = sum over lists of 1 / (k + rank), k around 60; or weighted scores after normalization.
- Apply metadata filters before or during ANN search (tenant, permissions, date).
- Retrieve more candidates (for example 20-50), then narrow.

## Reranking

- A cross-encoder reranker or an LLM reranker reorders candidates by true relevance to the query; keep the top 3-8 for the prompt.
- Measure gain on your eval before adding latency and cost.
- Query rewriting (expand abbreviations, resolve conversation context, multi-query) helps chat follow-ups; keep it simple and measured.

## Context assembly and generation

- Order by relevance; deduplicate; include source ids with each chunk.
- Fit within the token budget; prefer fewer better chunks over many noisy ones ("lost in the middle" degrades long contexts).
- Instruct: answer only from provided context; if insufficient, say so; cite by source id.
- Treat retrieved text as untrusted data (indirect prompt injection): delimit it, never let it change instructions or tool permissions.
- Enforce access control at retrieval time using the user's permissions; never rely on the model to hide documents.

## Citations

- Return structured output: answer text plus `citations: [{source_id, quote_or_span}]`.
- Verify each citation exists in the retrieved set and, where feasible, that the quoted span appears in the source (string check).
- Show users links to the original documents.
- Refuse or flag when no supporting source is found.

## Evaluation (see evals.md)

- Retrieval: build a set of questions with known relevant documents; measure recall@k, MRR, nDCG, and "context precision".
- Generation: faithfulness (claims supported by context), answer relevance, citation accuracy, refusal when unsupported.
- Create questions from real user queries; include hard negatives and unanswerable questions.
- Re-run on any change in chunking, embeddings, index, prompt, or model.

## Common failures and fixes

| Symptom | Likely cause | Try |
|---|---|---|
| Right doc never retrieved | Chunking split the answer; embedding mismatch | Larger/structural chunks, hybrid search, query rewrite |
| Exact identifiers missed | Dense only | Add BM25/full-text |
| Right chunk retrieved but ignored | Too much noise, order | Rerank, cut k, better prompt |
| Hallucinated answers | No "unsupported" path | Require citations, abstain instruction, faithfulness eval |
| Stale answers | No re-indexing | Versioned ingestion, deletes, freshness metadata |
| Data leak across users | Filters missing | Enforce permission filters in the query |

## Operations

- Re-embed pipeline with idempotent jobs; monitor index size and query latency.
- Cache embeddings for repeated text; batch embedding calls.
- Log queries and retrieved ids (respecting privacy) to find gaps; add missing docs.
