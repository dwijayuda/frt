# LT0 catalog inventory — 332 phenomena and 123 questions

Snapshot 2026-12-11 WIB. Source [phenomena](https://github.com/dwijayuda/frt/blob/f6fb891c3f09ba32a960593c7848707d01d1eb04/research/PHENOMENA-REGISTRY.json); [original question registry](https://github.com/dwijayuda/frt/blob/fb997a619d006b0065d5dabd9f22839e78e931ed/docs/RESEARCH-QUESTION-REGISTRY.md); [extension](https://github.com/dwijayuda/frt/blob/fb997a619d006b0065d5dabd9f22839e78e931ed/docs/RESEARCH-QUESTION-REGISTRY-EXTENSION.md). Distinct namespaces PHE:A01 and RQ:A01, never join by raw ID. Each row is an editorial routing proposal, not an individual scientific audit, implemented scenario, or proof of correspondence. Keep original definition, aliases, source status and coverageScope authoritative. Some source entries (including D33, I02, I04, J09 and E14) have no populated definition; do not invent an authoritative operational definition or enable a simulation until one is reviewed. Source status Candidate (notably RQ:G06) remains Candidate at this registry pin even if a later branch may contain a related accepted result. No change to source registries.

Input validation: 332 unique PHE IDs, 123 unique RQ IDs (107+16; evidence headings excluded). All rows below initially have LT-specific status **unqualified**; no simulation enabled merely because a source flag is true. A flag not explicitly true means not asserted, not disproved. Counts from PHE source: conceptuallyRepresentable=18; explicitlyFormalized=17; mathematicallyVerified=17; computationallyImplemented=16; executablyTested=16; interactivelyDemonstrated=5; empiricallyOperationalized=0; empiricallyValidated=0. RQ extracted source status counts: Counterexample=24; Formal=42; Protocol=12; Analytical=10; Candidate=3; Open=32. Domain counts: A=28; B=39; C=27; D=33; E=26; F=28; G=30; H=21; I=20; J=27; K=29; L=24. RQ status strings copied from headings' immediate status lines; if unparsed, inspect source before using. Do not sum these registries as independent constructs.

## Phenomena inventory
F/C/I = explicit mathematicallyVerified / computationallyImplemented / interactivelyDemonstrated true flags. Dash means not asserted. Route uses primary domain, not exclusivity. Multi-domain and alias search should preserve original metadata; no automatic semantic equivalence.

| ID | Phenomenon | Source F/C/I | Proposed review route |
|---|---|---|---|
| PHE:A01 | Attraction | Y/Y/– | LT2 attraction/evaluation |
| PHE:A02 | Ambivalence | Y/Y/– | LT2 attraction/evaluation |
| PHE:B01 | Hypergamy | Y/Y/– | LT2 opportunity/selection |
| PHE:B02 | Assortative mating | Y/Y/– | LT2 opportunity/selection |
| PHE:B03 | Aspirational pursuit | –/–/– | LT2 opportunity/selection |
| PHE:C01 | Friends-to-lovers | –/–/– | LT2 initiation |
| PHE:D01 | Mutual attraction without knowledge | Y/–/Y | LT2/LT3 knowledge and communication |
| PHE:D02 | Ghosting | –/–/– | LT2/LT3 knowledge and communication |
| PHE:E01 | Attachment anxiety | –/–/– | LT4 affect/attachment |
| PHE:F01 | Constraint commitment | Y/Y/– | LT3 commitments and quality |
| PHE:G01 | Demand-withdraw | –/–/– | LT3/LT4 interaction and repair |
| PHE:H01 | Breadcrumbing | –/–/– | LT3 observable communication patterns |
| PHE:I01 | Practical exit feasibility | –/–/– | LT3 boundary and agreement safety |
| PHE:J01 | Reconciliation | Y/Y/Y | LT4 dissolution and recovery |
| PHE:K01 | Opportunity restriction | Y/Y/– | LT5 context and networks |
| PHE:L01 | Friendship | –/–/– | LT3/LT5 relational structures |
| PHE:A03 | First impressions | –/–/– | LT2 attraction/evaluation |
| PHE:A04 | Physical attractiveness | –/–/– | LT2 attraction/evaluation |
| PHE:A05 | Sexual attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A06 | Emotional attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A07 | Intellectual attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A08 | Aesthetic attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A09 | Platonic attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A10 | Mutual attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A11 | Unrequited love | –/–/– | LT2 attraction/evaluation |
| PHE:A12 | Love at first sight | –/–/– | LT2 attraction/evaluation |
| PHE:A13 | Slow-burn attraction | –/–/– | LT2 attraction/evaluation |
| PHE:A14 | Mere exposure | –/–/– | LT2 attraction/evaluation |
| PHE:A15 | Familiarity | –/–/– | LT2 attraction/evaluation |
| PHE:A16 | Halo effect | –/–/– | LT2 attraction/evaluation |
| PHE:A17 | Reciprocity of liking | –/–/– | LT2 attraction/evaluation |
| PHE:A18 | Chemistry | –/–/– | LT2 attraction/evaluation |
| PHE:A19 | Infatuation | –/–/– | LT2 attraction/evaluation |
| PHE:A20 | Limerence | –/–/– | LT2 attraction/evaluation |
| PHE:A21 | Idealization | –/–/– | LT2 attraction/evaluation |
| PHE:A22 | Projection | –/–/– | LT2 attraction/evaluation |
| PHE:A23 | Attraction growth | –/–/– | LT2 attraction/evaluation |
| PHE:A24 | Attraction decay | –/–/– | LT2 attraction/evaluation |
| PHE:A25 | Attraction reversal | –/–/– | LT2 attraction/evaluation |
| PHE:A26 | Desire discrepancy | –/–/– | LT2 attraction/evaluation |
| PHE:A27 | Attraction to unavailable individuals | –/–/– | LT2 attraction/evaluation |
| PHE:A28 | Relationship-specific attraction | –/–/– | LT2 attraction/evaluation |
| PHE:B04 | Mate preferences | –/–/– | LT2 opportunity/selection |
| PHE:B05 | Ideal partners | –/–/– | LT2 opportunity/selection |
| PHE:B06 | Dealbreakers | –/–/– | LT2 opportunity/selection |
| PHE:B07 | Revealed preferences | –/–/– | LT2 opportunity/selection |
| PHE:B08 | Stated preferences | –/–/– | LT2 opportunity/selection |
| PHE:B09 | Changing preferences | –/–/– | LT2 opportunity/selection |
| PHE:B10 | Preference formation | Y/Y/– | LT2 opportunity/selection |
| PHE:B11 | Homogamy | –/–/– | LT2 opportunity/selection |
| PHE:B12 | Heterogamy | –/–/– | LT2 opportunity/selection |
| PHE:B13 | Hypogamy | –/–/– | LT2 opportunity/selection |
| PHE:B14 | Matching hypothesis | –/–/– | LT2 opportunity/selection |
| PHE:B15 | Mate-choice copying | –/–/– | LT2 opportunity/selection |
| PHE:B16 | Preselection | –/–/– | LT2 opportunity/selection |
| PHE:B17 | Social proof | –/–/– | LT2 opportunity/selection |
| PHE:B18 | Romantic competition | –/–/– | LT2 opportunity/selection |
| PHE:B19 | Mate poaching | –/–/– | LT2 opportunity/selection |
| PHE:B20 | Opportunity scarcity | –/–/– | LT2 opportunity/selection |
| PHE:B21 | Choice overload | –/–/– | LT2 opportunity/selection |
| PHE:B22 | Maximizing | –/–/– | LT2 opportunity/selection |
| PHE:B23 | Satisficing | –/–/– | LT2 opportunity/selection |
| PHE:B24 | Settling | –/–/– | LT2 opportunity/selection |
| PHE:B25 | Fear of being single | –/–/– | LT2 opportunity/selection |
| PHE:B26 | Reservation thresholds | –/–/– | LT2 opportunity/selection |
| PHE:B27 | Search costs | –/–/– | LT2 opportunity/selection |
| PHE:B28 | Opportunity costs | –/–/– | LT2 opportunity/selection |
| PHE:B29 | Reciprocal selection | Y/Y/– | LT2 opportunity/selection |
| PHE:B30 | Endogenous desirability | –/–/– | LT2 opportunity/selection |
| PHE:B31 | Popularity hierarchies | Y/Y/– | LT2 opportunity/selection |
| PHE:B32 | Relative social status | –/–/– | LT2 opportunity/selection |
| PHE:B33 | Social mobility | –/–/– | LT2 opportunity/selection |
| PHE:B34 | Population imbalance | –/–/– | LT2 opportunity/selection |
| PHE:B35 | Online visibility | Y/Y/– | LT2 opportunity/selection |
| PHE:B36 | Algorithmic recommendations | –/–/– | LT2 opportunity/selection |
| PHE:B37 | Partner availability | –/–/– | LT2 opportunity/selection |
| PHE:B38 | Strategic and nonstrategic behavior | –/–/– | LT2 opportunity/selection |
| PHE:B39 | Voluntary singlehood | –/–/– | LT2 opportunity/selection |
| PHE:C02 | Stranger interactions | –/–/– | LT2 initiation |
| PHE:C03 | Acquaintanceship | –/–/– | LT2 initiation |
| PHE:C04 | Friendship formation | –/–/– | LT2 initiation |
| PHE:C05 | Strangers-to-lovers | –/–/– | LT2 initiation |
| PHE:C06 | Crushes | –/–/– | LT2 initiation |
| PHE:C07 | Secret admirers | –/–/– | LT2 initiation |
| PHE:C08 | Courtship | –/–/– | LT2 initiation |
| PHE:C09 | Flirting | –/–/– | LT2 initiation |
| PHE:C10 | Talking stages | –/–/– | LT2 initiation |
| PHE:C11 | Situationships | –/–/– | LT2 initiation |
| PHE:C12 | Friendzone | –/–/– | LT2 initiation |
| PHE:C13 | Mutual pining | –/–/– | LT2 initiation |
| PHE:C14 | Missed connections | –/–/– | LT2 initiation |
| PHE:C15 | Right person, wrong time | –/–/– | LT2 initiation |
| PHE:C16 | Relationship readiness | –/–/– | LT2 initiation |
| PHE:C17 | Romantic disclosure | –/–/– | LT2 initiation |
| PHE:C18 | Rejection | –/–/– | LT2 initiation |
| PHE:C19 | Progression bias | –/–/– | LT2 initiation |
| PHE:C20 | Relationship escalation | –/–/– | LT2 initiation |
| PHE:C21 | Arranged introductions | –/–/– | LT2 initiation |
| PHE:C22 | Online relationships | –/–/– | LT2 initiation |
| PHE:C23 | Long-distance initiation | –/–/– | LT2 initiation |
| PHE:C24 | Repeated encounters | –/–/– | LT2 initiation |
| PHE:C25 | Accidental encounters | –/–/– | LT2 initiation |
| PHE:C26 | Relationship transitions | –/–/– | LT2 initiation |
| PHE:C27 | Timing-dependent compatibility | –/–/– | LT2 initiation |
| PHE:D03 | Information asymmetry | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D04 | Mutual knowledge | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D05 | Common knowledge | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D06 | False beliefs | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D07 | Selective disclosure | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D08 | Hidden intentions | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D09 | Mixed signals | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D10 | Miscommunication | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D11 | Misperception | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D12 | Confirmation bias | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D13 | Motivated reasoning | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D14 | Positive illusions | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D15 | Mind reading | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D16 | False consensus | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D17 | Pluralistic ignorance | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D18 | Impression management | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D19 | Self-deception | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D20 | Relational uncertainty | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D21 | Deception | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D22 | Reputation | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D23 | Gossip | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D24 | Catfishing | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D25 | Signaling | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D26 | Strategic ambiguity | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D27 | Trustworthiness | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D28 | Communication channel differences | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D29 | Silence | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D30 | Nonverbal communication | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D31 | Disclosure reciprocity | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D32 | Memory distortion | –/–/– | LT2/LT3 knowledge and communication |
| PHE:D33 | Discovery versus transformation | –/–/– | LT2/LT3 knowledge and communication |
| PHE:E02 | Attachment avoidance | –/–/– | LT4 affect/attachment |
| PHE:E03 | Attachment security | –/–/– | LT4 affect/attachment |
| PHE:E04 | Anxious–avoidant interaction | –/–/– | LT4 affect/attachment |
| PHE:E05 | Emotional availability | –/–/– | LT4 affect/attachment |
| PHE:E06 | Emotional dependency | –/–/– | LT4 affect/attachment |
| PHE:E07 | Intimacy | –/–/– | LT4 affect/attachment |
| PHE:E08 | Vulnerability | –/–/– | LT4 affect/attachment |
| PHE:E09 | Trust and distrust | –/–/– | LT4 affect/attachment |
| PHE:E10 | Emotional safety | –/–/– | LT4 affect/attachment |
| PHE:E11 | Rejection sensitivity | –/–/– | LT4 affect/attachment |
| PHE:E12 | Jealousy | –/–/– | LT4 affect/attachment |
| PHE:E13 | Envy | –/–/– | LT4 affect/attachment |
| PHE:E14 | Loneliness | –/–/– | LT4 affect/attachment |
| PHE:E15 | Emotional regulation | –/–/– | LT4 affect/attachment |
| PHE:E16 | Co-regulation | –/–/– | LT4 affect/attachment |
| PHE:E17 | Emotional contagion | –/–/– | LT4 affect/attachment |
| PHE:E18 | Separation anxiety | –/–/– | LT4 affect/attachment |
| PHE:E19 | Emotional ambivalence | –/–/– | LT4 affect/attachment |
| PHE:E20 | Emotional detachment | –/–/– | LT4 affect/attachment |
| PHE:E21 | Attachment transformation | –/–/– | LT4 affect/attachment |
| PHE:E22 | Need satisfaction | –/–/– | LT4 affect/attachment |
| PHE:E23 | Autonomy | –/–/– | LT4 affect/attachment |
| PHE:E24 | Belongingness | –/–/– | LT4 affect/attachment |
| PHE:E25 | Emotional carryover | –/–/– | LT4 affect/attachment |
| PHE:E26 | Individual differences | –/–/– | LT4 affect/attachment |
| PHE:F02 | Passionate love | –/–/– | LT3 commitments and quality |
| PHE:F03 | Companionate love | –/–/– | LT3 commitments and quality |
| PHE:F04 | Compassionate love | –/–/– | LT3 commitments and quality |
| PHE:F05 | Commitment | –/–/– | LT3 commitments and quality |
| PHE:F06 | Loyalty | –/–/– | LT3 commitments and quality |
| PHE:F07 | Fidelity | –/–/– | LT3 commitments and quality |
| PHE:F08 | Dedication | –/–/– | LT3 commitments and quality |
| PHE:F09 | Relationship satisfaction | –/–/– | LT3 commitments and quality |
| PHE:F10 | Relationship stability | –/–/– | LT3 commitments and quality |
| PHE:F11 | Compatibility | –/–/– | LT3 commitments and quality |
| PHE:F12 | Shared values | –/–/– | LT3 commitments and quality |
| PHE:F13 | Goal congruence | –/–/– | LT3 commitments and quality |
| PHE:F14 | Interdependence | –/–/– | LT3 commitments and quality |
| PHE:F15 | Mutual dependence | –/–/– | LT3 commitments and quality |
| PHE:F16 | Asymmetric dependence | –/–/– | LT3 commitments and quality |
| PHE:F17 | Sacrifice | –/–/– | LT3 commitments and quality |
| PHE:F18 | Gratitude | –/–/– | LT3 commitments and quality |
| PHE:F19 | Admiration | –/–/– | LT3 commitments and quality |
| PHE:F20 | Boredom | –/–/– | LT3 commitments and quality |
| PHE:F21 | Self-expansion | –/–/– | LT3 commitments and quality |
| PHE:F22 | Michelangelo phenomenon | –/–/– | LT3 commitments and quality |
| PHE:F23 | Relationship flourishing | –/–/– | LT3 commitments and quality |
| PHE:F24 | Relational burnout | –/–/– | LT3 commitments and quality |
| PHE:F25 | Mutual growth | –/–/– | LT3 commitments and quality |
| PHE:F26 | Individual welfare | –/–/– | LT3 commitments and quality |
| PHE:F27 | Shared welfare | –/–/– | LT3 commitments and quality |
| PHE:F28 | Relationship meaning | –/–/– | LT3 commitments and quality |
| PHE:G02 | Relationship investment | –/–/– | LT3/LT4 interaction and repair |
| PHE:G03 | Maintenance behavior | –/–/– | LT3/LT4 interaction and repair |
| PHE:G04 | Perceived partner responsiveness | –/–/– | LT3/LT4 interaction and repair |
| PHE:G05 | Active listening | –/–/– | LT3/LT4 interaction and repair |
| PHE:G06 | Self-disclosure | –/–/– | LT3/LT4 interaction and repair |
| PHE:G07 | Reciprocity | –/–/– | LT3/LT4 interaction and repair |
| PHE:G08 | Support seeking | –/–/– | LT3/LT4 interaction and repair |
| PHE:G09 | Social support | –/–/– | LT3/LT4 interaction and repair |
| PHE:G10 | Equity | –/–/– | LT3/LT4 interaction and repair |
| PHE:G11 | Emotional labor | –/–/– | LT3/LT4 interaction and repair |
| PHE:G12 | Goal conflict | –/–/– | LT3/LT4 interaction and repair |
| PHE:G13 | Constructive conflict | –/–/– | LT3/LT4 interaction and repair |
| PHE:G14 | Destructive conflict | –/–/– | LT3/LT4 interaction and repair |
| PHE:G15 | Criticism | –/–/– | LT3/LT4 interaction and repair |
| PHE:G16 | Defensiveness | –/–/– | LT3/LT4 interaction and repair |
| PHE:G17 | Contempt | –/–/– | LT3/LT4 interaction and repair |
| PHE:G18 | Stonewalling | –/–/– | LT3/LT4 interaction and repair |
| PHE:G19 | Conflict avoidance | –/–/– | LT3/LT4 interaction and repair |
| PHE:G20 | Conflict repair | –/–/– | LT3/LT4 interaction and repair |
| PHE:G21 | Forgiveness | –/–/– | LT3/LT4 interaction and repair |
| PHE:G22 | Resentment | –/–/– | LT3/LT4 interaction and repair |
| PHE:G23 | Boundary negotiation | –/–/– | LT3/LT4 interaction and repair |
| PHE:G24 | Dyadic coping | –/–/– | LT3/LT4 interaction and repair |
| PHE:G25 | Relational turbulence | –/–/– | LT3/LT4 interaction and repair |
| PHE:G26 | Habit formation | –/–/– | LT3/LT4 interaction and repair |
| PHE:G27 | Trust repair | –/–/– | LT3/LT4 interaction and repair |
| PHE:G28 | Stress spillover | –/–/– | LT3/LT4 interaction and repair |
| PHE:G29 | Conflict escalation | –/–/– | LT3/LT4 interaction and repair |
| PHE:G30 | Emotional feedback loops | –/–/– | LT3/LT4 interaction and repair |
| PHE:H02 | Slow fading | –/–/– | LT3 observable communication patterns |
| PHE:H03 | Orbiting | –/–/– | LT3 observable communication patterns |
| PHE:H04 | Benching | –/–/– | LT3 observable communication patterns |
| PHE:H05 | Cushioning | –/–/– | LT3 observable communication patterns |
| PHE:H06 | Pocketing | –/–/– | LT3 observable communication patterns |
| PHE:H07 | Stashing | –/–/– | LT3 observable communication patterns |
| PHE:H08 | Soft launching | –/–/– | LT3 observable communication patterns |
| PHE:H09 | Hard launching | –/–/– | LT3 observable communication patterns |
| PHE:H10 | Love bombing | –/–/– | LT3 observable communication patterns |
| PHE:H11 | Future faking | –/–/– | LT3 observable communication patterns |
| PHE:H12 | Hot-and-cold behavior | –/–/– | LT3 observable communication patterns |
| PHE:H13 | Push–pull dynamics | –/–/– | LT3 observable communication patterns |
| PHE:H14 | Double texting | –/–/– | LT3 observable communication patterns |
| PHE:H15 | Dry texting | –/–/– | LT3 observable communication patterns |
| PHE:H16 | Being left on read | –/–/– | LT3 observable communication patterns |
| PHE:H17 | Being left on delivered | –/–/– | LT3 observable communication patterns |
| PHE:H18 | Zombieing | –/–/– | LT3 observable communication patterns |
| PHE:H19 | Submarining | –/–/– | LT3 observable communication patterns |
| PHE:H20 | Monkey branching | –/–/– | LT3 observable communication patterns |
| PHE:H21 | Trauma dumping | –/–/– | LT3 observable communication patterns |
| PHE:I02 | Infidelity | –/–/– | LT3 boundary and agreement safety |
| PHE:I03 | Emotional affairs | –/–/– | LT3 boundary and agreement safety |
| PHE:I04 | Betrayal | –/–/– | LT3 boundary and agreement safety |
| PHE:I05 | Broken promises | –/–/– | LT3 boundary and agreement safety |
| PHE:I06 | Trust violations | –/–/– | LT3 boundary and agreement safety |
| PHE:I07 | Power asymmetry | –/–/– | LT3 boundary and agreement safety |
| PHE:I08 | Principle of least interest | –/–/– | LT3 boundary and agreement safety |
| PHE:I09 | Financial dependence | –/–/– | LT3 boundary and agreement safety |
| PHE:I10 | Economic abuse | –/–/– | LT3 boundary and agreement safety |
| PHE:I11 | Gaslighting | –/–/– | LT3 boundary and agreement safety |
| PHE:I12 | Coercive control | –/–/– | LT3 boundary and agreement safety |
| PHE:I13 | Emotional manipulation | –/–/– | LT3 boundary and agreement safety |
| PHE:I14 | Social isolation | –/–/– | LT3 boundary and agreement safety |
| PHE:I15 | Trauma bonding | –/–/– | LT3 boundary and agreement safety |
| PHE:I16 | Boundary violations | –/–/– | LT3 boundary and agreement safety |
| PHE:I17 | Intermittent reinforcement | –/–/– | LT3 boundary and agreement safety |
| PHE:I18 | Stalking | –/–/– | LT3 boundary and agreement safety |
| PHE:I19 | Entrapment | –/–/– | LT3 boundary and agreement safety |
| PHE:I20 | Intimate partner violence | –/–/– | LT3 boundary and agreement safety |
| PHE:J02 | Falling out of love | –/–/– | LT4 dissolution and recovery |
| PHE:J03 | Relationship dissolution | Y/Y/Y | LT4 dissolution and recovery |
| PHE:J04 | Mutual breakup | –/–/– | LT4 dissolution and recovery |
| PHE:J05 | Unilateral breakup | Y/Y/Y | LT4 dissolution and recovery |
| PHE:J06 | Gradual breakup | –/–/– | LT4 dissolution and recovery |
| PHE:J07 | Sudden breakup | –/–/– | LT4 dissolution and recovery |
| PHE:J08 | Emotional breakup | –/–/– | LT4 dissolution and recovery |
| PHE:J09 | Heartbreak | –/–/– | LT4 dissolution and recovery |
| PHE:J10 | Breakup relief | –/–/– | LT4 dissolution and recovery |
| PHE:J11 | Breakup regret | –/–/– | LT4 dissolution and recovery |
| PHE:J12 | Rumination | –/–/– | LT4 dissolution and recovery |
| PHE:J13 | Closure | –/–/– | LT4 dissolution and recovery |
| PHE:J14 | No-contact periods | –/–/– | LT4 dissolution and recovery |
| PHE:J15 | Rebound relationships | –/–/– | LT4 dissolution and recovery |
| PHE:J16 | Relationship cycling | Y/Y/Y | LT4 dissolution and recovery |
| PHE:J17 | Nostalgia | –/–/– | LT4 dissolution and recovery |
| PHE:J18 | Relationship grief | –/–/– | LT4 dissolution and recovery |
| PHE:J19 | Ambiguous loss | –/–/– | LT4 dissolution and recovery |
| PHE:J20 | Self-concept loss | –/–/– | LT4 dissolution and recovery |
| PHE:J21 | Post-breakup growth | –/–/– | LT4 dissolution and recovery |
| PHE:J22 | Lingering attachment | –/–/– | LT4 dissolution and recovery |
| PHE:J23 | Ex-partner friendship | –/–/– | LT4 dissolution and recovery |
| PHE:J24 | Carryover effects | –/–/– | LT4 dissolution and recovery |
| PHE:J25 | Widowhood | –/–/– | LT4 dissolution and recovery |
| PHE:J26 | Identity reconstruction | –/–/– | LT4 dissolution and recovery |
| PHE:J27 | Preference transformation following relationships | –/–/– | LT4 dissolution and recovery |
| PHE:K02 | Universities and schools | –/–/– | LT5 context and networks |
| PHE:K03 | Workplaces | –/–/– | LT5 context and networks |
| PHE:K04 | Communities | –/–/– | LT5 context and networks |
| PHE:K05 | Religious organizations | –/–/– | LT5 context and networks |
| PHE:K06 | Friendship groups | –/–/– | LT5 context and networks |
| PHE:K07 | Online apps | –/–/– | LT5 context and networks |
| PHE:K08 | Geographic proximity | –/–/– | LT5 context and networks |
| PHE:K09 | Long-distance relationships | –/–/– | LT5 context and networks |
| PHE:K10 | Migration | –/–/– | LT5 context and networks |
| PHE:K11 | Social class | –/–/– | LT5 context and networks |
| PHE:K12 | Education | –/–/– | LT5 context and networks |
| PHE:K13 | Religion | –/–/– | LT5 context and networks |
| PHE:K14 | Cultural compatibility | –/–/– | LT5 context and networks |
| PHE:K15 | Family approval | –/–/– | LT5 context and networks |
| PHE:K16 | Peer approval | –/–/– | LT5 context and networks |
| PHE:K17 | Community pressure | –/–/– | LT5 context and networks |
| PHE:K18 | Social stigma | –/–/– | LT5 context and networks |
| PHE:K19 | Population composition | –/–/– | LT5 context and networks |
| PHE:K20 | Economic conditions | –/–/– | LT5 context and networks |
| PHE:K21 | Unemployment | –/–/– | LT5 context and networks |
| PHE:K22 | Chronic illness | –/–/– | LT5 context and networks |
| PHE:K23 | Caregiving | –/–/– | LT5 context and networks |
| PHE:K24 | Parenthood | –/–/– | LT5 context and networks |
| PHE:K25 | Life-stage mismatch | –/–/– | LT5 context and networks |
| PHE:K26 | Algorithmic visibility | Y/Y/– | LT5 context and networks |
| PHE:K27 | Network segregation | Y/Y/– | LT5 context and networks |
| PHE:K28 | Institutional constraints | –/–/– | LT5 context and networks |
| PHE:K29 | Exogenous life events | –/–/– | LT5 context and networks |
| PHE:L02 | Casual friendship | –/–/– | LT3/LT5 relational structures |
| PHE:L03 | Close friendship | –/–/– | LT3/LT5 relational structures |
| PHE:L04 | Romantic partnerships | –/–/– | LT3/LT5 relational structures |
| PHE:L05 | Exclusive relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L06 | Nonexclusive relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L07 | Consensual nonmonogamy | –/–/– | LT3/LT5 relational structures |
| PHE:L08 | Open relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L09 | Polyamory | –/–/– | LT3/LT5 relational structures |
| PHE:L10 | Engagement | –/–/– | LT3/LT5 relational structures |
| PHE:L11 | Marriage | –/–/– | LT3/LT5 relational structures |
| PHE:L12 | Cohabitation | –/–/– | LT3/LT5 relational structures |
| PHE:L13 | Separation | –/–/– | LT3/LT5 relational structures |
| PHE:L14 | Divorce | –/–/– | LT3/LT5 relational structures |
| PHE:L15 | Queerplatonic relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L16 | Aromantic partnerships | –/–/– | LT3/LT5 relational structures |
| PHE:L17 | Asexual romantic partnerships | –/–/– | LT3/LT5 relational structures |
| PHE:L18 | Friends with benefits | –/–/– | LT3/LT5 relational structures |
| PHE:L19 | Familial relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L20 | Parent–child relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L21 | Mentorship | –/–/– | LT3/LT5 relational structures |
| PHE:L22 | Professional relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L23 | Parasocial relationships | –/–/– | LT3/LT5 relational structures |
| PHE:L24 | Human–AI relationships | –/–/– | LT3/LT5 relational structures |

## Research question inventory

| ID | Question | Source status | Proposed review route |
|---|---|---|---|
| RQ:K01 | Can mutual attraction exist without either person knowing? | Counterexample | LT1/2 epistemic demonstrations |
| RQ:K02 | Does mutual knowledge entail common knowledge? | Counterexample | LT1/2 epistemic demonstrations |
| RQ:K03 | When can hidden properties be recovered perfectly from records? | Formal | LT1/2 epistemic demonstrations |
| RQ:K04 | When is knowledge truthful and closed under implication? | Formal | LT1/2 epistemic demonstrations |
| RQ:K05 | Can knowledge be lost over time? | Formal | LT1/2 epistemic demonstrations |
| RQ:K06 | Does a disclosure guarantee knowledge? | Formal | LT1/2 epistemic demonstrations |
| RQ:K07 | Can a finite model check epistemic claims exactly? | Formal | LT1/2 epistemic demonstrations |
| RQ:K08 | Can empty or inconsistent evidence justify a decision? | Protocol | LT1/2 epistemic demonstrations |
| RQ:K09 | Does identical public behavior establish identical attraction? | Counterexample | LT1/2 epistemic demonstrations |
| RQ:K10 | Do repeated copies of a message add independent evidence? | Formal | LT1/2 epistemic demonstrations |
| RQ:K11 | Can a conversation link reveal hidden or future messages? | Protocol | LT1/2 epistemic demonstrations |
| RQ:K12 | When does a modeled impression persist without contact? | Formal | LT1/2 epistemic demonstrations |
| RQ:K13 | Does matching all forced traces imply matching adaptive public-policy laws? | Formal | LT1/2 epistemic demonstrations |
| RQ:K14 | Can observational equivalence hold for every finite horizon? | Formal | LT1/2 epistemic demonstrations |
| RQ:K15 | Can all-horizon witnesses and optimal tests be computed exactly? | Analytical | LT1/2 epistemic demonstrations |
| RQ:P01 | Are attraction, choice and commitment intention logically equivalent in the model? | Counterexample | LT2 rival dynamics |
| RQ:P02 | Does choosing differently reveal genuine preference reversal? | Formal | LT2 rival dynamics |
| RQ:P03 | Must preferences be complete or scalar? | Counterexample | LT2 rival dynamics |
| RQ:P04 | Can a commitment be endorsed now but rejected later? | Formal | LT2 rival dynamics |
| RQ:P05 | Does interaction discover compatibility or create it? | Counterexample | LT2 rival dynamics |
| RQ:P06 | Can order of encounters change outcomes? | Formal | LT2 rival dynamics |
| RQ:P07 | Can belief change explain apparent value change? | Counterexample | LT2 rival dynamics |
| RQ:P08 | Can imperfect recall mimic preference transformation? | Counterexample | LT2 rival dynamics |
| RQ:P09 | Can multidimensional attributes distinguish belief and preference? | Formal | LT2 rival dynamics |
| RQ:P10 | When do repeated anchored comparisons require genuine change? | Formal | LT2 rival dynamics |
| RQ:P11 | Can probabilistic Bayesian learning be order invariant while evaluator formation is not? | Formal | LT2 rival dynamics |
| RQ:P12 | Can retention be identified from two lag measurements? | Formal | LT2 rival dynamics |
| RQ:P13 | Can heterogeneous rates be detected from lag moments? | Formal | LT2 rival dynamics |
| RQ:P14 | Can partners' evaluations evolve reciprocally without converging? | Formal | LT2 rival dynamics |
| RQ:P15 | Can voluntary selection change which responses are observed? | Formal | LT2 rival dynamics |
| RQ:P16 | Can fair or shifting measurement hide actual transformation? | Formal | LT2 rival dynamics |
| RQ:P17 | Does a known non-fair reporting channel identify latent trace mixtures? | Formal | LT2 rival dynamics |
| RQ:P18 | How much real preference change is compatible with measurement error? | Formal | LT2 rival dynamics |
| RQ:P19 | How many people changed if only aggregate counts are known? | Formal | LT2 rival dynamics |
| RQ:P20 | How does weak calibration affect identification? | Formal | LT2 rival dynamics |
| RQ:P21 | What coverage does exact finite-grid statistical inference guarantee? | Analytical | LT2 rival dynamics |
| RQ:D01 | Does compatibility in every possible world guarantee a common feasible plan? | Counterexample | LT2/3 bounded decisions |
| RQ:D02 | Can one know what would have happened with a different partner or timing? | Counterexample | LT2/3 bounded decisions |
| RQ:D03 | Can better information restore a feasible voluntary policy? | Formal | LT2/3 bounded decisions |
| RQ:D04 | Can independent people coordinate without shared private information? | Counterexample | LT2/3 bounded decisions |
| RQ:D05 | Can a model synthesize an exact feasible policy? | Formal | LT2/3 bounded decisions |
| RQ:D06 | Can finite-horizon actions be synthesized under observation uncertainty? | Formal | LT2/3 bounded decisions |
| RQ:D07 | Can a plan stop early and recheck consent? | Protocol | LT2/3 bounded decisions |
| RQ:D08 | Can a plan remain robust to exogenous authorization changes? | Formal | LT2/3 bounded decisions |
| RQ:D09 | Does a stable relationship state imply a desired outcome? | Counterexample | LT2/3 bounded decisions |
| RQ:D10 | Can networks converge to agreement yet be wrong? | Counterexample | LT2/3 bounded decisions |
| RQ:A01 | Can previous consent authorize a later different interaction? | Protocol | LT3 authorization |
| RQ:A02 | Can preference or commitment override missing permission? | Protocol | LT3 authorization |
| RQ:A03 | Can refusal change an individual without executing a joint act? | Protocol | LT3 authorization |
| RQ:A04 | Can an old relationship episode be resurrected by stale events? | Protocol | LT3 authorization |
| RQ:A05 | Can modeled episode closure occur without resources for physical relocation? | Protocol | LT3 authorization |
| RQ:A06 | Can a controller erase the impact of a person's choices while preserving observed history? | Counterexample | LT3 authorization |
| RQ:A07 | Can support, role or authority be inferred from social involvement? | Protocol | LT3 authorization |
| RQ:A08 | Can a role edit undo personal revocation? | Protocol | LT3 authorization |
| RQ:S01 | Do friendships and group memberships collapse into one relation? | Formal | LT2/5 social context |
| RQ:S02 | Can two individually available activities compete for one resource? | Formal | LT2/5 social context |
| RQ:S03 | Can queue order determine who gets an opportunity? | Counterexample | LT2/5 social context |
| RQ:S04 | Can a system allocate resources while preserving permissions and stock? | Protocol | LT2/5 social context |
| RQ:S05 | Do perceived opportunities equal actual opportunities? | Formal | LT2/5 social context |
| RQ:S06 | Does social conformity reveal private endorsement? | Counterexample | LT2/5 social context |
| RQ:S07 | Can approval or reputation substitute for personal permission? | Protocol | LT2/5 social context |
| RQ:S08 | Do distinct sources necessarily provide independent evidence? | Counterexample | LT2/5 social context |
| RQ:S09 | Can popularity be interpreted as intrinsic desirability? | Counterexample | LT2/5 social context |
| RQ:S10 | Can aggregate relationship shares identify preference differences? | Counterexample | LT2/5 social context |
| RQ:S11 | Can matching patterns distinguish opportunity from willingness? | Formal | LT2/5 social context |
| RQ:S12 | What do directional totals, net scores and additive decompositions identify? | Formal | LT2/5 social context |
| RQ:S13 | Can influence be separated from choosing similar people? | Counterexample | LT2/5 social context |
| RQ:S14 | Does a person's assignment define their actual social exposure? | Counterexample | LT2/5 social context |
| RQ:S15 | Do pairwise or marginal observations suffice for joint policy inference? | Counterexample | LT2/5 social context |
| RQ:S16 | When can an observation-dependent joint stochastic model be projected safely? | Formal | LT2/5 social context |
| RQ:S17 | What do the finite binary effect-count and recurrence bounds establish? | Formal | LT2/5 social context |
| RQ:G01 | Can independent goals each be possible but jointly impossible? | Formal | LT4/5 independent capability |
| RQ:G02 | Can practicing a relationship skill transfer to another context? | Formal | LT4/5 independent capability |
| RQ:G03 | Can capabilities persist beyond relationship exit? | Formal | LT4/5 independent capability |
| RQ:G04 | Does providing help guarantee the recipient's independent achievement? | Candidate | LT4/5 independent capability |
| RQ:G05 | Can relationship exit coexist with independent duties and other roles? | Candidate | LT4/5 independent capability |
| RQ:G06 | Can stale scope controls ever reauthorize a new episode? | Candidate | LT4/5 independent capability |
| RQ:L01 | Does costly helping establish genuine concern? | Counterexample | LT3/4 concern and plural values |
| RQ:L02 | Can concern be bounded without knowing every motive? | Formal | LT3/4 concern and plural values |
| RQ:L03 | Can error in reported choices undermine motive inference? | Formal | LT3/4 concern and plural values |
| RQ:L04 | Can multiple consistent moral perspectives conflict collectively? | Formal | LT3/4 concern and plural values |
| RQ:L05 | Can complete factual knowledge resolve all accounts of love? | Counterexample | LT3/4 concern and plural values |
| RQ:V01 | Does forced-action equivalence imply voluntary-interaction equivalence? | Analytical | LT7/individual scientific experiments |
| RQ:V02 | Can randomized invitations identify effects of actual interaction? | Analytical | LT7/individual scientific experiments |
| RQ:V03 | Can a shared authorization prefix tighten principal-stratum bounds? | Analytical | LT7/individual scientific experiments |
| RQ:V04 | Can a full response-tree model yield sharp identified sets? | Analytical | LT7/individual scientific experiments |
| RQ:V05 | Can a third regime identify overlap between two voluntary allocation regimes? | Analytical | LT7/individual scientific experiments |
| RQ:V06 | Are all pairwise compatible receipts jointly realizable? | Analytical | LT7/individual scientific experiments |
| RQ:V07 | How sensitive are sharp conclusions to changing local strategies across regimes? | Analytical | LT7/individual scientific experiments |
| RQ:V08 | Can global response trees be decomposed into local bags? | Analytical | LT7/individual scientific experiments |
| RQ:O01 | What causes a particular person to fall in love? | Open | Open agenda; no automatic playable claim |
| RQ:O02 | Does continued effort improve the chance of voluntary relationship formation? | Open | Open agenda; no automatic playable claim |
| RQ:O03 | Can two people intentionally become more compatible over time? | Open | Open agenda; no automatic playable claim |
| RQ:O04 | What predicts long-term satisfaction, commitment and separation? | Open | Open agenda; no automatic playable claim |
| RQ:O05 | How do family, religious institutions and cultural norms causally affect relationships? | Open | Open agenda; no automatic playable claim |
| RQ:O06 | Can hypergamy, assortative mating or alternative-partner choice be explained causally? | Open | Open agenda; no automatic playable claim |
| RQ:O07 | What is genuine love, and can it be measured universally? | Open | Open agenda; no automatic playable claim |
| RQ:O08 | Can forgiveness or repair be distinguished from reconciliation and obligation? | Open | Open agenda; no automatic playable claim |
| RQ:O09 | What constitutes flourishing and moral development through relationships? | Open | Open agenda; no automatic playable claim |
| RQ:O10 | How do people recover and maintain networks after separation? | Open | Open agenda; no automatic playable claim |
| RQ:O11 | Can all existing formal mechanisms compose without losing guarantees? | Open | Open agenda; no automatic playable claim |
| RQ:O12 | Does the playable Town faithfully implement all FRT mathematics? | Open | Open agenda; no automatic playable claim |
| RQ:O13 | Can a FRT mechanism be falsified and outperform existing explanations? | Open | Open agenda; no automatic playable claim |
| RQ:O14 | Can empirical validation generalize across cultures and relationship types? | Open | Open agenda; no automatic playable claim |
| RQ:O15 | Can actual consent, coercion, or identity be inferred reliably from records? | Open | Open agenda; no automatic playable claim |
| RQ:O16 | Can global stochastic decentralized planning handle arbitrary networks and resources? | Open | Open agenda; no automatic playable claim |
| RQ:O17 | Which FRT results are genuinely original mathematical contributions? | Open | Open agenda; no automatic playable claim |
| RQ:X01 | What conditions preserve strict preference when a weak relation changes? | Formal | Open extension review; X01 finite preference anchor |
| RQ:X02 | How does interpersonal trust form, calibrate and recover after betrayal? | Open | Open extension review; X01 finite preference anchor |
| RQ:X03 | When does jealousy or fear of losing a partner change behavior? | Open | Open extension review; X01 finite preference anchor |
| RQ:X04 | How do loneliness, belonging and social isolation interact with relationships? | Open | Open extension review; X01 finite preference anchor |
| RQ:X05 | How do friendship and family ties evolve independently of romantic ties? | Open | Open extension review; X01 finite preference anchor |
| RQ:X06 | What distinguishes attraction, attachment, dependence, and practical persistence? | Open | Open extension review; X01 finite preference anchor |
| RQ:X07 | Can social power, dependency or coercion invalidate inferred voluntary choice? | Open | Open extension review; X01 finite preference anchor |
| RQ:X08 | How do digital platforms, algorithms and online identity shape acquaintance? | Open | Open extension review; X01 finite preference anchor |
| RQ:X09 | Can repair of a relationship restore trust without restoring the relationship? | Open | Open extension review; X01 finite preference anchor |
| RQ:X10 | How does unequal resource access affect relationship dependence and bargaining? | Open | Open extension review; X01 finite preference anchor |
| RQ:X11 | How do life events and shocks change relationship trajectories? | Open | Open extension review; X01 finite preference anchor |
| RQ:X12 | How do language, misunderstanding and different local meanings affect connection? | Open | Open extension review; X01 finite preference anchor |
| RQ:X13 | When does a relationship help or hinder independent identity and autonomy? | Open | Open extension review; X01 finite preference anchor |
| RQ:X14 | Can a model represent multiple simultaneous commitments without assuming exclusivity? | Open | Open extension review; X01 finite preference anchor |
| RQ:X15 | How do privacy choices and selective disclosure change social learning? | Open | Open extension review; X01 finite preference anchor |
| RQ:X16 | How do moral or religious commitments affect incompatible preferences and choices? | Open | Open extension review; X01 finite preference anchor |

## Semantic mapping rule

Curators bind a PHE and/or RQ to an explicit scenario contract with exact source anchor, premises, rival mechanisms, audience, trace witness, result type and acceptance scope. A many-to-many mapping is allowed; synonym match is only discovery. For example PHE:D01 → RQ:K01 (mutual attraction without knowledge); PHE:D33 → RQ:P05/P07/P08 (discovery/transformation alternatives); PHE:F01 → RQ:A05/X06 (physical persistence vs commitment); PHE:I02/I04 → RQ:X02/X09/O08 (betrayal and repair targets open); PHE:J09 → RQ:O10/X11 (recovery open); PHE:J01/J03/J05/J16 → RQ:A04/G06 (episode guards, not mental recovery); PHE:E14 → RQ:X04 (loneliness open); PHE:K01 → RQ:S05/S11 (opportunity vs willingness); PHE:F25 → RQ:G01/G03 (capabilities vs flourishing). These candidate links require scenario-level semantic review; preserve absence of an exact crosswalk for all other IDs rather than invent one. LT1 qualifies a small first slice, not all 455 entries.
