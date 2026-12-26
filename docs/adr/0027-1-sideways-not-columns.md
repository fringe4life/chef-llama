# 1. Sideways, not columns

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/chart.md#1-sideways-not-columns](../chart.md#1-sideways-not-columns)

## Decision

**The usage chart is sideways CSS bars**: rows, one per bucket, with no chart library. An earlier design ("CSS marks + popover, no chart library") lost three premises: the popover, the always-visible table of exact numbers, and the column chart. Background and the rejected paths were in the research note `2026-11-06-bucket-composition-states.md` (not in this repo). Kombai canvas references, all in `.kombai/canvas/chart.canvas`: `var_rail_collect_1107` (final form, 390 and 720), `var_narrow_place_1107` (value placement comparison), `var_markcount_1107` (mark-count arithmetic), `var_bucketstates_1106` (state matrix).

The chart is a list of rows, one per bucket, each row carrying the current period and the previous period as two bars on a shared scale. There is no column form.

A paired column slot needs two 24 px marks plus the gap, so the floor is **56 px per bucket**:

| Range | Buckets | Marks | Minimum width | 356 px phone | 560 px panel |
|---|---:|---:|---|---|---|
| Month | 4 | 8 | 224 px | fits | fits |
| Week | 7 | 14 | 392 px | does not fit | fits, nothing spare |
| Year | 12 | 24 | 672 px | no | no |

Horizontal scroll is not an escape: it hides the comparison pair behind a gesture, fights the page's own vertical scroll, and makes a pairwise comparison depend on scroll position. Rows have no width floor — bucket count becomes row count on an axis the page already scrolls. A second, independent reason: **the column form cannot label the ghost at all**, because the label band has one position per bucket and a slot holds two marks.

Cost accepted: a column chart shows the year's silhouette at a glance and a row list does not. If that silhouette is a real job it is a separate range-level summary, not a second orientation of this chart.
