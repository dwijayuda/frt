"""Independent prefix availability-record oracle; no FRT imports."""
import csv
import itertools
import sys
from collections import Counter

HEADER = "stock,grants,flags,scenario,prefix,tick,actual0,actual1,remaining,used,inflow,grantB0,recordA0,recordA1,recordB0,recordB1,choiceA,choiceB,receipts".split(",")
def note(actor,source,recipient,action,t,value):
    return ("report",actor,source,recipient,action,t,value)
def say(i,a,t,v):
    return note(2,2,i,a,t,v)
def q(a):
    return ("proposal",a)
REST=("abstain",)
REFILL=("flow",2,1)
REVOKE=("revoke",)
HIDE=("hide",)
SCENARIOS=[
    [say(0,0,0,True),q(0),q(0)],
    [say(0,0,0,False),REFILL,q(0)],
    [say(0,0,0,True),HIDE,q(0)],
    [say(0,0,0,True),REVOKE,q(0)],
    [say(0,0,0,True),say(1,0,1,False),q(0)],
    [say(0,0,0,True),say(0,1,1,True),q(1)],
    [say(0,0,0,True),say(0,0,1,False),say(0,0,0,True)],
    [say(0,0,0,True),say(0,0,0,False)],
    [say(0,0,1,True)],
    [note(3,2,0,0,0,True)],
    [note(None,2,0,0,0,True)],
    [note(3,3,0,0,0,True),q(0)],
    [say(0,0,0,True),REFILL,say(0,0,2,False),q(0)],
    [q(0),say(0,0,1,True),q(0)],
    [REST,say(0,0,1,True),REST,say(0,0,3,False)],
    [REST],
    [say(1,0,0,True),say(0,0,1,False),q(0)],
    [say(0,0,0,True),say(0,1,1,False),q(0),q(1)],
    [say(0,1,0,True),say(0,0,1,True),q(0)],
    [say(2,0,0,True),q(0)],
    [say(0,0,0,True),("flow",3,-1),q(0)],
    [say(0,0,0,True),note(3,3,0,0,1,False),q(0)],
    [say(0,0,0,True),say(0,0,1,True),say(0,0,2,True)],
    [q(0),REFILL,REVOKE,say(0,0,3,True),q(0)]
]

def expected():
    for stock,grants,flags,scenario in itertools.product(range(3),range(4),range(16),range(24)):
        left,used,added=stock,0,0
        visible_offer=True
        b_grant=bool(grants&2)
        a_grant=bool(grants&1)
        records={}
        receipts=0
        def actual():
            return visible_offer and left>0
        def enc(i,a):
            return ":".join(str(x).lower() for x in records[i,a]) if (i,a) in records else "-"
        def choice(i):
            return next((a for a in (0,1) if (i,a) in records and records[i,a][-1]),2)
        for t,event in enumerate([None]+SCENARIOS[scenario]):
            if event:
                kind,*args=event
                if kind=="report":
                    actor,source,i,a,asof,value=args
                    allowed=(actor==source and (source==2 or source==3 and flags&8)
                        and ((i==0 and flags&2) or (i==1 and flags&4))
                        and asof<=t-1 and ((i,a) not in records or records[i,a][1]<=asof))
                    if allowed:
                        records[i,a]=(source,asof,t,value)
                elif kind=="proposal":
                    a,=args
                    if a_grant and (a==1 or actual() and b_grant and flags&1):
                        receipts+=1
                        if a==0:
                            left-=1
                            used+=1
                elif kind=="flow":
                    actor,delta=args
                    if actor==2 and delta>=0:
                        left+=delta
                        added+=delta
                elif kind=="hide":
                    visible_offer=False
                elif kind=="revoke":
                    b_grant=False
            assert left>=0 and left+used==stock+added
            yield tuple(str(x).lower() for x in (
                stock,grants,flags,scenario,t,t,actual(),True,left,used,added,b_grant,
                enc(0,0),enc(0,1),enc(1,0),enc(1,1),choice(0),choice(1),receipts
            ))

def main(path):
    count=0
    counts=Counter()
    with open(path,newline="",encoding="utf-8") as f:
        rows=csv.reader(f)
        assert next(rows)==HEADER
        for line,(actual,wanted) in enumerate(itertools.zip_longest(rows,expected()),2):
            assert actual is not None and wanted is not None and tuple(actual)==wanted,(line,actual,wanted)
            count+=1
            if actual[12]!="-":
                counts["positive" if actual[12].endswith(":true") else "negative"]+=1
                if actual[12].endswith(":true") and actual[6]=="false":
                    counts["false_positive"]+=1
                if actual[12].endswith(":false") and actual[6]=="true":
                    counts["false_negative"]+=1
            else:
                counts["unknown"]+=1
    assert count==192*sum(len(s)+1 for s in SCENARIOS),count
    print(f"SR2 time-indexed record parity: {count} prefix rows; {sorted(counts.items())}")

if __name__=="__main__":
    main(sys.argv[1])
