"""Independent anchored two-report table, including all topic axes."""
import csv
import itertools
import sys
from collections import Counter
HEADER = "group,domain,subject,kind,origin,revision,bit,audience,oldBit,observer,queryTopic,queryOrigin,visible,latest,flags,duplicateFlags,reverseFlags,capCount".split(",")
def reconcile(rows, topic, origin):
    cells = {}
    for t,o,v,b in rows:
        if (t,o) == (topic,origin):
            cells.setdefault(v,set()).add(b)
    if not cells:
        return 0,0
    v=max(cells)
    return v, int(True in cells[v])+2*int(False in cells[v])
def expected():
    for g,d,s,k,o,v,b,aud,old,i,qt,qo in itertools.product(
        range(2),range(2),range(2),range(4),range(3),range(2),
        (False,True),range(4),(False,True),range(2),range(2),range(2)
    ):
        topic=(g,d,s,k)
        p=((0,0,0,0),0,0,old)
        q=(topic,None if o==2 else o,v,b)
        visible=bool(aud&(1<<i))
        rows=[q,p] if visible else [p]
        t=(0,0,0,0) if qt==0 else topic
        rev,f=reconcile(rows,t,qo)
        _,dup=reconcile(([q]+rows) if visible else rows,t,qo)
        _,reverse=reconcile(list(reversed(rows)),t,qo)
        assert f==dup==reverse
        yield tuple(str(x).lower() for x in (
            g,d,s,k,o,v,b,aud,old,i,qt,qo,len(rows),rev,f,dup,reverse,1
        ))
def main(path):
    count=0
    counts=Counter()
    with open(path,newline="",encoding="utf8") as stream:
        actual=csv.reader(stream)
        assert next(actual)==HEADER
        for line,(a,b) in enumerate(itertools.zip_longest(actual,expected()),2):
            assert a is not None and b is not None and tuple(a)==b,(line,a,b)
            count+=1
            counts[int(a[14])]+=1
    assert count==24576,count
    print(f"SR3 topic-table parity: {count} rows; flags {sorted(counts.items())}")
if __name__=="__main__":
    main(sys.argv[1])
