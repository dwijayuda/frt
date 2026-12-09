"""Independent SR3 audience/lineage reconciliation oracle."""
import csv
import itertools
import sys
HEADER = "scenario,audience,bit,observer,group,kind,origin,visible,limited,revision,flags".split(",")

def rows(s,a,b):
    def msg(g=0,k=0,o=0,v=0,x=b,au=a):
        return (g,k,o,v,x,au)
    p=msg()
    return [
        [],[p],[p,p],[msg(x=not b),p],[msg(v=1,x=not b),p],
        [p,msg(v=1,x=not b)],[msg(o=1,x=not b),p],
        [msg(o=None,v=9,x=not b),p],[msg(g=1,v=1,x=not b),p],
        [msg(k=1,v=1,x=not b),p],[msg(k=2,v=1,x=not b),p],
        [msg(k=3,v=1,x=not b),p],[msg(v=1,x=not b,au=1),p],
        [msg(v=1,x=not b,au=2),p],[msg(v=1,x=not b,au=0),p],
        [msg(v=1),msg(v=1,x=not b),p]
    ][s]

def expected():
    for s,a,b,i,g,k,o in itertools.product(range(16),range(4),(False,True),range(2),range(2),range(4),range(2)):
        seen=[r for r in rows(s,a,b) if r[-1]&(1<<i)]
        matched=[r for r in seen if r[:3]==(g,k,o)]
        v=max((r[3] for r in matched),default=0)
        bits={r[4] for r in matched if r[3]==v}
        f=int(True in bits)+2*int(False in bits)
        yield tuple(str(x).lower() for x in (s,a,b,i,g,k,o,len(seen),min(1,len(seen)),v,f))

def main(path):
    count=0
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            count+=1
    assert count==4096,count
    print(f"SR3 lineage/audience parity: {count} rows")
if __name__=="__main__":
    main(sys.argv[1])
