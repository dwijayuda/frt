"""Finite grid exact tail inversion for independent, identically distributed dyads.
Arbitrary dependence within a dyad. No personal data.
"""
from fractions import Fraction as F


def count_law(n, weights):
    """Integer masses of total number of positive member labels in n dyads."""
    if type(n) is not int or n<0 or len(weights)!=3 or any(type(x) is not int or x<0 for x in weights) or sum(weights)==0:
        raise ValueError("invalid dyad weights")
    law=[1]
    for _ in range(n):
        new=[0]*(len(law)+2)
        for k,w in enumerate(law):
            for j,p in enumerate(weights):
                new[k+j]+=w*p
        law=new
    return law


def joint_grid(n,lo,hi,denominator=20,alpha=F(1,20)):
    """Joint accepted simplex grid, with count interval guaranteed to contain truth.
    True parameter must be on the fixed grid. No continuous coverage claim.
    """
    if not all(type(x) is int for x in (n,lo,hi,denominator)) or not 0<=lo<=hi<=2*n or denominator<=0 or not 0<alpha<1:
        raise ValueError("invalid grid or count interval")
    total=denominator**n
    def accepted(mass):
        return 2*alpha.denominator*mass > alpha.numerator*total
    out=[]
    for p0 in range(denominator+1):
        for p1 in range(denominator-p0+1):
            p2=denominator-p0-p1
            law=count_law(n,(p0,p1,p2))
            if accepted(sum(law[lo:])) and accepted(sum(law[:hi+1])):
                out.append((p0,p1,p2))
    return out


def mean_grid(n,lo,hi,denominator=20,alpha=F(1,20)):
    return sorted({F(p1+2*p2,2*denominator) for _,p1,p2 in joint_grid(n,lo,hi,denominator,alpha)})
