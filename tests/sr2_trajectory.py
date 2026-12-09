"""Independent SR2 integer vector trajectory oracle; no FRT imports."""
import csv
import itertools
import sys

HEADER = "b0,b1,b2,grants,flags,scenario,initialMenu,finalMenu,remaining0,remaining1,remaining2,used0,used1,used2,in0,in1,in2,out0,out1,out2,grantA0,grantB0,grantA3,grantB4,receipts".split(",")
COSTS = [(1,1,0),(2,0,0),(0,0,1),(0,0,0),(1,0,0),(0,1,0)]
PARTIES = [{0,1},{0},{1},{0},{1},{0}]
CONTROLLERS = (2,3,2)

def q(a):
    return ("q",a)
def supply(actor,k,delta):
    return ("s",actor,k,delta)
def revoke(actor,who,scope):
    return ("r",actor,who,scope)
def members(actor,who):
    return ("m",actor,who)
def tie(actor):
    return ("t",actor)

SCENARIOS = [
    [q(0),q(0)], [q(0),q(4)], [q(4),q(0)], [q(1),q(4)],
    [q(0),supply(2,0,1),q(4)], [q(4),supply(3,0,1),q(4)],
    [q(0),supply(3,1,1),q(5)], [supply(2,0,-2),q(1)],
    [supply(2,1,-1),q(0)], [revoke(1,1,0),q(0)],
    [q(0),revoke(1,1,0),supply(2,0,1),q(0)],
    [members(3,{0}),q(0),q(4),q(3)],
    [tie(3),q(0),q(3)], [tie(4),q(0)], [("n",)], [q(2),q(0)],
    [supply(None,0,2),q(0)], [supply(3,1,-1),q(0)],
    [("invalid",),q(0)], [q(0),revoke(0,0,3),q(3),q(4)],
    [supply(2,2,1),q(2),q(4)], [q(1),q(1),q(4)],
    [q(4),revoke(0,1,4),q(4)],
    [members(3,{1}),revoke(0,0,0),members(3,{0,1}),q(0)]
]

def row(b0,b1,b2,grants,flags,scenario):
    supply0 = (b0,b1,b2)
    stock = list(supply0)
    used = [0]*3
    inflow = [0]*3
    outflow = [0]*3
    auth = {(i,a) for i in range(2) for a in range(6) if grants & (1<<i)}
    available_members = {0,1}
    access = True
    receipts = []
    def actual(a):
        return PARTIES[a] <= available_members and (a != 0 or access) and all(x>=y for x,y in zip(stock,COSTS[a]))
    def menu():
        return sum(1<<a for a in range(6) if actual(a))
    initial_menu = menu()
    for event in SCENARIOS[scenario]:
        kind,*args = event
        if kind == "q":
            a, = args
            allowed = actual(a) and bool(flags&4) and all((i,a) in auth for i in PARTIES[a])
            allowed = allowed and all(not need or flags & (2 if k==1 else 1) for k,need in enumerate(COSTS[a]))
            if allowed:
                for k,need in enumerate(COSTS[a]):
                    stock[k] -= need
                    used[k] += need
                receipts.insert(0,str(a))
        elif kind == "s":
            actor,k,delta = args
            if actor == CONTROLLERS[k] and flags&8 and stock[k]+delta >= 0:
                stock[k] += delta
                if delta >= 0:
                    inflow[k] += delta
                else:
                    outflow[k] -= delta
        elif kind == "r":
            actor,who,scope = args
            if actor == who:
                auth.discard((who,scope))
        elif kind == "m":
            actor,who = args
            if actor == 3:
                available_members = who.copy()
        elif kind == "t":
            actor, = args
            if actor == 3:
                access = False
        assert all(stock[k]>=0 and stock[k]+used[k]+outflow[k]==supply0[k]+inflow[k] for k in range(3))
    return tuple(str(x).lower() for x in (
        b0,b1,b2,grants,flags,scenario,initial_menu,menu(),*stock,*used,*inflow,*outflow,
        (0,0) in auth,(1,0) in auth,(0,3) in auth,(1,4) in auth,":".join(receipts)
    ))

def expected():
    for args in itertools.product(range(3),range(3),range(2),range(4),range(16),range(24)):
        yield row(*args)

def main(path):
    count = receipts = 0
    with open(path,newline="",encoding="utf-8") as f:
        rows = csv.reader(f)
        assert next(rows) == HEADER
        for line,(actual,wanted) in enumerate(itertools.zip_longest(rows,expected()),2):
            assert actual is not None and wanted is not None and tuple(actual) == wanted,(line,actual,wanted)
            count += 1
            receipts += len(actual[-1].split(":")) if actual[-1] else 0
    assert count == 27648,count
    print(f"SR2 interleaved trajectory parity: {count} rows; {receipts} accepted receipts")

if __name__ == "__main__":
    main(sys.argv[1])
