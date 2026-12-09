"""Independent dictionary/set reference for scoped material admission."""
import csv
import itertools
import sys

def b(x):
    return str(bool(x)).lower()

def run(stock, grants, flags, active, history, kind, variant):
    rem, used, receipts, delivered, projects = stock, 0, 0, False, 0
    phase, closed = (2,0) if active else (0,1)
    contact = {i for i in range(2) if grants & (1<<i)}
    independent = {k: set(contact) for k in (1,2,3)}
    def act(k, v):
        nonlocal rem, used, receipts, delivered, projects
        required = {1} if k == 3 else {0,1}
        permitted = contact if k == 0 else independent[k]
        structural = ((phase == 2 and closed == 0) if k == 0 else
                      ((bool(flags & 32) or delivered) and bool(flags & 64)) if k == 3 else True)
        ok = (v == 0 and required <= permitted and (flags & 31) == 31
              and rem > 0 and structural)
        if ok:
            rem -= 1
            used += 1
            receipts += 1
            if k == 2:
                delivered = True
            if k == 3:
                projects += 1
        return ok
    if history == 1 and phase == 2:
        phase, closed = 0, 1
    elif history == 2 and closed == 0:
        contact.discard(1)
    elif history == 3:
        independent[2].discard(1)
    elif history == 4:
        act(2,0)
    elif history == 5:
        act(1,0)
    allowed = act(kind,variant)
    assert rem + used == stock
    return [str(stock),str(grants),str(flags),b(active),str(history),str(kind),str(variant),
            b(allowed),str(rem),str(used),str(receipts),b(delivered),str(projects),str(phase),str(closed)]

def expected():
    for args in itertools.product(range(3),range(4),range(128),(False,True),range(6),range(4),range(4)):
        yield run(*args)

if __name__ == "__main__":
    with open(sys.argv[1],newline="",encoding="utf-8") as f:
        actual = csv.reader(f)
        assert next(actual) == "stock,grants,flags,active,history,kind,variant,allowed,remaining,used,receipts,delivered,projects,phase,closed".split(",")
        n=0
        admitted=0
        for i,(a,e) in enumerate(itertools.zip_longest(actual,expected())):
            assert a == e, (i,a,e)
            n+=1
            admitted += a[7] == "true"
        assert n == 294912, n
        print(f"SR5 material: {n} rows match, {admitted} admitted")
