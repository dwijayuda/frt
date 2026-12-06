export function visibleLinks(visible, proposals) {
  const audience = new Set(visible);
  return proposals.filter(edge => edge.parent < edge.child &&
    audience.has(edge.parent) && audience.has(edge.child));
}

export function evidenceFlags(roster, copies) {
  return roster.map(id => [
    copies.some(([origin, bit]) => origin === id && bit),
    copies.some(([origin, bit]) => origin === id && !bit),
  ]);
}

export function evidenceMass(flags) {
  let yes = 1n;
  let no = 1n;
  for (const [positive, negative] of flags) {
    if (positive === negative) continue;
    if (positive) yes *= 3n;
    else no *= 3n;
  }
  return [yes, no];
}

export function consumeOffers(offers, credits, active, granted) {
  const remaining = [...credits];
  const accepted = [];
  for (const [left, right, window] of offers) {
    if (left === right) continue;
    const parties = [left, right];
    if (!parties.every(agent =>
      active[agent] && remaining[agent] > 0 && granted(agent, left, right, window)
    )) continue;
    accepted.push(parties);
    remaining[left]--;
    remaining[right]--;
  }
  return {accepted, remaining};
}
