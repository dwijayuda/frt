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
