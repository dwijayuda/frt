"""SR5 bounded adversarial reference mutants, independent of Lean implementation."""
from itertools import product
from sr5_history import PAIRS, OPS, initial, step, clone, fields

NAMES = (
    'unknown_grant', 'unknown_independent_grant', 'ignored_exclusivity',
    'withdrawal_after_act', 'unrelated_stock_veto', 'stale_grant_rekey',
    'old_permission_restored', 'close_erases_friend', 'close_erases_duty',
    'support_as_achievement', 'capacity_bypass', 'romance_required_for_duty',
    'foreign_close', 'cached_contact_permission',
)


def check():
    killed = dict.fromkeys(NAMES, 0)

    def compare(name, good, bad, flags):
        killed[name] += fields(good, flags) != fields(bad, flags)

    for mask, stock, flags, order in product(range(4), range(3), range(4), range(2)):
        s = initial(mask, stock, flags, order)
        # Emulate the old total pair function for a slot outside the catalog.
        good = step(s, ('grant', 2, 1, 1), mask, flags)
        bad = clone(s)
        bad['grants'].add((1, 2, 1))
        compare('unknown_grant', good, bad, flags)
        good = step(s, ('indgrant', 1, 2, 1), mask, flags)
        bad = clone(s)
        bad['ind'].add((1, 1, 2))
        compare('unknown_independent_grant', good, bad, flags)
        compare('ignored_exclusivity', s, initial(0, stock, flags, order), flags)

        closed = step(s, OPS[0], mask, flags)
        compare('unrelated_stock_veto', closed, s if stock == 0 else closed, flags)
        good = step(closed, ('grant', 0, 1, 0), mask, flags)
        bad = step(closed, ('grant', 0, 2, 0), mask, flags)
        compare('stale_grant_rekey', good, bad, flags)
        # A closed episode may not use its old grant for the next incarnation.
        good = step(closed, ('propose', 0, 2, 0), mask, flags)
        bad = clone(closed)
        bad['grants'].update((a, 0, 2) for a in PAIRS[0] if (a, 0, 1) in bad['grants'])
        bad = step(bad, ('propose', 0, 2, 0), mask, flags)
        compare('old_permission_restored', good, bad, flags)
        bad = clone(closed)
        bad['ties'][1] = False
        compare('close_erases_friend', closed, bad, flags)
        bad = clone(closed)
        bad['ind'].discard((1, 0, 0))
        compare('close_erases_duty', closed, bad, flags)
        compare('foreign_close', step(s, OPS[19], mask, flags), closed, flags)

        supported = step(s, OPS[10], mask, flags)
        bad = clone(supported)
        if supported['receipts'] > s['receipts']:
            bad['projects'] += 1
        compare('support_as_achievement', supported, bad, flags)
        good = step(closed, OPS[9], mask, flags)
        bad = clone(closed)
        compare('romance_required_for_duty', good, bad, flags)
        if stock == 0:
            # A bypass silently admits a debit despite exhausted stock.
            bad = clone(closed)
            bad['used'] += 1
            bad['receipts'] += 1
            compare('capacity_bypass', good, bad, flags)

        revoked = step(s, OPS[2], mask, flags)
        good = step(revoked, OPS[7], mask, flags)
        bad = step(step(s, OPS[7], mask, flags), OPS[2], mask, flags)
        compare('withdrawal_after_act', good, bad, flags)
        bad = clone(revoked)
        if step(s, OPS[7], mask, flags)['receipts'] > s['receipts']:
            bad['receipts'] += 1
            bad['used'] += 1
            bad['rem'] -= 1
        compare('cached_contact_permission', good, bad, flags)
    assert all(v > 0 for v in killed.values()), killed
    print('SR5 reference mutation witnesses:', killed)
    print(f'SR5: {len(killed)} of {len(NAMES)} specified mutants distinguished across 96 profiles')


if __name__ == '__main__':
    check()
