"""Exact synthetic visibility and feedback models; not human desirability estimates."""
from collections import defaultdict
from fractions import Fraction


def urn_distribution(rounds, seed=(1,1), reinforcement=1, response=1):
    """Distribution of positive attention counts under mixed uniform/urn exposure.

    At each opportunity, choose a target by mixing uniform exposure and
    current seed+attention share, then obtain a positive response with the
    same fixed probability for either target. A nonresponse changes neither
    count. Counts are events, not distinct people or relationships.
    """
    r,p = Fraction(reinforcement),Fraction(response)
    if type(rounds) is not int or rounds < 0 or len(seed)!=2 or any(type(s) is not int or s<=0 for s in seed):
        raise ValueError("nonnegative rounds and positive integer seeds required")
    if not 0<=r<=1 or not 0<=p<=1:
        raise ValueError("probabilities outside [0,1]")
    dist = {(0,0):Fraction(1)}
    for _ in range(rounds):
        nxt = defaultdict(Fraction)
        for (a,b),mass in dist.items():
            wa = (1-r)/2+r*Fraction(seed[0]+a,sum(seed)+a+b)
            for key,w in (((a+1,b),p*wa),((a,b+1),p*(1-wa)),((a,b),1-p)):
                if w:
                    nxt[key] += mass*w
        dist = dict(nxt)
    return dist


def dominance_probability(dist, threshold=Fraction(4,5)):
    """Probability >= threshold share of nonzero positive responses to either target.

    Runs with zero positive responses are counted as not dominant.
    """
    q = Fraction(threshold)
    if not Fraction(1,2)<=q<=1:
        raise ValueError("threshold outside [1/2,1]")
    return sum((w for (a,b),w in dist.items() if a+b and Fraction(max(a,b),a+b)>=q),Fraction(0))


def adaptive_kernel(world, favored):
    """Exposure weights out of 12; response weights out of 4."""
    if type(favored) is not bool or world not in ("X","Y"):
        raise ValueError("unknown world or favorite")
    a,b = (3,1) if favored else (1,3)
    return (a,2*b,2,1) if world=="X" else (2*a,b,1,2)


def observed_weights(world, favored):
    a,b,r,s = adaptive_kernel(world,favored)
    return {True:a*r,False:b*s,None:48-a*r-b*s}


def trace_probability(world, favored, observations):
    mass = Fraction(1)
    for obs in observations:
        if obs is not None and type(obs) is not bool:
            raise ValueError("unknown observation")
        mass *= Fraction(observed_weights(world,favored)[obs],48)
        if obs is not None:
            favored = obs
    return mass


if __name__ == "__main__":
    for r in (0,Fraction(1,2),1):
        print("reinforcement",r,"dominance",dominance_probability(urn_distribution(20,reinforcement=r)))
    print("opposite response ranks, same recorded law:",
          adaptive_kernel("X",True),adaptive_kernel("Y",True),observed_weights("X",True))
