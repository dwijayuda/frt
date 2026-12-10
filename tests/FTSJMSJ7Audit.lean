import FTSJM
import Lean.Util.CollectAxioms
import Lean.Elab.Command

set_option warningAsError true
open Lean Elab Command

run_cmd do
  let env ← getEnv
  let roots := [`FTSJM.SJ7.kar01,`FTSJM.SJ7.kar02,`FTSJM.SJ7.kar05,
    `FTSJM.SJ7.kar06,`FTSJM.SJ7.kar07,`FTSJM.SJ7.kar11,`FTSJM.SJ7.kar12,
    `FTSJM.SJ7.kar14,`FTSJM.SJ7.kar22,`FTSJM.SJ7.kar23,`FTSJM.SJ7.kar24]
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
      if let .thmInfo _ := info then
        count := count + 1
  for name in roots do
    let some info := env.find? name | throwError "Missing adopted root {name}"
    unless (match info with | .thmInfo _ => true | _ => false) do
      throwError "Not a theorem: {name}"
    let deps ← collectAxioms name
    logInfo m!"SJ7_ROOT {name}: {deps.toList}"
  logInfo m!"SJ7_AUDIT {roots.length} roots, {count} theorem declarations"

