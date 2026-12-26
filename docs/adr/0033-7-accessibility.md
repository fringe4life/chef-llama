# 7. Accessibility

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/chart.md#7-accessibility](../chart.md#7-accessibility)

## Decision

- The plot is a `<figure>`; the marks are `aria-hidden` decoration, and a `<figcaption>` carries the period.
- **The values are the accessible content**, because they are text — this replaces the "table as the SC 1.1.1 equivalent" arrangement. Two paths to one number was the redundancy cost of keeping both.
- Each bucket is a list item: the date, then the figures as text. No per-bucket control, so no tab stops inside the chart and no SC 2.5.8 question for marks.
- The funding split is stated in words (`free` / `paid`), so colour is never the only carrier.
