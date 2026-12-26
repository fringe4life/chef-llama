# Export size

- Status: Accepted
- Date: 2026-11-18
- Topic: [docs/factory.md#decided](../factory.md#decided)

## Decision

- **Export size:** default is a redacted full-enough export (user/assistant text, tool names, short tool results). Design cap ~**80,000 tokens** (~320 KB text); above that, keep a structured summary plus friction excerpts. Do not silently ship an unredacted dump over the cap.
