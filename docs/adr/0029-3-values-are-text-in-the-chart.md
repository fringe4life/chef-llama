# 3. Values are text in the chart

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/chart.md#3-values-are-text-in-the-chart](../chart.md#3-values-are-text-in-the-chart)

## Decision

Every funding count for every period is a **real text node** — not a tooltip, not a table, not generated content.

Each value is **its own grid item**: `<span class="v">{n}<i>{free|paid}</i></span>`. That is what lets one set of four numbers sit under two bars at narrow width and collect into a rail at wide width; a single wrapper cannot be in two places, and duplicating the values into a second block would put the same number in the DOM twice.

**Narrow (below the rail threshold):** each pair sits under its own bar, gathered at the bar's origin, words inline — `1 free` then `8 paid`. No Now/Prev headings, because position already says whose the values are.

**Wide:** all four collect into a rail at the right, with `free` / `paid` as row labels and `Now` / `Prev` as column headings; the words drop out of the values. The headings earn their place only here, because the values have left the bars' rows.

Placement decisions, with the numbers behind them:

| Placement | Verdict |
|---|---|
| Gathered at the bar's origin | **Chosen.** One fixed block, same x on every row; adjacent numbers compare with each other as well as down the list; stable at any bucket size. |
| Spread to the row edges | Rejected. Forms two columns, but 250 px apart on a phone, and the right-hand value sits at the row edge, asserting an attachment to the bar's end that is false on every row. |
| Tied to the bar's own end | Rejected. The strongest reading when it fits — `8 paid` lands under the credit segment's end — but the pair needs ~82 px of unbreakable text, so a bucket must reach ~27% of the axis to host its own labels. Below that it degenerates into the gathered form, which makes the position of a number a function of its own value. That is a conditional, not a placement. |
