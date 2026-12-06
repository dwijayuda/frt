import Std

namespace FRT

def FiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) : Prop :=
  ∀ h k, observe h = observe k → target h = target k

abbrev Image {H : Type u} {O : Type v} (observe : H → O) :=
  {o : O // ∃ h, observe h = o}

def toImage {H : Type u} {O : Type v} (observe : H → O) (h : H) : Image observe :=
  ⟨observe h, ⟨h, rfl⟩⟩

theorem identifiable_iff_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) :
    (∃ decode : Image observe → Y, ∀ h, decode (toImage observe h) = target h) ↔
      FiberConstant observe target := by
  constructor
  · rintro ⟨decode, correct⟩ h k same
    have images : toImage observe h = toImage observe k := Subtype.ext same
    exact (correct h).symm.trans ((congrArg decode images).trans (correct k))
  · intro constant
    refine ⟨fun o => target (Classical.choose o.property), fun h => ?_⟩
    exact constant _ h (Classical.choose_spec (toImage observe h).property)

theorem totalDecoder_of_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y)
    (fallback : Y) (constant : FiberConstant observe target) :
    ∃ decode : O → Y, ∀ h, decode (observe h) = target h := by
  classical
  obtain ⟨decode, correct⟩ := (identifiable_iff_fiberConstant observe target).mpr constant
  refine ⟨fun o => if reached : ∃ h, observe h = o then decode ⟨o, reached⟩ else fallback, ?_⟩
  intro h
  have reached : ∃ k, observe k = observe h := ⟨h, rfl⟩
  simp only [dite_eq_left reached]
  exact correct h

theorem no_image_decoder {H : Type u} {O : Type v} {Y : Type w} {observe : H → O} {target : H → Y}
    {h k : H} (same : observe h = observe k) (different : target h ≠ target k) :
    ¬ ∃ decode : Image observe → Y, ∀ z, decode (toImage observe z) = target z :=
  fun ⟨decode, correct⟩ =>
    different ((correct h).symm.trans
      ((congrArg decode (Subtype.ext same : toImage observe h = toImage observe k)).trans
        (correct k)))

end FRT
