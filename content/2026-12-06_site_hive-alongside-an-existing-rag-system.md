# Using Hive Alongside an Existing RAG System

- **Source:** https://hive.voyagerforge.dev/docs/guides/alongside-rag/
- **Published:** 2026-12-06
- **Type:** site

## Summary

This guide argues that an underperforming RAG system usually does not need replacing, because the failing part is rarely the part people would replace. It reports a measured baseline in which adding a reranker did not improve hit rate: the gap was recall, not ranking, and the documents that could not be reached were mostly spreadsheets, slide decks, tables and image-heavy PDFs. It names four ways a corpus goes into an index badly (accidental chunk boundaries, boilerplate, duplicates, badly converted structured formats) and then states plainly what Hive does not do: it has no embedding model, no vector store and no similarity search.

## In his words (short phrases)

- "you do not have to replace it"
- "Most of the time the problem is not the part you would replace."
- "The reranker reorders what was already retrieved. It cannot reach what was not."
- "the gap is recall, not ranking"
- "One measurement on one corpus is not a law of nature."
- "almost always worth an afternoon"
- "Stated plainly so nobody wires it in expecting the wrong thing."
