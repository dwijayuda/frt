# Synthetic reasoning interface

The optional reference interface uses structured JSON and evaluates only explicitly supplied local models. The Python API is `engine.analyze(request)`. The equivalent CLI reads one UTF-8 request from standard input and writes one JSON response. It uses the Python standard library.

```json
{
  "version": 1,
  "mode": "synthetic",
  "operation": "response_claim",
  "data": {
    "sent": true,
    "reply_chosen": true,
    "evidence": "delayed",
    "query": "initialAttraction"
  }
}
```

Pass the request to `python -m engine`. In this example the result has `compatible_count: 9` and `verdict: "ambiguous"`. The count is a finite set size. Requests outside schema version 1 produce a structured error and exit status 2. The CLI reads no more than 64 KiB. Runtime use of this entry point writes only to standard output and does not require network or file access.

| Operation | Exact data fields | Result |
|---|---|---|
| `response_claim` | Boolean `sent`, Boolean `reply_chosen`, `evidence` in `none, delayed, prompt`, and `query` in `initialAttraction, readiness, inclination` | Claim verdict relative to the explicit sixteen-state teaching model and count of compatible candidates. Empty cells are inconsistent. Opposing candidates yield ambiguity. |
| `response_explanation` | The same fields as `response_claim` | The same verdict and count with `model` set to `finite_response`. The reply evidence appears under `observed`, supplied assumptions under `conditions`, and one compatible hypothetical `state` under `witnesses` for each possible Boolean `claim_value`. |
| `graph` | Unique visible indices in `visible`. `links` with `parent, child, kind`, where kind is `reply, clarification, repair`. | Visible chronological links. Hidden links leave no count or placeholder. |
| `provenance` | Unique source IDs in `roster`. `copies` with `source, channel, bit`. Channel is `text` or `inPerson`; bit is Boolean. | Origin flags, missing and conflicting sources, and conditional integer masses under a prior with equal weights and 3:1 likelihoods. Missing all evidence or a conflicting source yields abstention. |
| `scheduling` | Aligned Boolean `active` and natural `credits` lists, ordered `offers` of `left, right, window`, and `grants` of `agent, left, right, window`. | Accepted task pairs and exact remaining credits, given the execution snapshot and queue order. Endpoints, not other agents, supply each grant. |

Unknown fields, duplicate JSON keys, unregistered source identifiers, out-of-range indices and unconstrained textual content are rejected. Task indices are local naturals, not person identifiers. The interface accepts neither contact information nor real conversation text. It has no transport service, data store, language-model translation, or authority to execute a proposed human action.

Run the example above with `response_explanation` to see two candidate states for the same delayed reply. One state has attraction and the other has friendliness without attraction. In both, the supplied choice is to reply and the model's readiness condition fails. When the model and supplied inputs rule out every state, the result is `inconsistent` and the witness list is empty. Witnesses are examples of compatible assignments in deterministic enumeration order. State counts carry no probability or information about an actual person's feelings. [Communication model and scope](../research/COMMUNICATION.md)

Lean establishes properties of the mathematical functions. Independent implementations are compared on finite fixtures. The interface's handling of invalid inputs, ambiguity, conflicts, scope and withdrawal is tested locally and in CI. The browser workbench uses an independent JavaScript implementation. These checks define the scope of the reference interface rather than certify general deployment safety.
