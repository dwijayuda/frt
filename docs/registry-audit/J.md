# Source audit J — identification and additional question families

Source-local signatures, not a new build.

## Theorems/Identifiability

Blob `7e85629fe78270e037974bc1cd55e0d8610a0487`.

- K03 — [`identifiable_iff_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L14)

```lean
theorem identifiable_iff_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y) :
    (∃ decode : Image observe → Y, ∀ h, decode (toImage observe h) = target h) ↔
      FiberConstant observe target
```

- K03 — [`totalDecoder_of_fiberConstant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L25)

```lean
theorem totalDecoder_of_fiberConstant {H : Type u} {O : Type v} {Y : Type w} (observe : H → O) (target : H → Y)
    (fallback : Y) (constant : FiberConstant observe target) :
    ∃ decode : O → Y, ∀ h, decode (observe h) = target h
```

- K03 — [`no_image_decoder`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Theorems/Identifiability.lean#L36)

```lean
theorem no_image_decoder {H : Type u} {O : Type v} {Y : Type w} {observe : H → O} {target : H → Y}
    {h k : H} (same : observe h = observe k) (different : target h ≠ target k) :
    ¬ ∃ decode : Image observe → Y, ∀ z, decode (toImage observe z) = target z
```

## Examples/Epistemic

Blob `7c349866b68ec95e35a2fdb760365084171dae25`.

- K02 — [`mutual_without_common`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Examples/Epistemic.lean#L53)

```lean
theorem mutual_without_common :
    commonModel.Mutual group 0 beforeLast 0 ∧ ¬ commonModel.Common group 0 beforeLast 0
```

## Core/Transition

Blob `1754fb6c0ed75ddd093dea533a874c38884bff8b`.

- X01 — [`strict_invariant`](https://github.com/dwijayuda/frt/blob/acfabe12870058e8914c284a50d1da6953d6300e/FRT/Core/Transition.lean#L43)

```lean
theorem strict_invariant {X : Type u} {p q : X → X → Prop}
    (stable : ∀ x y, p x y ↔ q x y) (x y : X) :
    Strict p x y ↔ Strict q x y
```
