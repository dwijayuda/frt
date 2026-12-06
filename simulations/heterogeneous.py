"""Exact rational heterogeneous rates, drift and reciprocal task dynamics.
Synthetic teaching models, not real-person estimates.
"""
from fractions import Fraction as F
from itertools import product
from collections import defaultdict

STATES=tuple(product((False,True), repeat=2))


def mixture_contrast(types, k):
    """types: (population mass, copy probability, oriented common gain).
    Gains must have a common orientation; use absolute gain only then.
    """
    types=list(types)
    if type(k) is not int or k<0 or any(w<0 or not 0<=p<=1 or not 0<=g<=1 for w,p,g in types):
        raise ValueError("invalid mixture")
    if sum(w for w,_,_ in types)!=1:
        raise ValueError("population weights must sum to one")
    return sum(w*g*p*p*(1-p)**k for w,p,g in types)


def weighted_moments(components, k):
    return sum(a*x**k for a,x in components)


def drift_grid(intervals, gain_ranges, denominator=100):
    """Exact candidate rho on a fixed grid. Each lag has a separate
    independently variable gain range; shared or coupled gain restrictions
    require a different model. Interval intersections are exact.
    """
    if type(denominator) is not int or denominator<=0 or len(intervals)!=len(gain_ranges):
        raise ValueError("invalid grid")
    for (k,l,u),(g,h) in zip(intervals,gain_ranges):
        if type(k) is not int or k<0 or not 0<=l<=u<=1 or not 0<=g<=h<=1:
            raise ValueError("invalid bounds")
    out=[]
    for i in range(denominator+1):
        p=F(i,denominator)
        if all(max(l,g*p*p*(1-p)**k)<=min(u,h*p*p*(1-p)**k)
               for (k,l,u),(g,h) in zip(intervals,gain_ranges)):
            out.append(p)
    return out


def reciprocal_step(masses, a,b,c,d, accept=(True,True)):
    """Independent enumeration of both agents' copy/retain coins."""
    if min(a,b,c,d)<0 or (a+b)*(c+d)<=0:
        raise ValueError("invalid weights")
    if len(masses)!=4 or min(masses)<0:
        raise ValueError("invalid joint masses")
    out=defaultdict(int)
    for (x,y),weight in zip(STATES,masses):
        for ca,cb in product((False,True),repeat=2):
            next_state=(y if ca else x,x if cb else y) if all(accept) else (x,y)
            out[next_state]+=weight*(a if ca else b)*(c if cb else d)
    return [out[s] for s in STATES]


def reciprocal_run(masses,a,b,c,d,schedule):
    for accept in schedule:
        masses=reciprocal_step(masses,a,b,c,d,accept)
    return masses


def fixture():
    start=[0,1,0,0]
    return {"moments":[weighted_moments([(1,1),(1,3)],k) for k in range(4)],
            "balanced":reciprocal_step(start,1,1,1,1),
            "asymmetric":reciprocal_step(start,2,1,1,3),
            "swap":reciprocal_step(start,1,0,1,0),
            "refusal":reciprocal_step(start,1,1,1,1,(True,False)),
            "two_round":reciprocal_run(start,1,1,1,1,[(True,False),(True,True)]),
            "selected":[sum(1 for s in ((True,False),(True,True)) if all(s) and s==(True,True)),
                        sum(1 for s in ((True,False),(True,True)) if all(s) and s==(True,False)),
                        sum(1 for s in ((True,False),(True,True)) if not all(s) and s==(True,False))]}
