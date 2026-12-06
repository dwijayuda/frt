# Playground design and verification

The lessons use a prediction, observation and explanation sequence. Replay and branching keep the displayed history coupled to the engine state. Contextual proof and assumption panels let the user check why an observation supports an inference. The public report log and the researcher view are separately selectable. The Sandbox supports refusal and exit as outcomes.

Design precedents include [The Evolution of Trust](https://ncase.me/trust/) for inspectable rule changes, [PhET simulation research](https://phet.colorado.edu/en/research) for educational controls, and [ODD](https://doi.org/10.18564/jasss.4259) for documenting agents and scheduling. These informed interface decisions. Learning outcomes would need independent evaluation with pre/post transfer items, counterbalanced example order and accessibility testing with participants.

The build is static and uses the `/frt/` base path. CI checks exact fixture regeneration, engine tests and production Chromium flows. The keyboard/mobile test checks one mobile viewport and automated accessibility rules on the first lesson. It supplies limited coverage for other screens and assistive technology. Public publishing requires a maintainer action from the default branch. No participant data is collected by the application.
