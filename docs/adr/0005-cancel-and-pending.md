# Cancel and pending

- Status: Accepted
- Date: 2026-11-16
- Topic: [docs/ai.md#cancel-and-pending](../ai.md#cancel-and-pending)

## Decision

- `stream: true` server-side + `request.signal`; a disconnect cancels. Workers AI bills GPU time with no Neuron rebate, and the AI binding's inference cancel needs upstream work, so if an abort lands at about the full 768 tokens there is no Credit/FCFS refund (to be measured).
- Pending UX: see [product.md](../product.md).
