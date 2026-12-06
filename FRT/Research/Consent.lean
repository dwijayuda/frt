import Std

namespace FRT.Continuation

/-- Scoped, voluntary authorization as a normative protocol state. Grants are not inferred
    from preference, relationship status, prior behavior or commitment. -/
structure Authorization (Agent : Type u) (Scope : Type v) where
  active : Agent → Bool
  granted : Agent → Scope → Bool

namespace Authorization

variable {Agent : Type u} {Scope : Type v}

/-- Nonempty participation and current authorization by every required participant. -/
def Permits (s : Authorization Agent Scope) (participants : Agent → Prop)
    (scope : Scope) : Prop :=
  (∃ i, participants i) ∧ ∀ i, participants i → s.active i = true ∧ s.granted i scope = true

variable [DecidableEq Agent] [DecidableEq Scope]

/-- The event is an explicit grant by the specified agent; inactive agents cannot grant. -/
def grant (s : Authorization Agent Scope) (who : Agent) (scope : Scope) :
    Authorization Agent Scope :=
  { s with granted := fun i k =>
      if i = who ∧ k = scope ∧ s.active who = true then true else s.granted i k }

def revoke (s : Authorization Agent Scope) (who : Agent) (scope : Scope) :
    Authorization Agent Scope :=
  { s with granted := fun i k => if i = who ∧ k = scope then false else s.granted i k }

/-- Leaving clears all grants by that agent. It is always a defined operation. -/
def exit (s : Authorization Agent Scope) (who : Agent) : Authorization Agent Scope :=
  ⟨fun i => if i = who then false else s.active i,
    fun i k => if i = who then false else s.granted i k⟩

/-- Rejoining does not restore old grants; a fresh grant is required. -/
def rejoin (s : Authorization Agent Scope) (who : Agent) : Authorization Agent Scope :=
  ⟨fun i => if i = who then true else s.active i,
    fun i k => if i = who then false else s.granted i k⟩

theorem grant_other_scope (s : Authorization Agent Scope) (who : Agent) {k scope : Scope}
    (different : k ≠ scope) :
    (s.grant who scope).granted who k = s.granted who k := by
  simp [grant, different]

theorem grant_other_agent (s : Authorization Agent Scope) {i who : Agent}
    (different : i ≠ who) (scope k : Scope) :
    (s.grant who scope).granted i k = s.granted i k := by
  simp [grant, different]

theorem active_grant (s : Authorization Agent Scope) (who : Agent) (scope : Scope)
    (active : s.active who = true) : (s.grant who scope).granted who scope = true := by
  simp [grant, active]

theorem revoke_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.revoke who scope).Permits participants scope := by
  intro permitted
  have denied : (s.revoke who scope).granted who scope = false := by simp [revoke]
  exact Bool.noConfusion (denied.symm.trans (permitted.2 who member).2)

omit [DecidableEq Scope] in
theorem exit_blocks (s : Authorization Agent Scope) {participants : Agent → Prop}
    {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.exit who).Permits participants scope := by
  intro permitted
  have inactive : (s.exit who).active who = false := by simp [exit]
  exact Bool.noConfusion (inactive.symm.trans (permitted.2 who member).1)

omit [DecidableEq Scope] in
theorem rejoin_requires_fresh_grant (s : Authorization Agent Scope)
    {participants : Agent → Prop} {who : Agent} (member : participants who) (scope : Scope) :
    ¬ (s.rejoin who).Permits participants scope := by
  intro permitted
  have denied : (s.rejoin who).granted who scope = false := by simp [rejoin]
  exact Bool.noConfusion (denied.symm.trans (permitted.2 who member).2)

theorem exit_then_grant_does_not_restore (s : Authorization Agent Scope)
    (who : Agent) (scope : Scope) :
    ((s.exit who).grant who scope).granted who scope = false := by
  simp [grant, exit]

/-- A withdrawn scoped permission cannot be replaced merely by granting a different scope. -/
theorem other_scope_does_not_restore (s : Authorization Agent Scope)
    (who : Agent) {revoked other : Scope} (different : revoked ≠ other) :
    ((s.revoke who revoked).grant who other).granted who revoked = false := by
  rw [grant_other_scope _ _ different]
  simp [revoke]

end Authorization
end FRT.Continuation
