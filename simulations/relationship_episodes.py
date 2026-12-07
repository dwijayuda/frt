"""Synthetic formation-episode protocol; not a consent detector."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Ledger:
    closed_through: int = 0
    phase: str = "idle"
    left: bool = False
    right: bool = False

    @property
    def next_id(self):
        return self.closed_through + 1


def step(state, kind, episode, side=None):
    """Events are presumed authenticated and voluntary by an external boundary.

    'close' means either required participant ended the current proposal or
    episode. A proposal is not permission to contact or perform other acts.
    """
    if kind not in ("propose","approve","form","close"):
        raise ValueError("unknown event")
    if type(episode) is not int or episode < 1:
        raise ValueError("positive episode ID required")
    if kind == "approve" and side not in ("left","right"):
        raise ValueError("approval requires participant")
    if episode != state.next_id:
        return state
    if kind == "propose" and state.phase == "idle":
        return Ledger(state.closed_through,"proposed")
    if kind == "approve" and state.phase == "proposed":
        return Ledger(state.closed_through,"proposed",
                      state.left or side=="left",state.right or side=="right")
    if kind == "form" and state.phase == "proposed" and state.left and state.right:
        return Ledger(state.closed_through,"active")
    if kind == "close" and state.phase != "idle":
        return Ledger(state.closed_through+1)
    return state


def trace(events, initial=Ledger()):
    out = [initial]
    for event in events:
        out.append(step(out[-1],*event))
    return out


def renewal_example():
    return trace([
        ("propose",1),("approve",1,"left"),("approve",1,"right"),("form",1),
        ("close",1),("propose",2),("approve",1,"left"),("form",2),
        ("approve",2,"right"),("form",2),("approve",2,"left"),("form",2),
    ])
