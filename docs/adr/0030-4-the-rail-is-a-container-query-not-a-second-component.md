# 4. The rail is a container query, not a second component

- Status: Accepted
- Date: 2026-11-17
- Topic: [docs/chart.md#4-the-rail-is-a-container-query-not-a-second-component](../chart.md#4-the-rail-is-a-container-query-not-a-second-component)

## Decision

Same markup at both widths; the only difference is `grid-template-areas`. `container-type: inline-size` goes on the card (an element cannot query its own inline size), and the threshold is a **content-box** width, not a viewport width — the same chart in a sidebar and full-width must not share a breakpoint.

```css
.lane{                                    /* narrow */
  grid-template-columns:24px minmax(0,1fr) auto;
  grid-template-areas:
    "head head head"
    "tagN now  now"
    ".    fN   pN"
    "tagP prev prev"
    ".    fP   pP";
}

@container (min-width:560px){             /* rail */
  .lane{
    grid-template-columns:24px minmax(0,1fr) 1.9em 2.5em 2.5em;
    grid-template-areas:
      "head  head  hk    hnow  hprev"
      "tagN  now   kfree fN    fP"
      "tagP  prev  kpaid pN    pP";
  }
}
```

No `display` toggles beyond the rail's own labels. No `data-form`, no `data-timeline`: the form follows the container, and the window name cannot carry the mark count anyway (a year is 12 marks now, 24 once prior-year data exists).
