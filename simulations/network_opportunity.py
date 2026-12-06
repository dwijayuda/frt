"""Finite friendship-opportunity graphs, not a prediction of human decisions."""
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
    nodes=range(6)
    groups=({0,1,2},{3,4,5})
    initial={edge(a,b) for g in groups for a,b in combinations(g,2)}
    approvals={(a,b) for a in nodes for b in nodes if a!=b}
    worlds=[]
    for bridge in (False,True):
        ties=initial
        history=[ties]
        for t in range(3):
            context=({2,3},) if bridge and t==0 else ()
            ties=step(nodes,ties,context,approvals)
            history.append(ties)
        worlds.append([sum(len(e&groups[0])==1 for e in ties) for ties in history])
    return worlds


if __name__=="__main__":
    print("cross-group ties without / with one shared focus:",bridge_example())
