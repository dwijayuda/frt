import FRT.Research.SR7IntegratedLaw

namespace FRT.Continuation.SR7.Integrated
open FRT.Continuation
open FRT.Continuation.SR6

theorem scoped_frame_clear (s t : Lifecycle.ScopedState)
    (episodes : t.core.episodes = s.core.episodes)
    (auth : t.auth = s.auth) (good : Lifecycle.FutureClear s) :
    Lifecycle.FutureClear t := by
  unfold Lifecycle.FutureClear at *
  rw [episodes,auth]
  exact good

theorem old_execute_clear (c : Lifecycle.Material.Config) (permit : Material.Permit)
    (s : Lifecycle.Material.State) (e : Lifecycle.Material.BatchEvent)
    (good : Lifecycle.FutureClear s.life) :
    Lifecycle.FutureClear (Lifecycle.Material.execute c permit s e).life := by
  cases e with
  | episode slot q =>
    exact Lifecycle.scoped_future_clear c.catalog s.life slot q good
  | episodeRevoke a k =>
    exact Lifecycle.control_future_clear c.catalog s.life a k false good
  | independentRevoke a k =>
    change Lifecycle.FutureClear (Lifecycle.Material.controlIndependent c s a k false).life
    rw [Lifecycle.Material.controlIndependent_life]
    exact good
  | material q =>
    apply scoped_frame_clear s.life
    · exact Lifecycle.Material.episode_frame c s q
    · change (Lifecycle.Material.attempt c s q).life.auth = s.life.auth
      by_cases yes : Lifecycle.Material.allowed c s q = true <;>
        simp [Lifecycle.Material.attempt,yes]
    · exact good
  | role actor edit =>
    apply scoped_frame_clear s.life
    · exact Lifecycle.role_episode_frame s.life.core actor permit edit
    · rfl
    · exact good

theorem material_execute_clear (c : Material.Config) (permit : Material.Permit)
    (s : Material.State) (e : Material.Event) (good : Lifecycle.FutureClear s.old.life) :
    Lifecycle.FutureClear (Material.execute c permit s e).old.life := by
  cases e with
  | old e => exact old_execute_clear c.old permit s.old e good
  | bundle q =>
    exact scoped_frame_clear s.old.life _ (Material.episode_frame c s q)
      (Material.attempt_frame c s q).1 good
  | revoke actor key =>
    change Lifecycle.FutureClear (Material.control c s actor key false).old.life
    rw [Material.control_old_frame]
    exact good
  | offer _ => exact good
  | flow actor k incoming n =>
    exact scoped_frame_clear s.old.life _
      (Material.resourceFlow_episode_frame c s actor k incoming n)
      (Material.resourceFlow_frame c s actor k incoming n).1 good
  | abstain => exact good

theorem step_clear (c : Config) (s : State) (e : Event)
    (good : Lifecycle.FutureClear s.material.old.life) :
    Lifecycle.FutureClear (execute c s e).material.old.life := by
  cases e with
  | material e => exact material_execute_clear c.material c.rolePermit s.material e good
  | grant a k =>
    change Lifecycle.FutureClear (Material.control c.material s.material a k true).old.life
    rw [Material.control_old_frame]
    exact good
  | report _ _ => exact good
  | endorse _ _ _ _ => exact good

/-- Only known provenance identifiers, authenticated relay and configured
audience are admitted to the stored report log. This is a catalog/authority
invariant, not a theorem that a report is true, independent, or current. -/
def KnownDelivery (c : Config) (d : SocialNorms.Delivery) : Prop :=
  c.material.knownAgent d.relay = true ∧
  d.audience.all c.material.knownAgent = true ∧
  d.payload.origin.any c.knownOrigin = true

def LogKnown (c : Config) (s : State) : Prop :=
  ∀ d ∈ s.log, KnownDelivery c d

theorem admitted_known (c : Config) (s : State) (a : Option Nat)
    (d : SocialNorms.Delivery) (ok : reportReady c s a d = true) :
    KnownDelivery c d := by
  simp only [reportReady,Bool.and_eq_true] at ok
  exact ⟨ok.1.1.1.2,ok.1.1.2,ok.1.2⟩

theorem delivery_log_known (c : Config) (s : State) (a : Option Nat)
    (d : SocialNorms.Delivery) (good : LogKnown c s) :
    LogKnown c (deliver c s a d) := by
  intro x hx
  by_cases ok : reportReady c s a d = true
  · simp only [deliver,ok,ite_true,List.mem_cons] at hx
    rcases hx with eq | hx
    · subst x
      exact admitted_known c s a d ok
    · exact good x hx
  · have no : reportReady c s a d = false := Bool.eq_false_iff.mpr ok
    have stutter := report_denied c s a d no
    rw [stutter] at hx
    exact good x hx

theorem step_log_known (c : Config) (s : State) (e : Event)
    (good : LogKnown c s) : LogKnown c (execute c s e) := by
  cases e with
  | report a d => exact delivery_log_known c s a d good
  | material _ => exact good
  | grant _ _ => exact good
  | endorse _ _ _ _ => exact good

def CrossInvariant (c : Config) (s : State) (supply : Nat → Nat) : Prop :=
  Invariant c s supply ∧ Lifecycle.FutureClear s.material.old.life ∧ LogKnown c s

theorem cross_step (c : Config) (s : State) (e : Event) (supply : Nat → Nat)
    (good : CrossInvariant c s supply) :
    CrossInvariant c (execute c s e) supply :=
  ⟨step_invariant c s e supply good.1,step_clear c s e good.2.1,
    step_log_known c s e good.2.2⟩

theorem cross_fold (c : Config) (s : State) (es : List Event) (supply : Nat → Nat)
    (good : CrossInvariant c s supply) :
    CrossInvariant c (es.foldl (execute c) s) supply := by
  induction es generalizing s with
  | nil => exact good
  | cons e es ih => exact ih (execute c s e) (cross_step c s e supply good)

theorem cross_batch (c : Config) (s : State) (es : List Event) (supply : Nat → Nat)
    (good : CrossInvariant c s supply) : CrossInvariant c (batch c s es) supply :=
  cross_fold c _ _ supply (cross_fold c s _ supply good)

theorem cross_history (c : Config) (s : State) (es : List (List Event)) (supply : Nat → Nat)
    (good : CrossInvariant c s supply) : CrossInvariant c (fullHistory c s es).current supply := by
  have aux : ∀ (h : Prefix State) (rs : List (List Event)),
      CrossInvariant c h.current supply →
      CrossInvariant c (rs.foldl (fullNext c) h).current supply := by
    intro h rs
    induction rs generalizing h with
    | nil => exact id
    | cons e rs ih =>
      intro ok
      exact ih (fullNext c h e) (cross_batch c h.current e supply ok)
  exact aux (Prefix.start s) es good

theorem cross_policy {D Z DA DB : Type} (c : Config) (P : DevicePolicy D Z DA DB)
    (t : Nat) (r : Run State D) (z : Z) (supply : Nat → Nat)
    (good : CrossInvariant c r.history.current supply) :
    CrossInvariant c (fullAdvance c P t r z).history.current supply :=
  cross_batch c r.history.current _ supply good

theorem independent_close_frame (c : Config) (s : State) (slot : Nat)
    (q : Lifecycle.Request) :
    let next := execute c s (.material (.old (.episode slot q)))
    next.material.old.independent = s.material.old.independent ∧
    next.material.old.life.core.duties = s.material.old.life.core.duties ∧
    next.material.old.life.core.projects = s.material.old.life.core.projects ∧
    next.material.old.life.core.book = s.material.old.life.core.book ∧
    next.material.old.receipts = s.material.old.receipts ∧
    next.material.receipts = s.material.receipts ∧
    next.material.grants = s.material.grants ∧
    next.material.commitments = s.material.commitments ∧
    next.log = s.log ∧ next.endorsement = s.endorsement :=
  ⟨rfl,rfl,rfl,rfl,rfl,rfl,rfl,rfl,rfl,rfl⟩

theorem private_wrong_owner (c : Config) (s : State) (a : Option Nat)
    (owner : Nat) (topic : SocialNorms.Topic) (value : Option Bool)
    (wrong : a ≠ some owner) : endorse c s a owner topic value = s := by
  cases s
  simp [endorse,SocialNorms.endorse,normView,wrong]


/-- If every declared admissible seed satisfies the cross-invariant, all
actual admitted histories do too, not just an arbitrary symbolic prefix. -/
theorem domain_cross {Seed : Type} (c : Config) (d : Domain Seed)
    (supply : Nat → Nat) (valid : ∀ a es, d.admissible a es →
      CrossInvariant c (d.initial a) supply) (h : Prefix State)
    (admitted : (fullInformation c d).admissible h) :
    CrossInvariant c h.current supply := by
  obtain ⟨a,es,ok,eq⟩ := admitted
  rw [← eq]
  exact cross_history c (d.initial a) es supply (valid a es ok)

theorem effect_cross (c : Config) (s : State) (es : List Event) (supply : Nat → Nat)
    (good : CrossInvariant c s supply)
    (e : Effect State) (mem : e ∈ effects (execute c) (fun s => portAudit c s.material) s es) :
    CrossInvariant c e.after supply := by
  induction es generalizing s with
  | nil => simp [effects] at mem
  | cons x xs ih =>
    have next := cross_step c s x supply good
    simp only [effects,List.mem_cons] at mem
    rcases mem with eq | rest
    · subst e
      exact next
    · exact ih (execute c s x) next rest

theorem round_effect_cross (c : Config) (h : Prefix State) (es : List Event)
    (supply : Nat → Nat) (good : CrossInvariant c h.current supply)
    (e : Effect State)
    (mem : e ∈ effects (execute c) (fun s => portAudit c s.material) h.current (ordered es)) :
    CrossInvariant c e.after supply :=
  effect_cross c h.current (ordered es) supply good e mem

end FRT.Continuation.SR7.Integrated
