# FRT Worlds research and architecture decisions

The integrated baseline is main `83644ac`. The new branch starts from the question-first redesign `d17f5f1`, which contains main. The earlier Vite learning application at `2e2a2b0`, the communication release at `d59724a`, and the all-horizon development at `9d2c60a` inform the implementation and retain their own histories. The [integration review](INTEGRATION-REVIEW.md) distinguishes Lean-checked AH01 from the exact, tested Python reference for AH02–AH04.

## Research into play

| Source and setting | Design implication and limit |
|---|---|
| Habgood and Ainsworth (2011), studies of intrinsic integration of learning content in an educational game. [Article](https://doi.org/10.1080/10508406.2010.508029) | Make the information channel itself the mechanic. Sending an ordinary signal, then using an independent sensor, should change the available evidence directly. Effects from a different game or learning domain do not establish transfer in FRT Worlds. |
| Podolefsky, Moore, and Perkins (2013 preprint), implicit scaffolding in exploratory simulations. [Preprint](https://arxiv.org/abs/1306.6544) | Start with a playable setup, visible affordances and a specific first action; reveal assumptions when the player asks. |
| Kim, Reinecke, and Hullman (2017), prediction and graphical feedback experiments. [Paper](https://idl.uw.edu/papers/explaining-the-gap) | Offer an optional prediction, show the actual trace, then use a transfer question in a new context. Prediction should create no progression gate. |
| National Research Council (2011), synthesis of game and simulation science learning. [Chapter](https://www.nationalacademies.org/read/13078/chapter/4) | Design around explanations and transfer, and evaluate them explicitly. Treat engagement and learning as separate outcomes. |
| Grimm et al. (2020), ODD protocol. [Article](https://doi.org/10.18564/jasss.4259) | Record entities, update order, scale, initialization, observations, and validation assumptions beside the scenario. |
| NetLogo and BehaviorSpace, official references. [NetLogo](https://docs.netlogo.org/) · [BehaviorSpace](https://docs.netlogo.org/behaviorspace.html) | Separate ticks from playback, generate seeded replicas, archive parameters and specify the sweep denominator. |
| Nicky Case and other explorable explanations. [The Evolution of Trust](https://ncase.me/trust/) · [Parable of the Polygons](https://ncase.me/polygons/) · [Explorable Explanations](https://explorabl.es/) · [PhET](https://phet.colorado.edu/) | Make a small world readable at a glance. Change one assumption while preserving context. Use original interface, diagrams and scenarios. |

## Browser technology

Use the existing project’s pinned TypeScript and Vite toolchain for a second application alongside the evidence lab. Typed, pure state transitions and an explicit deterministic random stream support replay without browser APIs. At the initial scale, SVG event paths and HTML agent buttons provide resolution-independent drawing, labels, a semantic focus order and CSS theming. Drawings of agents use original geometric marks. A game engine would add rendering and scheduling abstractions we currently implement with a few functions. Canvas, PixiJS, and Phaser remain options after a population-size benchmark. Web Workers are reserved for workloads beyond the bounded laboratory cap. [Vite](https://vite.dev/guide/) · [TypeScript](https://www.typescriptlang.org/docs/) · [PixiJS](https://pixijs.com/) · [Phaser](https://docs.phaser.io/) · [Web Workers](https://html.spec.whatwg.org/multipage/workers.html) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

The renderer describes public events through a single projection for both rivals. Colors identify agents, never mechanisms or hidden states. A public export omits seed, unobserved state and replay diagnostics. A deliberately labeled researcher export contains the inputs required for replication. Ordinary and calibrated observations are separate, as are opting out and merely having a particular preference.
