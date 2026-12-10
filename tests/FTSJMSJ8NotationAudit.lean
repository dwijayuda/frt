import FTSJM.SJ8.Notation
import Lean.Util.CollectAxioms
import Lean.Elab.Command

set_option warningAsError true
open Lean Elab Command

run_cmd do
  let env ← getEnv
  let roots := [`FTSJM.SJ8.int02_order,`FTSJM.SJ8.int02_duration,
    `FTSJM.SJ8.int03_key,`FTSJM.SJ8.int04_partition,
    `FTSJM.SJ8.int05_projection,`FTSJM.SJ8.int06_certify,
    `FTSJM.SJ8.int08_context_witness,
    `FTSJM.SJ8.Notation.int03_finite_binding,`FTSJM.SJ8.Notation.int07_finite_reader,
    `FTSJM.SJ8.Notation.int04_finite_attacks,`FTSJM.SJ8.Notation.int04_reattack,
    `FTSJM.SJ8.Notation.int04_split,`FTSJM.SJ8.Notation.int08_finite_projection]
  let allowed := [`propext,`Classical.choice,`Quot.sound]
  let mut count : Nat := 0
  for (name, info) in env.constants.toList do
    let some idx := env.getModuleIdxFor? name | continue
    if (`FTSJM).isPrefixOf (env.header.moduleNames[idx.toNat]!) then
      if info.isUnsafe then throwError "Unsafe FTSJM declaration {name}"
      if let .axiomInfo _ := info then throwError "Custom FTSJM axiom {name}"
      let deps ← collectAxioms name
      for dep in deps do
        unless allowed.contains dep do
          throwError "{name} depends on unexpected axiom {dep}"
      if let .thmInfo _ := info then count := count + 1
  for name in roots do
    let some info := env.find? name | throwError "Missing adopted root {name}"
    unless (match info with | .thmInfo _ => true | _ => false) do
      throwError "Not a theorem: {name}"
    logInfo m!"SJ8_ROOT {name}: {(← collectAxioms name).toList}"
  logInfo m!"SJ8_AUDIT {roots.length} initial and finite notation roots, {count} FTSJM theorem declarations"
