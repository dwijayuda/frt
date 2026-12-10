# Formal Theory of Video Generation (FTVG)

Independent applied research project within FRT. Status: VG0 bootstrap candidate; no accepted theorem or measured generation benefit yet.

Goal: reduce unnecessary experimentation and expense through specification-driven audiovisual synthesis, with a provider-neutral formal core, bounded monitors, uncertainty-aware observations, economical retries and auditable evidence. Not a claim that black-box video models obey all constraints or that artistic value is objectively measurable.

Read [research](RESEARCH.md), [mathematical design](DESIGN.md), [roadmap and gates](ROADMAP.md), [CI policy](CI.md), [claim registry](registry.json), and [progress](PROGRESS.md). Local bootstrap check from repository root:

```sh
python3 -m unittest discover -s projects/ftvg/tests -v
```

All new project code and fixtures stay here initially; future standalone Lake package pins Lean 4.36.0 and has its own import root. No imports from unintegrated SR or FTSJM branches. Root FRT imports and toolchain remain untouched; project-local AGENTS guidance is additive, not an override of root safeguards. Any later shared integration needs separate full qualification. Code Apache-2.0; original prose CC-BY-4.0 under root LICENSING.md. Third-party sources retain their terms. No private recordings, likeness cloning, credentials or paid generation in VG0.
