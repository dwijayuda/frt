"""Restricted exact finite measurement diagnostics; no human calibration."""
from itertools import combinations


def _ints(*xs):
    if any(type(x) is not int for x in xs):
        raise ValueError("integer counts required")


def interval_willingness(n, al, au, jl, ju):
    """Sharp range of recipient counts with uncertain left and joint counts."""
    _ints(n, al, au, jl, ju)
    if not 0 <= al <= au <= n or not 0 <= jl <= ju <= n or jl > au:
        raise ValueError("inconsistent intervals")
    return jl, min(n, n - al + ju)


def evaluation_fiber(m, net, total=None, error=0, total_error=0):
    """All integer (positive, negative) states consistent with net and optional sum."""
    _ints(m, net, error, total_error)
    if total is not None:
        _ints(total)
    if min(m, error, total_error) < 0:
        raise ValueError("negative scale or error")
    return [(p,q) for p in range(m+1) for q in range(m+1)
            if abs(p-q-net) <= error and
            (total is None or abs(p+q-total) <= total_error)]


def rectangle_diagnostics(observed, error=0):
    """Observed integer scores keyed by (actor, partner); missing cells permitted.

    Returns all fully observed rectangle violations outside the uniform
    deterministic error budget. Absence of such violations is not sufficient
    for additivity on an incomplete observation graph.
    """
    _ints(error, *observed.values())
    if error < 0:
        raise ValueError("negative error")
    rows = sorted({a for a,b in observed})
    cols = sorted({b for a,b in observed})
    out = []
    for a,c in combinations(rows,2):
        for b,d in combinations(cols,2):
            keys = [(a,b),(a,d),(c,b),(c,d)]
            if all(key in observed for key in keys):
                x,y,z,w = (observed[key] for key in keys)
                contrast = x+w-y-z
                if abs(contrast) > 4*error:
                    out.append((a,c,b,d,contrast))
    return out


def additive_graph(observed):
    """Exact additive consistency on arbitrary observed bipartite graphs.

    Solve y[a,b] = actor[a] + partner[b] by propagating potentials on
    each connected component; isolated unobserved vertices are unconstrained.
    Return one witness (two dictionaries) or None if a cycle contradicts it.
    """
    _ints(*observed.values())
    adjacency = {}
    for (a,b), value in observed.items():
        l,r = (0,a),(1,b)
        adjacency.setdefault(l,[]).append((r,value))
        adjacency.setdefault(r,[]).append((l,value))
    potential = {}
    for root in adjacency:
        if root in potential:
            continue
        potential[root] = 0
        queue = [root]
        while queue:
            node = queue.pop()
            for neighbor, value in adjacency[node]:
                candidate = value - potential[node]
                if neighbor in potential:
                    if potential[neighbor] != candidate:
                        return None
                else:
                    potential[neighbor] = candidate
                    queue.append(neighbor)
    return ({a:v for (side,a),v in potential.items() if side==0},
            {b:v for (side,b),v in potential.items() if side==1})


def partial_matchings(left_size, right_size, exposed, willing):
    """Enumerate unit-capacity partial assignments with voluntary abstention.

    None is unmatched. No forced matching or assumed probability distribution.
    Small benchmark reference only, not a scalable allocation algorithm.
    """
    _ints(left_size, right_size)
    if not 0 <= left_size <= 7 or not 0 <= right_size <= 7:
        raise ValueError("benchmark size outside supported range")
    def walk(i, used, prefix):
        if i == left_size:
            yield tuple(prefix)
            return
        yield from walk(i+1, used, prefix+[None])
        for j in range(right_size):
            if j not in used and exposed(i,j) and willing(i,j):
                yield from walk(i+1, used|{j}, prefix+[j])
    yield from walk(0,set(),[])


def additive_intervals(intervals):
    """Exact integer feasibility for lo <= actor[a]+partner[b] <= hi.

    The graph may be sparse or disconnected; each edge has its own interval.
    Standard difference constraints solved by Bellman-Ford from an implicit
    zero-cost super-source. Return potentials or None on a negative cycle.
    """
    edges = []
    dist = {}
    for (a,b), (lo,hi) in intervals.items():
        _ints(lo,hi)
        if lo > hi:
            raise ValueError("reversed observation interval")
        l,r = (0,a),(1,b)
        dist[l] = dist[r] = 0
        # Set x_l=actor[a], x_r=-partner[b].
        edges.extend([(r,l,hi),(l,r,-lo)])
    for _ in range(len(dist)):
        changed = False
        for u,v,w in edges:
            if dist[v] > dist[u] + w:
                dist[v] = dist[u] + w
                changed = True
        if not changed:
            break
    else:
        if dist:
            return None
    return ({a:v for (side,a),v in dist.items() if side==0},
            {b:-v for (side,b),v in dist.items() if side==1})


def minimum_uniform_error(observed):
    """Smallest nonnegative integer absolute-error budget admitting additivity."""
    _ints(*observed.values())
    lo,hi = 0,max((abs(v) for v in observed.values()),default=0)
    while lo < hi:
        mid = (lo+hi)//2
        intervals = {k:(v-mid,v+mid) for k,v in observed.items()}
        if additive_intervals(intervals) is None:
            lo = mid+1
        else:
            hi = mid
    return lo
