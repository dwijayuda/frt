"""Satmaka Arabic study. Run directly for the verified event ledger (CSV).
Only the standard library is needed. Score units are half-seconds, not beats.
"""
from dataclasses import dataclass
from itertools import product
from typing import NamedTuple
import csv
import sys


class Line(NamedTuple):
    words: str
    syllables: str
    durations: tuple[int, ...]
    pitches: tuple[int, ...]
    echo: int  # final k syllables


LINES = {
    'A': Line('صَوْتَانِ وَرُوحٌ وَاحِدَةٌ', 'ṣaw tā ni wa rū ḥun wā ḥi dah',
              (1, 2, 1, 1, 2, 1, 2, 1, 1), (0, 2, 3, 2, 5, 3, 3, 2, 0), 3),
    'B': Line('يَا رَبِّ زِدْنَا رَحْمَةً', 'yā rab bi zid nā raḥ mah',
              (2, 2, 1, 1, 2, 2, 2), (3, 5, 3, 2, 3, 2, 0), 2),
    'C': Line('وَاجْعَلْ لَنَا نُورًا', 'waj ʿal la nā nū rā',
              (1, 2, 1, 2, 3, 3), (2, 3, 5, 7, 5, 3), 2),
    'D': Line('وَاحْفَظْ لَنَا وُدًّا', 'waḥ faẓ la nā wud dā',
              (1, 2, 1, 2, 3, 3), (2, 3, 5, 3, 2, 0), 2),
}
FORM = 'ABCDA'


@dataclass(frozen=True)
class Job:
    start: int
    end: int
    role: str

    def __post_init__(self):
        if not 0 <= self.start < self.end:
            raise ValueError('empty or reversed job')


def block(h=10, offset=0):
    if not 4 < h <= 12:
        raise ValueError('first hum must overlap the lead and end by tick 12')
    return [Job(offset + a, offset + b, r) for a, b, r in
            [(0, 12, 'lead'), (4, h, 'hum'), (12, 18, 'echo'), (14, 18, 'close')]]


def cast(jobs, gap):
    """Disjoint path cover via augmenting paths, including the empty instance."""
    if gap < 0:
        raise ValueError('negative rest')
    pred = {}
    edges = [[j for j, y in enumerate(jobs) if x.end + gap <= y.start] for x in jobs]

    def augment(i, seen):
        for j in edges[i]:
            if j in seen:
                continue
            seen.add(j)
            if j not in pred or augment(pred[j], seen):
                pred[j] = i
                return True
        return False

    for i in range(len(jobs)):
        augment(i, set())
    succ = {i: j for j, i in pred.items()}
    parts = []
    for i in range(len(jobs)):
        if i not in pred:
            parts.append([i])
            while i in succ:
                i = succ[i]
                parts[-1].append(i)
    return parts


def exhaustive(jobs, gap):
    """Independent coloring oracle for small blocks, using padded time occupancy."""
    occupied = [set(range(j.start, j.end + gap)) for j in jobs]
    for k in range(len(jobs) + 1):
        for coloring in product(range(k), repeat=len(jobs)):
            if all(coloring[i] != coloring[j] or occupied[i].isdisjoint(occupied[j])
                   for i in range(len(jobs)) for j in range(i)):
                return k
    raise RuntimeError('unreachable')


def placements(durations, allowed):
    """Count exact contiguous alignments. Each allowed[i] is a set of tick totals."""
    if any(d <= 0 for d in durations):
        raise ValueError('nonpositive carrier')
    counts = {0: 1}
    for allowed_here in allowed:
        nxt = {}
        for i, count in counts.items():
            elapsed = 0
            for j in range(i, len(durations)):
                elapsed += durations[j]
                if elapsed in allowed_here:
                    nxt[j + 1] = nxt.get(j + 1, 0) + count
        counts = nxt
    return counts.get(len(durations), 0)


def evidence(histories, policy):
    outcomes = {frozenset(row) <= policy for row in histories}
    return {frozenset(): 'conflict', frozenset([True]): 'pass',
            frozenset([False]): 'fail', frozenset([True, False]): 'unknown'}[frozenset(outcomes)]


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def score():
    jobs, events = [], []
    for index, key in enumerate(FORM):
        line = LINES[key]
        syllables = line.syllables.split()
        n = len(syllables)
        require(n == len(line.pitches) == len(line.durations), 'line coverage')
        require(0 < line.echo <= n, 'empty echo')
        require(placements(line.durations, [{d} for d in line.durations]) == 1, 'timing')
        require(all(p in {0, 2, 3, 5, 7} for p in line.pitches), 'study inventory')
        require(all(abs(p-q) <= 3 for p, q in zip(line.pitches, line.pitches[1:])), 'leap')
        start = 20 * index
        for job in block(10, start):
            jobs.append(job)
            t = job.start
            if job.role == 'lead':
                notes = zip(syllables, line.durations, line.pitches, strict=True)
            elif job.role == 'echo':
                k = line.echo
                ds = (2, 1, 3) if k == 3 else (3, 3)
                notes = zip(syllables[-k:], ds, line.pitches[-k:], strict=True)
            else:
                notes = [('mm', job.end - t, 0)]
            for j, (syllable, duration, pitch) in enumerate(notes, 1):
                events.append((len(jobs)-1, f'{index+1}{key}.{job.role}.{j}',
                               t, t+duration, syllable, pitch))
                t += duration
            require(t == job.end, 'job coverage')
    # Fixed interpretation, independent of the minimum-cover tie break.
    allocation = [1, 2, 2, 1] * len(FORM)
    for singer in (1, 2):
        part = [job for job, s in zip(jobs, allocation, strict=True) if s == singer]
        require(all(a.end+2 <= b.start for a, b in zip(part, part[1:])), 'short rest')
    paths = cast(jobs, 2)
    require(len(paths) == 2 and sorted(sum(paths, [])) == list(range(len(jobs))), 'cast')
    require(all(jobs[i].end+2 <= jobs[j].start for p in paths for i, j in zip(p,p[1:])),
            'illegal transition')
    return [(allocation[i], *row) for i, *row in events]


def controls():
    for h, g in product(range(8, 13), range(5)):
        jobs = block(h)
        expected = 2 + int(g > 2 or h+g > 12) + int(g > 2 and h+g > 14)
        require(len(cast(jobs, g)) == exhaustive(jobs, g) == expected, (h, g))
    require(cast([], 2) == [], 'empty schedule')
    require(placements([1]*10, [{1,2}]*9) == 9, 'single extra')
    require(placements([1]*8, [{1,2}]*9) == 0, 'omission')
    require(placements([1, 2], [{2}, {1}]) == 0, 'duration order')
    require(placements([], []) == 1, 'empty strand')
    allowed = {'voice', 'eq'}
    a, b = ['voice', 'eq'], ['voice', 'click']
    for hs, verdict in [([], 'conflict'), ([a], 'pass'), ([b], 'fail'), ([a,b], 'unknown')]:
        require(evidence(hs, allowed) == verdict, verdict)


if __name__ == '__main__':
    controls()
    rows = score()
    writer = csv.writer(sys.stdout, lineterminator='\n')
    writer.writerow(['singer', 'occurrence', 'on_tick', 'off_tick', 'syllable', 'semitones'])
    writer.writerows(rows)
