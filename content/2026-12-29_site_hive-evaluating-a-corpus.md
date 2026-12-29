# Hive Intelligence: evaluating a corpus with run_eval and eval-deep

- **Source:** https://hive.voyagerforge.dev/docs/guides/evaluating-a-corpus/
- **Published:** 2026-12-29 (date read; the site gives no date for this text)
- **Type:** site

## Summary

The evaluating-a-corpus guide describes two offline harnesses that stay off the live serving path. The single-turn run_eval measures card selection and grounding, and eval-deep grades multi-turn conversations against verbatim raw source records. On 2026-09-06 the single-turn judge's reference changed from expected cards only to expected cards plus the cards the answerer saw, so scores from before that date are not comparable with later ones, and the guide says to identify a scoring contract by engine revision, not report date. eval-deep halts at a spend cap that defaults to ten US dollars and allows eight tool calls per turn by default. A run where a model returns an empty reply exits with an error rather than recording a zero score.
