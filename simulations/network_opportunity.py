"""Finite friendship-opportunity graphs, not a prediction of human decisions."""
import argparse
import json
from itertools import combinations


def edge(a,b):
    if a==b:
        raise ValueError("self tie")
    return frozenset((a,b))


def _validate(nodes, edges):
    if any(len(e)!=2 or not e<=nodes for e in edges):
        raise ValueError("invalid edge")


def opportunities(nodes, ties, contexts=(), blocked=()):
    """Candidate undirected pairs from existing two-step paths or shared contexts.

    Blocked pairs are excluded; eligibility is not a permission to contact.
    Existing ties are excluded from the set of new opportunities.
    """
    nodes=set(nodes)
    ties,blocked=set(ties),set(blocked)
    _validate(nodes,ties|blocked)
    result=set()
    for group in contexts:
        group=set(group)
        if not group<=nodes:
            raise ValueError("unknown context member")
        result.update(edge(a,b) for a,b in combinations(group,2))
    neighbors={i:set() for i in nodes}
    for e in ties:
        a,b=tuple(e)
        neighbors[a].add(b)
        neighbors[b].add(a)
    for ns in neighbors.values():
        result.update(edge(a,b) for a,b in combinations(ns,2))
    return result-ties-blocked


def step(nodes, ties, contexts=(), approvals=(), removed=(), blocked=()):
    """One synchronous snapshot of opportunities with explicit directed approvals.

    Deletion wins over formation; blocked pairs cannot create new ties.
    Approvals represent independently supplied voluntary decisions for this
    round only, not inferred from social proximity. No-contact restrictions
    are supplied externally; a new tie is not a grant for other actions.
    """
    nodes=set(nodes)
    ties,removed,blocked=set(ties),set(removed),set(blocked)
    _validate(nodes,ties|removed|blocked)
    approvals=set(approvals)
    if any(a not in nodes or b not in nodes or a==b for a,b in approvals):
        raise ValueError("invalid directed approval")
    candidates=opportunities(nodes,ties,contexts,blocked)
    new=set()
    for e in candidates:
        a,b=tuple(e)
        if (a,b) in approvals and (b,a) in approvals:
            new.add(e)
    return (ties|new)-removed


def bridge_example():
    """Maximum formation scenario with all hypothetical current approvals.

    Shows possible opportunity expansion, not a recommendation or forecast.
    """
    comparisons = bridge_counterfactuals()
    return [comparisons[name]["ties"] for name in ("separateMutual", "sharedMutual")]


def bridge_counterfactuals():
    """Compare cross-group opportunities and ties under specified current approvals."""
    nodes = range(6)
    groups = ({0, 1, 2}, {3, 4, 5})
    initial = {edge(a, b) for group in groups for a, b in combinations(group, 2)}
    cross_pairs = {edge(a, b) for a in groups[0] for b in groups[1]}
    mutual = {(a, b) for a in nodes for b in nodes if a != b}
    one_sided = mutual - {(b, a) for a in groups[0] for b in groups[1]}
    cases = {
        "separateMutual": (False, [mutual] * 3),
        "separateOneSided": (False, [one_sided] * 3),
        "sharedOneSided": (True, [one_sided] * 3),
        "sharedMutual": (True, [mutual] * 3),
        "sharedFirstRoundMutual": (True, [mutual, one_sided, one_sided]),
    }
    comparisons = {}
    for name, (shared, approvals_by_round) in cases.items():
        ties = initial
        counts = {"opportunities": [], "ties": [0]}
        for round_index, approvals in enumerate(approvals_by_round):
            contexts = ({2, 3},) if shared and round_index == 0 else ()
            eligible = opportunities(nodes, ties, contexts)
            counts["opportunities"].append(len(eligible & cross_pairs))
            ties = step(nodes, ties, contexts, approvals)
            counts["ties"].append(len(ties & cross_pairs))
        comparisons[name] = counts
    return comparisons


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--counterfactuals", action="store_true", help="print the RB56 records as JSON")
    if parser.parse_args().counterfactuals:
        print(json.dumps(bridge_counterfactuals(), indent=2))
    else:
        print("cross-group ties without / with one shared focus:", bridge_example())
