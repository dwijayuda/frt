"""Sharp signed bounds for the synthetic access and option experiment."""

from itertools import product
from typing import NamedTuple


class World(NamedTuple):
    access_before: bool
    access_after: bool
    intent_before: bool
    intent_after: bool

    def outcomes(self):
        return (
            self.access_before and self.intent_before,
            self.access_after and self.intent_before,
            self.access_before and self.intent_after,
            self.access_after and self.intent_after,
        )

    def interaction(self):
        return (self.access_after - self.access_before) * (self.intent_after - self.intent_before)


WORLDS = tuple(
    World(access_before, access_after, intent_before, intent_after)
    for access_before, access_after in [(False, False), (False, True), (True, True)]
    for intent_before, intent_after in product((False, True), repeat=2)
)


def interaction_witnesses(records):
    """Return endpoint cohorts, or None when a record has no compatible world."""
    lower, upper = [], []
    for record in records:
        compatible = [
            world for world in WORLDS
            if all(observed is None or observed == predicted
                   for observed, predicted in zip(record, world.outcomes(), strict=True))
        ]
        if not compatible:
            return None
        lower.append(min(compatible, key=World.interaction))
        upper.append(max(compatible, key=World.interaction))
    return lower, upper
