import FRT
import Lean.Util.CollectAxioms
import Lean.Elab.Command

set_option warningAsError true

open Lean Elab Command

-- Audit declarations from the imported FRT modules, including generated names.
run_cmd do
  let env ← getEnv
  let mut count : Nat := 0
  let allowed := [`propext, `Classical.choice, `Quot.sound]
  let declarations := env.constants.toList.filter fun (name, _) =>
    match env.getModuleIdxFor? name with
    | none => false
    | some index => (`FRT).isPrefixOf (env.header.moduleNames[index.toNat]!)
  for (name, info) in declarations.mergeSort (fun left right => left.1.toString ≤ right.1.toString) do
    if info.isUnsafe then
      throwError "Unsafe declaration in FRT: {name}"
    if let .axiomInfo _ := info then
      throwError "Custom axiom in FRT: {name}"
    let dependencies ← collectAxioms name
    for dependency in dependencies do
      unless allowed.contains dependency do
        throwError "{name} depends on unexpected axiom {dependency}"
    if let .thmInfo _ := info then
      logInfo m!"{name}: {dependencies.toList}"
      count := count + 1
  if count == 0 then
    throwError "No FRT theorems found"
  logInfo m!"Audited {count} FRT theorem declarations."

#print axioms FRT.identifiable_iff_fiberConstant
#print axioms FRT.Examples.mechanisms_not_interventionally_equivalent

#print axioms FRT.BinaryChannel.traceWeight_eq_iff
#print axioms FRT.Examples.noisy_interventional_equivalence_iff
#print axioms FRT.BinaryChannel.complemented_trace_swap_eq

#print axioms FRT.Formula.evaluate_iff
#print axioms FRT.Examples.reporting_shift_matches_transformation

#print axioms FRT.Controlled.joint_total
#print axioms FRT.adaptive_equivalence
#print axioms FRT.fixed_of_all_causal
#print axioms FRT.Examples.transformation_shift_adaptively_equivalent
#print axioms FRT.BinaryChannel.reportMixture_injective
#print axioms FRT.BinaryTable.prevalence_interval
#print axioms FRT.BinaryMeasurement.joint_change_bound

#print axioms FRT.Continuation.choice_reversal_excludes_invariant
#print axioms FRT.Continuation.counterfactual_not_identified
#print axioms FRT.Continuation.eventually_fixed_within
#print axioms FRT.Continuation.common_source_consensus
#print axioms FRT.Continuation.Authorization.revoke_blocks
#print axioms FRT.Continuation.fixed_ranking_matches_trace
#print axioms FRT.Continuation.changes_plus_final_rank_le
#print axioms FRT.Continuation.Authorization.denied_history_blocks_joint_action

#print axioms FRT.Continuation.authorized_iff
#print axioms FRT.Continuation.RelationalKernel.replay_denial_blocks
#print axioms FRT.Continuation.RelationalKernel.no_robust_plan_with_blocked_first
#print axioms FRT.Continuation.RelationalKernel.permission_not_identified

#print axioms FRT.Continuation.RelationalKernel.uniform_iff_cellwise
#print axioms FRT.Continuation.RelationalKernel.robust_policy_one_iff_uniform
#print axioms FRT.Continuation.RelationalKernel.no_unconditional_future_permission

#print axioms FRT.Continuation.RelationalKernel.canSynthesize_iff_uniform

#print axioms FRT.Continuation.RelationalKernel.canHorizon_iff_robustPolicy
#print axioms FRT.Continuation.RelationalKernel.horizonPolicy_sound

#print axioms FRT.Continuation.RelationalKernel.canWithin_iff_robustStopping
#print axioms FRT.Continuation.RelationalKernel.canCellWithin_monotone
#print axioms FRT.Continuation.RelationalKernel.revoke_at_execution_aborts

#print axioms FRT.Continuation.RelationalKernel.canControlWithin_iff_robustControl
#print axioms FRT.Continuation.RelationalKernel.blocked_world_prevents_cell_success

#print axioms FRT.IncompleteBinaryTable.prevalence_interval
#print axioms FRT.IncompleteBinaryTable.positive_contrast_iff
#print axioms FRT.Continuation.reversal_with_belief_anchor
#print axioms FRT.Continuation.RelationalKernel.inconsistent_history_no_proposal

#print axioms FRT.Paired.changes_iff_overlap
#print axioms FRT.Paired.minimum_change_attainable
#print axioms FRT.Continuation.mechanisms_choice_equivalent
#print axioms FRT.Continuation.local_conflict_A

#print axioms FRT.BinaryMeasurement.exact_report_distance
#print axioms FRT.BinaryMeasurement.ambiguity_with_drift
#print axioms FRT.BinaryMeasurement.contrast_with_drift

#print axioms FRT.Continuation.Probabilistic.evidence_permutation
#print axioms FRT.Continuation.Probabilistic.formation_run_total
#print axioms FRT.Continuation.Probabilistic.choice_strict
#print axioms FRT.Continuation.Probabilistic.report_trace_equivalence
#print axioms FRT.Continuation.Probabilistic.formation_swap_suffix_gain
#print axioms FRT.Continuation.Probabilistic.reported_swap_gap
#print axioms FRT.Continuation.Probabilistic.retention_identified_from_two_lags
#print axioms FRT.Continuation.Probabilistic.copy_ratio_of_retention
#print axioms FRT.Continuation.Probabilistic.moment_gap
#print axioms FRT.Continuation.Probabilistic.drift_retention_bounds
#print axioms FRT.Continuation.Probabilistic.reciprocal_total
#print axioms FRT.Continuation.Probabilistic.strict_disagreement_contraction
#print axioms FRT.Continuation.Probabilistic.localMove_norm
#print axioms FRT.Continuation.Probabilistic.selection_accepts_only_agreement

#print axioms FRT.Continuation.Attributes.best_iff_of_coefficients
#print axioms FRT.Continuation.Attributes.compatible_iff_anchored_scores
#print axioms FRT.Continuation.Attributes.candidates_no_gaps
#print axioms FRT.Continuation.Attributes.signed_change_iff
#print axioms FRT.Continuation.Attributes.candidate_change_iff
#print axioms FRT.Continuation.Attributes.bounded_drift_iff
#print axioms FRT.Continuation.Concern.within_scoreBounds
#print axioms FRT.Continuation.Concern.within_responseBounds
#print axioms FRT.Continuation.Concern.responseBounds_exact
#print axioms FRT.Continuation.Concern.repair_at_violations
#print axioms FRT.Continuation.Concern.Repair.violations_le
#print axioms FRT.Continuation.Concern.scoreCells_exact
#print axioms FRT.Continuation.Concern.responsesWithErrors_exact
#print axioms FRT.Continuation.Concern.feasibleWithErrors_zero_iff
#print axioms FRT.Continuation.PluralAgency.preservesAll_iff_no_cycle
#print axioms FRT.Continuation.PluralAgency.retained_exists
#print axioms FRT.Continuation.PluralAgency.retained_iff_no_incoming
#print axioms FRT.Continuation.PluralAgency.robust_knowledge_iff
#print axioms FRT.Continuation.AgencyIntervention.performed_allowed
#print axioms FRT.Continuation.AgencyIntervention.replay_eq_iff_no_overrides
#print axioms FRT.Continuation.AgencyIntervention.performedReplay_eq_iff_same_along
#print axioms FRT.Continuation.AgencyIntervention.redirect_preserves_actual_replay
#print axioms FRT.Continuation.AgencyIntervention.redirect_performed_independent_of_proposal
#print axioms FRT.Continuation.AgencyIntervention.redirect_erases_policy_variation
#print axioms FRT.Continuation.Concern.same_ordinary_responses
#print axioms FRT.Continuation.Concern.zero_private_return_separates
#print axioms FRT.Continuation.Probabilistic.Mixtures.determinant_eq_dispersion
#print axioms FRT.Continuation.Probabilistic.Mixtures.strict_iff_heterogeneous

#print axioms FRT.Continuation.Probabilistic.Recall.recall_choice_path_eq
#print axioms FRT.Continuation.Probabilistic.Recall.guaranteed_delivery_separates

#print axioms FRT.Continuation.Communication.adaptive_trace_eq
#print axioms FRT.Continuation.Communication.opposed_attraction_same_adaptive_evidence
#print axioms FRT.Continuation.Communication.mirrored_observations_same_partition
#print axioms FRT.Continuation.Communication.meeting_and_commitment_do_not_extend_scope

#print axioms FRT.Continuation.Communication.evolving_rivals_same_evidence

#print axioms FRT.Continuation.Communication.no_observed_cycle
#print axioms FRT.Continuation.Communication.hidden_parent_excludes
#print axioms FRT.Continuation.Communication.Provenance.posterior_add_copy
#print axioms FRT.Continuation.Scheduling.run_only_permitted
#print axioms FRT.Continuation.Scheduling.run_conserves_credits
#print axioms FRT.Continuation.Scheduling.exit_blocks_any_later_offer
#print axioms FRT.Continuation.Capabilities.bundle_on
#print axioms FRT.Continuation.Capabilities.all_goals_joint_iff
#print axioms FRT.Continuation.PortableCapability.canPrepare_iff
#print axioms FRT.Continuation.PortableCapability.canPrepare_alternative_methods
#print axioms FRT.Continuation.PortableCapability.runnable_after_exit_iff
#print axioms FRT.Continuation.PortableCapability.runnable_after_revoke_iff
#print axioms FRT.Continuation.PortableCapability.runnable_of_more_skills
#print axioms FRT.Continuation.PortableCapability.fits_iff
#print axioms FRT.Continuation.PortableCapability.canPrepare_permitted_routes
#print axioms FRT.Continuation.Scheduling.two_tasks_require_two_credits
#print axioms FRT.Continuation.PracticeTransfer.train_lookup
#print axioms FRT.Continuation.PracticeTransfer.rehearsal_agreement
#print axioms FRT.Continuation.PracticeTransfer.transfer_under_stable_interpretation
#print axioms FRT.Continuation.PracticeTransfer.response_permitted
#print axioms FRT.Continuation.PracticeTransfer.denied_response
#print axioms FRT.Continuation.supported_iff_nonempty_unanimous
#print axioms FRT.Continuation.opposed_candidates_force_ambiguity

#print axioms FRT.forced_eq_of_closed

#print axioms FRT.Continuation.LivingWorld.spend_conserves
#print axioms FRT.Continuation.LivingWorld.spend_impossible
#print axioms FRT.Continuation.LivingWorld.refusal_blocks_formation
#print axioms FRT.Continuation.LivingWorld.closed_pair_stays_closed
#print axioms FRT.Continuation.LivingWorld.end_is_unilateral
#print axioms FRT.Continuation.LivingWorld.stale_observation_invariant

#print axioms FRT.AutonomousTown.noContactPreservesMemory
#print axioms FRT.AutonomousTown.localDecisionInvariant
#print axioms FRT.AutonomousTown.replayPreservesUnseen
#print axioms FRT.AutonomousTown.retainFor_exact
#print axioms FRT.AutonomousTown.capBeforeFilterHidesVisible

#print axioms FRT.Continuation.PersistenceExit.sharp_additions
#print axioms FRT.Continuation.PersistenceExit.selective_record_iff
#print axioms FRT.Continuation.PersistenceExit.sharp_selective_additions
#print axioms FRT.Continuation.PersistenceExit.live_episode_closes_without_resources
#print axioms FRT.Continuation.CommitmentInteraction.difference_of_differences
#print axioms FRT.Continuation.CommitmentInteraction.possible_iff
#print axioms FRT.Continuation.CommitmentInteraction.sharp_cohort_bounds
#print axioms FRT.Continuation.RelationshipEpisodes.guarded_formation_requires_both_scopes
#print axioms FRT.Continuation.RelationshipEpisodes.guarded_close_without_contact
#print axioms FRT.Continuation.RelationshipEpisodes.blocked_formation_cancels
#print axioms FRT.Continuation.RelationshipEpisodes.stale_guarded_events
