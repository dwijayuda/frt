"""Independent finite observation oracle for the teaching fixture."""
from itertools import product


def observations(bits):
    attracted, friendly, available, comfortable = bits
    rows = []
    for channel in ("text", "inPerson"):
        for sent, reply, share, within_scope in product((False, True), repeat=4):
            if not sent or not reply or (not friendly and not attracted):
                rows.append(None)
            else:
                rows.append(dict(topic=7, parent=3, channel=channel,
                                 delayed=not available or not comfortable,
                                 disclosed=share and within_scope))
    return rows


def fibres(turns):
    """Return groups of worlds with exactly identical expected evidence."""
    groups = {}
    states = product((False, True), repeat=4)
    for world in states:
        trace = observations(world)
        key = tuple(None if trace[i] is None else (trace[i]["delayed"], trace[i]["disclosed"])
                    for i in turns)
        groups.setdefault(key, []).append(world)
    return list(groups.values())
