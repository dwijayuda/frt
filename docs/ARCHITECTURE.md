# Architecture

`FRT.lean` imports the library and checked examples. Epistemic semantics depend on typed histories and records. Identifiability works with ordinary functions and can be used independently. The finite layer represents a complete history enumeration with evidence and checks knowledge of decidable predicates. Its specification is the same `Knows` predicate used by unbounded proofs. The finite formula checker composes that evaluator for negation, conjunction, and nested individual and group knowledge.

The trajectory interface supplies admissibility to the epistemic layer when a dynamics model is needed. It does not pick an observation function. Relation and preference concepts are projections or predicates without universal psychological constraints. Examples supply concrete finite observations and explicit action policies.

The noisy trace module proves identities for exact integer product weights and their positive normalizers. The multi-round example iterates the same discovery and transformation transitions as the one-action example, then applies a shared binary reporting channel.

Use Lean's bundled libraries (`Std`) and Lake. Python simulations use only the standard library, outside the Lean trust boundary. Shared fixture values are checked in both environments. The root import and proof audit delimit the checked artifact.

The research layer now includes `Multidimensional.lean` over the earlier `Preference`, `Recall.lean` over `ProbabilisticPreference`, and `MixtureMoments.lean` over `Heterogeneous`. `tests/Attributes.lean` is the Lean-to-JSON boundary for exact fixture checks. The buildless browser consumes independently implemented functions and has a separate optional browser-test toolchain.

The communication module composes a projected private response state and explicit observations with the existing consent ledger. It does not use a private messaging API. Browser modules `communication.mjs` and `communication-ui.mjs` provide independent finite and UI implementations.

`ConversationGraph.lean` adds audience-projected typed references. `CommunicationProvenance.lean` reuses the finite probabilistic evidence step. `VoluntaryScheduling.lean` reuses the revocable authorization ledger. `CompatibleClaims.lean` supplies finite ambiguity and abstention semantics. Independent Python and browser modules consume Lean-generated fixtures. The local `engine` entry point enforces a versioned structured schema without a network service.
