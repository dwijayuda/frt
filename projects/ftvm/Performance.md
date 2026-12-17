# II. From parts to performers

[Overview](README.md) · [Foundations](Foundations.md) · [Evidence](Evidence.md) · [Satmaka](Satmaka.md)

## 5. Vocal gestures and coordination

**D11. Role.** A part is a sequence of gestures with source spans, performer or allowed performer set, interval, articulation, pitch or unvoiced status, syllable or nonlexical label, dynamics and function. Functions include lead, answering text, double, drone, hum, rhythmic vocable, vocal percussion and rest. A gesture can serve several functions. A pitched syllable marking pulse is not automatically beatboxing. Declare the distinction in the brief. A job is an indivisible group of gestures assigned to a single performer for its entire interval. Internal recovery is modeled inside the job. Silence between unrelated gestures does not become an available reassignment opportunity unless a split is licensed.

**D12. Texture.** Compare pitch trajectories only on jointly voiced support. At time t, density is the number of active strands. Register separation is a signed interval in cents. Given intended interval d, tolerance ε and shared support I of positive length, define the in-band fraction

    length{t in I : |p₂(t) − p₁(t) − d| ≤ ε} / length(I).

Zero shared duration means undefined. Under octave equivalence minimize the absolute deviation over d + 1200k for integer k. Keep onset spread, vowel-nucleus spread and release spread separate. Unison requires intended common text and melodic identity, with declared timing and tuning tolerances for observed agreement. A drone holds a target over a varying part. Heterophony permits declared alternative realizations of a common backbone. Antiphony uses indexed calls and responses. SATB harmony is one possible ensemble convention, not a default. [7]

**D13. Response.** Bind a response to a source occurrence, a permitted span, a transformation of its words and tones, a latency window and a role relation. A literal echo must preserve the chosen tokens in sequence. A paraphrase uses the semantic test of D5. A repetition can carry a different rhythm. Require a paired onset or release only for designated anchors. Emotional unity of two speakers is a textual theme, not evidence of actual agreement.

**D14. Timing system.** Each endpoint is a variable xᵢ. Bounds on duration, entrances, displacements, tempo anchors and release synchronization can be expressed by constraints xⱼ − xᵢ ≤ bᵢⱼ. Lower bounds use the reverse edge with negated weight. Represent fixed times relative to an origin. Resolve disjunctive choices such as which of two jobs goes first before applying this system.

### T7. Timing feasibility and an explicit obstruction

A finite system of these closed difference bounds is feasible iff the graph with edges i to j of weight bᵢⱼ has no negative directed cycle. With integer bounds an integral solution exists.

**Proof.** Summing bounds around a cycle cancels the left sides, requiring nonnegative total weight. Conversely add a fresh source with zero edges to every vertex. Without a negative cycle, removing repeated cycles never raises a path cost. A shortest path thus exists among finitely many simple paths. Its distances satisfy dⱼ ≤ dᵢ + bᵢⱼ by extension. Subtract the origin distance to enforce zero. Integer weights yield integer path sums. A contradictory pair requiring a gap ≥ 2 and ≤ 1 exhibits a cycle of weight −1. Strict inequalities or nonlinear tempo constraints need a different treatment.

### T8. Joint arrival under uncertainty

If independent planned release times obey xᵢ ∈ [lᵢ,uᵢ], one common time exists iff max lᵢ ≤ min uᵢ. If the controller selects a center c and each actual release differs from c by at most δᵢ, every release lies in its window for all errors iff max(lᵢ + δᵢ) ≤ min(uᵢ − δᵢ).

**Proof.** A common time must satisfy every lower and upper bound, and the maximum lower bound is a witness if feasible. The two extreme errors force each shrunk interval. Conversely every intermediate error is bounded by those extremes. Pairwise spreads then cannot exceed δᵢ + δⱼ by the triangle inequality. This does not say how listeners hear consonants.

## 6. Breath and work

**D15.** Let b₀ lie in [0,C]. An event changes a scalar resource by signed amount dᵢ. Charge phonation with a negative amount and recovery with a positive amount. Update bᵢ = min(C,bᵢ₋₁+dᵢ), rejecting values below zero. Let Sᵢ be the prefix sum through i, S₀ = 0. The resource is an abstract planning unit. Translating it into physiology requires singer-specific data. Within-event extrema must be included as checkpoints if a segment can first exhaust and then recover.

### T9. Prefix and suffix certificate

For i ≥ 1 the unconstrained capped recurrence yields

    bᵢ = min( b₀ + Sᵢ,  min over 1 ≤ k ≤ i of (C + Sᵢ − Sₖ) ).

The plan is feasible exactly when every displayed term at every prefix is nonnegative.

**Proof.** At i = 1 the second term is C. For the induction step add dᵢ to all terms for the previous prefix and insert the new term C, corresponding to k = i. Addition distributes over minimum. A finite minimum is nonnegative iff each term is. For capacity 3 and initial 3, increments (+5,−4) end below zero despite a positive total. Recovery before the demand is partly lost at the cap. A net duration or total-energy check misses that obstruction.

**D16. Load across roles.** A singer owns one resource timeline across jobs. In a model with full reset after each admissible gap, a transition may be tested locally. With partial reset, a singer's history matters. A finite rational grid model can track (last job, resource, register, pending obligations) for each named performer and use T6. The finite assumption requires bounded values or a finite number of reachable states, not just finite pitch names.

## 7. Minimum live cast

Let jobs i have positive duration on [sᵢ,eᵢ). Define i → j exactly when eᵢ ≤ sⱼ and the declared rest and role transition permit j immediately after i. A7 applies. The graph is acyclic because start time strictly increases. A feasible performance partitions all jobs into legal paths. A recording with overdubs can reuse one person across simultaneous tracks, so this theorem concerns a live cast.

### T10. Path cover

For n jobs the minimum number of nonempty performers is n − ν, where ν is maximum matching size in a bipartite graph with one left and one right copy of each job and an edge i-left to j-right for each i → j [8].

**Proof.** A performance with k paths gives n−k transitions. A job has at most one predecessor and one successor, so these transitions form a matching. Hence k ≥ n−ν. In the other direction merge the two copies of every job in a maximum matching. Each vertex has in- and out-degree at most one. Time excludes cycles, so the components are directed paths including isolated jobs. Each edge reduces the component count by one, giving n−ν performers, and A7 makes those paths feasible. With no jobs both quantities are zero.

The reference algorithm tries to augment the matching from each new left vertex. Flipping a path from an unmatched left to an unmatched right increases size by one. If a larger matching existed, the symmetric difference with it would split into alternating paths and even cycles, with at least one path containing an extra edge from the larger matching. This would be an augmenting path. At each insertion only the new left vertex can initiate a newly available augmentation relative to a maximum matching on the prior prefix. A recursive alternating search marks each visited right vertex once. This proves the finite algorithm, with O(n³) time for dense instances. The Python implementation targets small scores and is subject to interpreter recursion limits.

### T11. Uniform recovery and density

With only a constant required gap g ≥ 0, pad every job to [sᵢ,eᵢ+g). The maximum padded concurrency is the exact minimum cast.

**Proof.** Jobs sharing a padded instant must use distinct performers. Sort by onset and reuse a performer whose padded end is at or before the next start. Whenever a new performer is needed, all current padded jobs overlap the new one at its start. The number opened then is bounded by the peak. These bounds coincide. If mandatory identities or incompatible role switches are added, the same peak is only a lower bound. Two sequential high notes offered only to an unavailable soloist can be infeasible at any staffing level.

### T12. Exact duet and repair

Suppose two overlapping early jobs end at h ≤ t and two overlapping late jobs start at t ≤ u. Both singers are interchangeable and each requires gap g. There are exactly two possible assignments of the late jobs once early identities are fixed. Feasibility is equivalent to

    h + g ≤ t   and   t + g ≤ u.

**Proof.** Assigning the first free singer first gives precisely these tests. The swapped assignment requires t + g ≤ t and h + g ≤ u, forcing g = 0 and thus also satisfying the first tests. If neither inequality fails, the first assignment is a witness. Lean proves the equivalence over naturals for the disjunction of the two pairings. The musical reduction to two pairings uses the stated overlap assumptions.

If only h may be shortened to e ∈ [l,h], a repair exists iff l ≤ h, l+g ≤ t and t+g ≤ u. Necessity follows by monotonicity and sufficiency by choosing l. The latest possible end is min(h,t−g). The smallest trim is max(0,h+g−t). Require l to preserve a positive job and all mandatory attacks. Core proves existence and the threshold for saturated natural subtraction. This distinguishes a mathematically available trim from an admissible musical edit.

### T13. Robust cast under timing error

For a fixed transition and an uncertainty box, let the largest possible predecessor release be Eᵢ and earliest successor start Sⱼ. If both extremes can occur together, that edge is safe for every realization exactly when Eᵢ+g ≤ Sⱼ.

**Proof.** The inequality dominates every realized pair. If it fails, choose the joint extreme. For a fixed path cover, universal quantification distributes over its edges. Under A7, T10 on the safe edges therefore computes the smallest cast with one assignment for all realizations. With perfectly correlated time shifts, combining separate extrema can reject safe edges. With reassignment after observing the timing, one fixed robust cover may be unnecessarily demanding.

### T14. Coverage for a sustained layer

For a required span [a,b) with a < b, consider candidate hum intervals clipped to this span and sorted by start. Start the frontier at a. Reject if the next nonempty candidate begins beyond the frontier before b. Otherwise extend the frontier to the greater of it and that interval's end. Accept iff it reaches b.

**Proof.** At every step the frontier is the right endpoint of the connected covered interval starting at a. A sorted later start cannot close an earlier open gap. An interval starting at or before the frontier extends coverage exactly as stated. Induction gives necessity and sufficiency. This establishes acoustic support in a binary score model. A performer who must breathe cannot guarantee such coverage alone without a licensed gap. Staggered breathing must also satisfy T9 and cast feasibility. A continuous recorded hum could be an edit.
