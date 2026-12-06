# FRT Worlds architecture

The application lives in `worlds/`. Vite builds it and the retained static evidence experiments. It uses no server-side service, accounts, or analytics.

| Layer | Implemented responsibility |
|---|---|
| Formal sources | The existing Lean library and registry define conditional results and their scope. |
| Reference | The Python AH04 pair, certificate checker and finite-horizon search generate exact comparison fixtures. |
| Models | `models.ts` and `circle.ts` implement the specific small models. Actions have explicit availability checks. |
| Runtime | `runtime.ts` appends one frame per action and tracks branches by immutable prefixes. It retains a PRNG state in each frame, so branch replay is independent of animation, timers and rendering. |
| Projection | The observer and agent renderers receive projected cards. The inspector receives fields permitted by the selected perspective. The observer export is constructed from projected cards. |
| Presentation | `view.ts` constructs accessible control groups, SVG paths and DOM tokens; `app.ts` owns routing, rendering and timers. |
| Analysis | `statistics.ts` implements BigInt rational trace probabilities and a specialized optimal-TV calculation for AH04. Seeded runs remain a separate statistic. |

The runtime uses a 32-bit xorshift stream with rejection before taking residues. Zero maps to a fixed nonzero state. A common uniform draw is applied to both rivals' Bernoulli report thresholds, so equal laws in an ordinary step produce equal displayed observations. That coupling is a presentation and comparative experiment design; the mathematical TV calculation uses marginal laws. The workshop consumes separate draws for local availability and exploration. Recipient memories receive the activity that was actually performed. The optional reciprocal rule adopts that public activity, leaving the partner’s private preference undisclosed.

Each scenario has versioned typed configuration, verified bounds on input shape and action count, and a fixed observation construction. A researcher export contains the version, config, and active script. An observer export contains public cards and no hidden state or seed. No raw text, participant data, or real-life predictions enter the interface. The privacy property here is epistemic presentation in a local simulation. Browser developer tools can access the fictional model.

Caps are 120 turns, 12 branches, 128 replicas, and horizon eight for the specialized exact model. A compatible researcher import replays up to the specified turn cap. ASCII and Unicode user input is escaped when interpolated into HTML and unsupported schema values are rejected.
