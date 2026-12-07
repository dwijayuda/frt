import FRT.Epistemic.Knowledge

namespace FRT.Continuation.PluralAgency

variable {Act : Type u} {View : Type v}

/-- Include a directed priority when a considered view asserts it. The view may
    include world facts and an ethical account at the current history. -/
def cited (considered : View → Prop) (judges : View → Act → Act → Prop) (a b : Act) : Prop :=
  ∃ view, considered view ∧ judges view a b

/-- An unavailable action may neither be considered nor mediate another comparison. -/
def onMenu (eligible : Act → Prop) (priority : Act → Act → Prop) (a b : Act) : Prop :=
  eligible a ∧ eligible b ∧ priority a b

/-- A nonempty chain of stated strict priorities, from higher to lower. -/
inductive Chain (edge : Act → Act → Prop) : Act → Act → Prop where
  | edge {a b} : edge a b → Chain edge a b
  | tail {a b c} : Chain edge a b → edge b c → Chain edge a c

namespace Chain

variable {priority : Act → Act → Prop} {a b c : Act}

theorem append (first : Chain priority a b) (second : Chain priority b c) : Chain priority a c := by
  induction second with
  | edge e => exact .tail first e
  | tail _ e ih => exact .tail ih e

theorem lift {ranking : Act → Act → Prop}
    (transitive : ∀ x y z, ranking x y → ranking y z → ranking x z)
    (includes : ∀ x y, priority x y → ranking x y) (path : Chain priority a b) : ranking a b := by
  induction path with
  | edge e => exact includes _ _ e
  | tail _ e ih => exact transitive _ _ _ ih (includes _ _ e)

theorem endpoints {eligible : Act → Prop} (path : Chain (onMenu eligible priority) a b) :
    eligible a ∧ eligible b := by
  induction path with
  | edge e => exact ⟨e.1, e.2.1⟩
  | tail _ e ih => exact ⟨ih.1, e.2.1⟩

end Chain

def PreservesAll (priority : Act → Act → Prop) : Prop :=
  ∃ ranking : Act → Act → Prop,
    (∀ a, ¬ ranking a a) ∧
    (∀ a b c, ranking a b → ranking b c → ranking a c) ∧
    (∀ a b, priority a b → ranking a b)

/-- PA01. An irreflexive, transitive extension exists exactly in the absence
    of a cycle. Completeness and comparisons of strength are unnecessary. -/
theorem preservesAll_iff_no_cycle (priority : Act → Act → Prop) :
    PreservesAll priority ↔ ∀ a, ¬ Chain priority a a := by
  constructor
  · rintro ⟨ranking, irreflexive, transitive, includes⟩ a cycle
    exact irreflexive a (cycle.lift transitive includes)
  · intro noCycle
    exact ⟨Chain priority, noCycle, fun _ _ _ ab bc => ab.append bc, fun _ _ e => .edge e⟩

/-- A chain from one action to another is decisive for this rule only when
    there is no return chain. The rule carries no ranking within a cycle. -/
def oneWay (priority : Act → Act → Prop) (a b : Act) : Prop :=
  Chain priority a b ∧ ¬ Chain priority b a

theorem oneWay_transitive {priority : Act → Act → Prop} {a b c : Act}
    (ab : oneWay priority a b) (bc : oneWay priority b c) : oneWay priority a c :=
  ⟨ab.1.append bc.1, fun ca => ab.2 (bc.1.append ca)⟩

def Retained (priority : Act → Act → Prop) (eligible : Act → Prop) (a : Act) : Prop :=
  eligible a ∧ ∀ b, ¬ oneWay (onMenu eligible priority) b a

private theorem undominated_exists (better : Act → Act → Prop)
    (irreflexive : ∀ a, ¬ better a a)
    (transitive : ∀ a b c, better a b → better b c → better a c)
    (menu : List Act) (nonempty : menu ≠ []) :
    ∃ a ∈ menu, ∀ b ∈ menu, ¬ better b a := by
  classical
  induction menu with
  | nil => exact False.elim (nonempty rfl)
  | cons first rest ih =>
    by_cases empty : rest = []
    · subst rest
      exact ⟨first, by simp, by simpa using irreflexive first⟩
    · obtain ⟨best, inside, maximal⟩ := ih empty
      by_cases wins : better first best
      · refine ⟨first, by simp, ?_⟩
        intro b member beats
        rcases List.mem_cons.mp member with same | inRest
        · subst b
          exact irreflexive first beats
        · exact maximal b inRest (transitive _ _ _ beats wins)
      · refine ⟨best, List.mem_cons.mpr (Or.inr inside), ?_⟩
        intro b member beats
        rcases List.mem_cons.mp member with same | inRest
        · subst b
          exact wins beats
        · exact maximal b inRest beats

/-- PA02. Every nonempty finite eligible menu contains an option outside any
    one-way domination. This includes menus with irremovable cyclic disagreement. -/
theorem retained_exists (priority : Act → Act → Prop) (menu : List Act) (nonempty : menu ≠ []) :
    ∃ a, Retained priority (fun b => b ∈ menu) a := by
  let edge := onMenu (fun b => b ∈ menu) priority
  obtain ⟨a, inside, maximal⟩ := undominated_exists (oneWay edge)
    (fun _ h => h.2 h.1) (fun _ _ _ => oneWay_transitive) menu nonempty
  exact ⟨a, inside, fun b h => maximal b h.1.endpoints.1 h⟩

/-- Without cycles, the retained options are exactly those with no incoming
    direct priority on the eligible menu. -/
theorem retained_iff_no_incoming {priority : Act → Act → Prop} {eligible : Act → Prop}
    (noCycle : ∀ a, ¬ Chain (onMenu eligible priority) a a) (a : Act) :
    Retained priority eligible a ↔ eligible a ∧ ∀ b, ¬ onMenu eligible priority b a := by
  constructor
  · rintro ⟨inside, maximal⟩
    refine ⟨inside, fun b incoming => maximal b ⟨.edge incoming, ?_⟩⟩
    intro back
    exact noCycle a (back.append (.edge incoming))
  · rintro ⟨inside, noIncoming⟩
    refine ⟨inside, fun _ dominated => ?_⟩
    cases dominated.1 with
    | edge e => exact noIncoming _ e
    | tail _ e => exact noIncoming _ e

/-- Add a set of live interpretations without changing any agent's factual record.
    This product assumes the considered accounts do not depend on the factual history. -/
def withInterpretations (M : FRT.Information A H O) (live : View → Prop) :
    FRT.Information A (H × View) O where
  admissible pair := M.admissible pair.1 ∧ live pair.2
  observe i t pair := M.observe i t pair.1

/-- PA03. Robust knowledge across interpretations is exactly knowledge under
    each considered interpretation, with explicit nonemptiness for a warranted claim. -/
theorem robust_knowledge_iff (M : FRT.Information A H O) (live : View → Prop)
    (claim : H → View → Prop) (i : A) (t : FRT.Time) (h : H) (view : View) :
    ((∃ v, live v) ∧
      (withInterpretations M live).Knows i t (fun pair => claim pair.1 pair.2) (h, view)) ↔
      (∃ v, live v) ∧ ∀ v, live v → M.Knows i t (fun k => claim k v) h := by
  constructor
  · rintro ⟨hasView, knows⟩
    exact ⟨hasView, fun v hv k hk same => knows (k, v) ⟨hk, hv⟩ same⟩
  · rintro ⟨hasView, all⟩
    exact ⟨hasView, fun pair admissible same =>
      all pair.2 admissible.2 pair.1 admissible.1 same⟩

end FRT.Continuation.PluralAgency
