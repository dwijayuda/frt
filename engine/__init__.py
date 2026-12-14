"""Structured, synthetic-only FRT reasoning interface."""
from itertools import product

from simulations.communication_release import (
    classify, mass_from_flags, origin_flags, schedule, visible_links,
)
from simulations.commitment_interaction import interaction_witnesses
from simulations.persistence_exit import Observation, SelectiveOpening, selective_additional_moves_bounds


class RequestError(ValueError):
    """The request lies outside the validated teaching API schema."""


def fields(value, *names):
    if not isinstance(value, dict) or set(value) != set(names):
        raise RequestError(f"Expected exactly these fields: {', '.join(names)}")
    return value


def items(value, size=256):
    if not isinstance(value, list) or len(value) > size:
        raise RequestError(f"Expected a list with at most {size} entries")
    return value


def natural(value):
    if type(value) is not int or not 0 <= value <= 65535:
        raise RequestError("Expected a natural number from 0 to 65535")
    return value


def flag(value):
    if type(value) is not bool:
        raise RequestError("Expected a boolean")
    return value


def enum(value, *names):
    if value not in names:
        raise RequestError(f"Expected one of: {', '.join(names)}")
    return value


def unique_naturals(value):
    result = [natural(i) for i in items(value)]
    if len(set(result)) != len(result):
        raise RequestError("Identifiers must be unique")
    return result


def graph(data):
    fields(data, "visible", "links")
    visible = unique_naturals(data["visible"])
    links = []
    for row in items(data["links"]):
        fields(row, "parent", "child", "kind")
        links.append({
            "parent": natural(row["parent"]),
            "child": natural(row["child"]),
            "kind": enum(row["kind"], "reply", "clarification", "repair"),
        })
    return {"links": visible_links(visible, links)}


def provenance(data):
    fields(data, "roster", "copies")
    roster = unique_naturals(data["roster"])
    copies = []
    for row in items(data["copies"]):
        fields(row, "source", "channel", "bit")
        source = natural(row["source"])
        if source not in roster:
            raise RequestError("Copy refers to an unregistered source")
        enum(row["channel"], "text", "inPerson")
        copies.append((source, flag(row["bit"])))
    signs = origin_flags(roster, copies)
    conflicts = [source for source, (positive, negative) in zip(roster, signs)
                 if positive and negative]
    missing = [source for source, (positive, negative) in zip(roster, signs)
               if not positive and not negative]
    sources = [{"source": origin, "positive": yes, "negative": no}
               for origin, (yes, no) in zip(roster, signs)]
    result = {"conflicts": conflicts, "missing": missing, "sources": sources,
              "assumed_accuracy": [3, 4]}
    if conflicts or not any(positive or negative for positive, negative in signs):
        return dict(result, verdict="abstain", mass=None)
    return dict(result, verdict="conditional", mass=mass_from_flags(signs))


def scheduling(data):
    fields(data, "active", "credits", "offers", "grants")
    active = [flag(x) for x in items(data["active"], 64)]
    credits = [natural(n) for n in items(data["credits"], 64)]
    if len(active) != len(credits):
        raise RequestError("Active and credits must describe the same roster")

    def party(i):
        i = natural(i)
        if i >= len(active):
            raise RequestError("Unknown endpoint")
        return i

    def offer(row):
        return party(row["left"]), party(row["right"]), natural(row["window"])

    offers = [offer(fields(row, "left", "right", "window")) for row in items(data["offers"])]
    grants = set()
    for row in items(data["grants"]):
        fields(row, "agent", "left", "right", "window")
        key = offer(row)
        agent = party(row["agent"])
        if agent not in key[:2]:
            raise RequestError("Only an endpoint can provide a grant")
        grants.add((agent, *key))
    accepted, remaining = schedule(offers, active, grants, credits)
    return {"accepted_pairs": accepted, "remaining": remaining}


def response_claim(data, *, explain=False):
    fields(data, "sent", "reply_chosen", "evidence", "query")
    sent = flag(data["sent"])
    reply = flag(data["reply_chosen"])
    observation = enum(data["evidence"], "none", "delayed", "prompt")
    claim = enum(data["query"], "initialAttraction", "readiness", "inclination")
    candidates = []
    witnesses = {}
    for attraction, friendliness, available, comfortable in product((False, True), repeat=4):
        inclination = attraction or friendliness
        ready = available and comfortable
        if sent and reply and inclination:
            predicted = "prompt" if ready else "delayed"
        else:
            predicted = "none"
        if predicted == observation:
            value = {"initialAttraction": attraction, "readiness": ready,
                     "inclination": inclination}[claim]
            candidates.append(value)
            if explain and value not in witnesses:
                witnesses[value] = {"claim_value": value, "state": {
                    "initialAttraction": attraction, "friendliness": friendliness,
                    "available": available, "comfortable": comfortable,
                }}
    result = {"compatible_count": len(candidates), "verdict": classify(candidates), "query": claim}
    if explain:
        result.update(model="finite_response", observed={"evidence": observation},
                      conditions={"sent": sent, "reply_chosen": reply},
                      witnesses=list(witnesses.values()))
    return result


def response_explanation(data):
    return response_claim(data, explain=True)


def relocation_bounds(data):
    """Bound the number of pairs moving under a selective access change."""
    fields(data, "pairs")
    openings = []
    for row in items(data["pairs"]):
        fields(row, "feasible_left", "feasible_right", "moved", "feasible_left_after", "feasible_right_after")
        observation = Observation(flag(row["feasible_left"]), flag(row["feasible_right"]), flag(row["moved"]))
        openings.append(SelectiveOpening(observation, flag(row["feasible_left_after"]),
                                         flag(row["feasible_right_after"])))
    result = {
        "pair_count": len(openings),
        "observed_moves": sum(opening.observed.moved for opening in openings),
        "conditions": ["fixed_intentions", "access_only_opens", "no_cross_record_constraints"],
    }
    try:
        lower, upper = selective_additional_moves_bounds(openings)
    except ValueError as error:
        return dict(result, verdict="inconsistent", additional_moves=None, moves_after=None, reason=str(error))
    observed = result["observed_moves"]
    return dict(result, verdict="conditional", additional_moves=[lower, upper],
                moves_after=[observed + lower, observed + upper])


def commitment_interaction(data):
    """Explain a signed difference of differences in compatible synthetic records."""
    fields(data, "records")
    names = ("baseline", "access_only", "option_only", "both")
    records = []
    for row in items(data["records"]):
        fields(row, *names)
        records.append(tuple(None if row[name] is None else flag(row[name]) for name in names))
    result = {
        "conditions": ["access_retained", "separate_access_and_intent", "both_required",
                       "no_cross_record_constraints"],
        "record_count": len(records),
    }
    witnesses = interaction_witnesses(records)
    if witnesses is None:
        return dict(result, verdict="inconsistent", interaction_counts=None, direction=None, witnesses=None)
    lower, upper = witnesses
    lo = sum(world.interaction() for world in lower)
    hi = sum(world.interaction() for world in upper)
    direction = "underdetermined"
    if lo > 0:
        direction = "positive"
    elif hi < 0:
        direction = "negative"
    elif lo == hi == 0:
        direction = "zero"
    return dict(result, verdict="conditional", interaction_counts=[lo, hi], direction=direction,
                witnesses={"lower": [world._asdict() for world in lower],
                           "upper": [world._asdict() for world in upper]})


def analyze(request):
    """Analyze one typed request and return a conditional, JSON-compatible result.

    Inputs are fully specified synthetic scenarios. The interface accepts no
    real biographies, personal message text or identifiers beyond local indices.
    """
    fields(request, "version", "mode", "operation", "data")
    if type(request["version"]) is not int or request["version"] != 1:
        raise RequestError("Only schema version 1 is supported")
    enum(request["mode"], "synthetic")
    dispatch = {
        "graph": graph, "provenance": provenance,
        "scheduling": scheduling, "response_claim": response_claim,
        "response_explanation": response_explanation,
        "relocation_bounds": relocation_bounds,
        "commitment_interaction": commitment_interaction,
    }
    operation = enum(request["operation"], *dispatch)
    return {"version": 1, "mode": "synthetic", "operation": operation,
            "result": dispatch[operation](request["data"])}
