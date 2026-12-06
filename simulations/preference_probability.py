"""Exact finite models of task-state beliefs and stochastic evaluator updates.
No data about people. Probabilities are rational, not floating point estimates.
"""
from fractions import Fraction
from itertools import product
from math import comb


def belief(signals, m=3, f=1, prior=(1,1)):
    if m <= 0 or f <= 0 or min(prior) <= 0:
        raise ValueError("positive likelihood and prior weights required")
    y,n = prior
    for s in signals:
        y,n = (y*m,n*f) if s else (y*f,n*m)
    return y,n


def choose(weights, desired):
    y,n = weights
    return desired if y>n else (not desired if y<n else None)


def enumerate_formation(signals, copy=1, retain=1, initial=True):
    """Enumerate copy/retain histories with exact product weights."""
    if min(copy,retain)<0 or copy+retain==0:
        raise ValueError("invalid formation weights")
    result = [0,0]
    for choices in product((False,True), repeat=len(signals)):
        state,weight = initial,1
        for s,c in zip(signals,choices):
            if c:
                state=s
                weight*=copy
            else:
                weight*=retain
        result[0 if state else 1]+=weight
    return result


def conditional_trace_mass(signals, outputs, mechanism, copy=1, retain=1):
    if len(signals)!=len(outputs):
        raise ValueError("length mismatch")
    total=0
    for choices in product((False,True),repeat=len(signals)):
        state,weight,history=True,1,[]
        for s,c in zip(signals,choices):
            history.append(s)
            if c:
                state=s
                weight*=copy
            else:
                weight*=retain
        # Independently replay evaluator paths; condition on all reports.
        state=True
        actual=[]
        for i,(s,c) in enumerate(zip(signals,choices),1):
            if c:
                state=s
            actual.append(choose(belief(signals[:i]),True if mechanism=="fixed" else state))
        if actual==list(outputs):
            total+=weight
    return total


def fixture():
    paths=[[True,True,False],[False,True,True]]
    vals=[enumerate_formation(xs) for xs in paths]
    reports=[sum(w for d,w in zip((True,False),weights)
                 if choose(belief(xs),d) is True)
             for xs,weights in zip(paths,vals)]
    return {"beliefs":[list(belief(xs)) for xs in paths],
            "evaluators":vals,"reported_true":reports,
            "lag_gap_mass":[8*(enumerate_formation([False,True]+suffix)[0]-
                                enumerate_formation([True,False]+suffix)[0])
                            for suffix in ([],[True],[True,False])],
            "path_mass":[conditional_trace_mass(paths[0],[True,True,False],m)
                         for m in ("fixed","transformation","reportingShift")]}


def binomial_mass(n, numerator, denominator, k):
    return comb(n,k)*numerator**k*(denominator-numerator)**(n-k)


def confidence_grid(n, lo, hi, denominator=100, alpha=Fraction(1,20)):
    """Conservative exact acceptance set on a FINITE parameter grid.
    K is the unobserved latent count from n iid Bernoulli units. The observed
    structural interval [lo,hi] must contain K. Include p if both extreme
    one-sided tail tests do not reject. Coverage >= 1-alpha for grid p,
    even with adversarial reporting/missingness, conditional on valid
    deterministic bounds (or minus a separate bound-failure probability).
    No continuous-parameter or dyadic clustered coverage claim.
    """
    if not (type(n) is int and 0<=lo<=hi<=n and type(denominator) is int
            and denominator>0 and 0<alpha<1):
        raise ValueError("invalid confidence-grid parameters")
    if not all(type(x) is int for x in (lo,hi)):
        raise ValueError("integer counts required")
    den=denominator**n
    accepted=[]
    for a in range(denominator+1):
        masses=[binomial_mass(n,a,denominator,k) for k in range(n+1)]
        # Compare exact integer cross products; reject at equality.
        def nonreject(weight):
            return 2*alpha.denominator*weight>alpha.numerator*den
        if nonreject(sum(masses[lo:])) and nonreject(sum(masses[:hi+1])):
            accepted.append(a)
    return accepted


def lag_contrast(copy_probability, gain, lag):
    """Normalized absolute contrast under a stationary shared binary channel."""
    if not (0<=copy_probability<=1 and 0<=gain<=1 and type(lag) is int and lag>=0):
        raise ValueError("invalid lag parameters")
    return gain*copy_probability**2*(1-copy_probability)**lag


def identified_lag_grid(intervals, denominator=20):
    """Exact structural set of (copy probability, absolute gain) on a declared grid."""
    if type(denominator) is not int or denominator<=0:
        raise ValueError("invalid grid")
    if any(type(k) is not int or k<0 or not 0<=lo<=hi<=1 for k,lo,hi in intervals):
        raise ValueError("invalid contrast intervals")
    grid=[Fraction(i,denominator) for i in range(denominator+1)]
    return [(rho,g) for rho,g in product(grid,repeat=2)
            if all(lo<=lag_contrast(rho,g,k)<=hi for k,lo,hi in intervals)]
