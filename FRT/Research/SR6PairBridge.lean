import FRT.Research.SR6Material

namespace FRT.Continuation.SR6.Material

open FRT.Continuation

/-- A *named* embedding of one old support slot, not an identification of
    unrelated action scopes. New key (slot,1) belongs to the separate bundle
    grant port. Old duty, contact and project remain on their original ports. -/
def pairTemplate (c : Lifecycle.Material.Config) (slot : Nat) : Template :=
  let p := c.catalog.pair slot
  ⟨1,p.left,[p.right],[],p.members,[p.right],c.institutions (.support slot),
    p.members,c.demand (.support slot)⟩

def pairConfig (c : Lifecycle.Material.Config) (slot : Nat) : Config where
  old := c
  lookup := fun n => if n = slot then some (pairTemplate c slot) else none
  knownAgent := fun _ => true
  knownResource := fun _ => true
  structural := fun s _ => Lifecycle.Material.structural c s (.support slot)
  willing := fun _ i _ => c.willing i (.support slot)
  controllerPermit := fun _ _ i => c.controllerPermit (.support slot) i
  institutionPermit := fun _ _ i => c.institutionPermit (.support slot) i
  keyPermit := fun _ _ k => c.keyPermit (.support slot) k
  offered := fun _ _ => c.offered (.support slot)
  access := fun _ _ => c.access (.support slot)

def liftPair (s : Old) (slot : Nat) : State :=
  ⟨s,fun i k => decide (k = (slot,1)) && s.independent i (1,slot),[],[]⟩

def pairRequest (slot : Nat) (actor : Option Nat) (claimed : List Nat) : Request :=
  ⟨actor,(slot,1),(slot,1),claimed⟩

def oldRequest (slot : Nat) (actor : Option Nat) (claimed : List Nat) : Lifecycle.Material.Request :=
  ⟨actor,.support slot,.inr (1,slot),claimed⟩

theorem pair_template (c : Lifecycle.Material.Config) (slot : Nat) :
    template (pairConfig c slot) (slot,1) = pairTemplate c slot := by
  simp [template,pairConfig]

theorem pair_known (c : Lifecycle.Material.Config) (slot : Nat)
    (distinct : (c.catalog.pair slot).left ≠ (c.catalog.pair slot).right) :
    known (pairConfig c slot) (slot,1) = true := by
  simp [known,pairConfig,pairTemplate,Template.principals,Lifecycle.Pair.members,distinct]

theorem pair_allowed (c : Lifecycle.Material.Config) (s : Old) (slot : Nat)
    (actor : Option Nat) (claimed : List Nat)
    (distinct : (c.catalog.pair slot).left ≠ (c.catalog.pair slot).right) :
    allowed (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed) =
      Lifecycle.Material.allowed c s (oldRequest slot actor claimed) := by
  have kn := pair_known c slot distinct
  have parts : Lifecycle.Material.participants c.catalog (.support slot) = (c.catalog.pair slot).members := rfl
  have initiators : Lifecycle.Material.initiators c.catalog (.support slot) = [(c.catalog.pair slot).left] := rfl
  have scope : Lifecycle.Material.scope (.support slot) = .inr (1,slot) := rfl
  simp only [allowed,Lifecycle.Material.allowed,ResourceAllocation.Rules.allowed,
    ResourceAllocation.Rules.actual,ResourceAllocation.Rules.controllerSet,
    RelationalKernel.allowed,SocialRoles.Contract.kernel,SocialRoles.Contract.gate,
    SocialRoles.Contract.validate,view,auth,liftPair,rules,pairRequest,oldRequest,
    Lifecycle.Material.materialView,Lifecycle.Material.rules,footprint,pair_template,
    pairTemplate,Template.principals,Lifecycle.Pair.members,kn,parts,initiators,scope]
  cases claimed with
  | nil => rfl
  | cons a rest =>
    simp [authorized,Lifecycle.Material.auth,pairConfig,kn]

/-- Only the receipt namespace needs an explicit projection. It is valid
    for the named pair-support lift (fresh bundle receipt port), not arbitrary
    bundles, and preserves the declared original observer list. -/
def projectPair (s : State) (slot : Nat) : Old :=
  {s.old with receipts :=
    s.receipts.map (fun r => (⟨Lifecycle.Material.Act.support slot,r.audience⟩ :
      SocialRoles.Receipt Nat Lifecycle.Material.Act)) ++ s.old.receipts}

theorem pair_project_initial (s : Old) (slot : Nat) :
    projectPair (liftPair s slot) slot = s := rfl

theorem pair_step (c : Lifecycle.Material.Config) (s : Old) (slot : Nat)
    (actor : Option Nat) (claimed : List Nat)
    (distinct : (c.catalog.pair slot).left ≠ (c.catalog.pair slot).right) :
    projectPair (attempt (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed)) slot =
      Lifecycle.Material.attempt c s (oldRequest slot actor claimed) := by
  have eq := pair_allowed c s slot actor claimed distinct
  cases h : Lifecycle.Material.allowed c s (oldRequest slot actor claimed) with
  | false =>
    have no : allowed (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed) = false :=
      eq.trans h
    rw [denied_stutters _ _ _ no,Lifecycle.Material.denied_stutters _ _ _ h,pair_project_initial]
  | true =>
    have yes : allowed (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed) = true :=
      eq.trans h
    have receipt := admitted_receipt (pairConfig c slot) (liftPair s slot) (pairRequest slot actor claimed) yes
    have newAllowed : (rules (pairConfig c slot) (liftPair s slot)).allowed
        (view (liftPair s slot)) (pairRequest slot actor claimed) = true := yes
    have oldAllowed : (Lifecycle.Material.rules c s).allowed
        (Lifecycle.Material.materialView s) (oldRequest slot actor claimed) = true := h
    have kernel := (Lifecycle.Material.rules c s).allowed_kernel _ _ oldAllowed
    unfold projectPair
    rw [receipt]
    simp only [attempt,yes,ite_true,ResourceAllocation.Rules.attempt,newAllowed,
      Lifecycle.Material.attempt,h,oldAllowed]
    rw [RelationalKernel.attempt_permitted_world _ _ _ kernel]
    simp only [liftPair,pairRequest,oldRequest,footprint,pair_template,pairTemplate,
      Template.principals,Lifecycle.Pair.members,rules,view,
      Lifecycle.Material.rules,Lifecycle.Material.materialView,
      SocialRoles.Contract.kernel,List.map_cons,List.map_nil,List.cons_append,List.nil_append]
    congr 1
    funext i
    by_cases hi : i = (c.catalog.pair slot).right <;> simp [hi,Lifecycle.Material.deliveryEffect]

end FRT.Continuation.SR6.Material
