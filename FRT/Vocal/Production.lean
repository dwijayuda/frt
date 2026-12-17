import FRT.Vocal.Core

namespace FRT.Vocal

/- Positive-use expression after dead tracks and guide-only edges have been
removed. Shared subgraphs may be unfolded. Policy is per-label, not a quota. -/
set_option genCtorIdx false in
inductive Render (Token : Type) where
  | take (source : Token)
  | process (operation : Token) (input : Render Token)
  | mix (left right : Render Token)

namespace Render
variable {Token : Type}

def uses : Render Token → List Token
  | .take a => [a]
  | .process op x => op :: uses x
  | .mix x y => uses x ++ uses y

def check (p : Token → Bool) : Render Token → Bool
  | .take a => p a
  | .process op x => p op && check p x
  | .mix x y => check p x && check p y

theorem check_iff (p : Token → Bool) (x : Render Token) :
    check p x = true ↔ ∀ a ∈ uses x, p a = true := by
  induction x with
  | take a => simp [check, uses]
  | process op x ih => simp [check, uses, ih]
  | mix x y ih jh =>
    simp only [check, uses, Bool.and_eq_true, ih, jh, List.mem_append]
    constructor
    · exact fun ⟨l,r⟩ a ha => ha.elim (l a) (r a)
    · exact fun h => ⟨fun a ha => h a (.inl ha), fun a ha => h a (.inr ha)⟩

theorem relaxation (p q : Token → Bool) (x : Render Token)
    (w : ∀ a, p a = true → q a = true) (ok : check p x = true) :
    check q x = true :=
  (check_iff q x).mpr fun a ha => w a ((check_iff p x).mp ok a ha)

end Render

set_option genCtorIdx false in
inductive Label where
  | singing | humming | guideLeak | equalizer | clap | generated

def strict : Label → Bool
  | .singing | .humming | .equalizer => true
  | _ => false

def demo : Render Label :=
  .mix (.take .singing) (.process .equalizer (.take .humming))

example : demo.check strict = true := by decide
example : (Render.mix demo (.take .guideLeak)).check strict = false := by decide

/-- A sensor reporting only duration can miss a production substitution. -/
theorem duration_ambiguous :
    ¬ ∃ d : FRT.Image (fun _ : Label => (9 : Nat)) → Prop,
      ∀ h, d (FRT.toImage (fun _ : Label => (9 : Nat)) h) = (strict h = true) :=
  no_source_decoder (a := .singing) (b := .generated) rfl rfl (by decide)

end FRT.Vocal
