# Satmaka Arabic • Two Voices, One Soul

[Overview](README.md) · [Score and checks](satmaka.py) · [Casting theorem](Performance.md#7-minimum-live-cast)

## Status and artistic problem

This is a newly written public study for the Satmaka Arabic concept. Its first line sets the working title. The other lines and all note assignments are illustrative. It is independent of any private recording. No audio, private song text, performer identity, account reference or claim about an actual performance is required. The purpose is to let two distinguishable voices articulate one shared request without losing the words.

The study is a devotional duet under D2 because it is presented as a nasheed and its middle is a direct prayer. The address is to God. The text gives no assurance that two people have the same will or that the request will be granted. No classical meter, particular maqam, official translation or ritual use is claimed.

## Text and interpretation

| ID | Written line | Proposed phrasing for singing | Functional translation |
|---|---|---|---|
| A | صَوْتَانِ وَرُوحٌ وَاحِدَةٌ | ṣaw tā ni · wa rū ḥun · wā ḥi dah | Two voices and one soul |
| B | يَا رَبِّ زِدْنَا رَحْمَةً | yā rab bi · zid nā · raḥ mah | My Lord, increase us in mercy |
| C | وَاجْعَلْ لَنَا نُورًا | waj ʿal · la nā · nū rā | And grant us light |
| D | وَاحْفَظْ لَنَا وُدًّا | waḥ faẓ · la nā · wud dā | And preserve affection for us |

The dots are editorial groups. Do not insert a breath at every dot. Choose a connected interior reading and a pause at each line end. A retains the dual and internal nunation, with final -dah. B keeps the two timing positions of the doubled b in rab-bi. Its feminine ending pauses as -ah. C and D join the conjunction to the imperative and use pausal -ā for final accusative nunation. Preserve the doubled d in wud-dā. These are proposed non-recitation readings. Verify pronunciation and idiom with an Arabic-speaking singer before treating the mapping as observed.

Define the required propositions as shared-voice image, request for increased mercy, request for light and request for enduring affection. Prohibit an added assertion of guaranteed divine favor or compulsory human agreement. On the stated glosses A supplies the image, B–D supply the three requests, and the return to A adds no proposition. The echoes borrow their predicates from the lead. Replacing B by another A would preserve the number of jobs while losing the mercy request. This is a semantic counterexample to certifying the piece by duration or coverage of the remaining words alone.

## Complete symbolic score

Take a half-second tick and a 20-tick cell. The form is A B C D A, starting at ticks 0, 20, 40, 60 and 80. Each cell ends in two ticks of silence. The last sound ends at tick 98. The full duration including that silence is 50 seconds. Use a reference pitch of D3 (MIDI 50) for a provisional realization. Each integer is a semitone offset in this example. No tempo or pitch of another recording is inferred.

| Line | Lead durations in ticks | Lead pitches | Answer on the final word | Answer pitches |
|---|---|---|---|---|
| A | 1 2 1 1 2 1 2 1 1 | 0 2 3 2 5 3 3 2 0 | 2 1 3 | 3 2 0 |
| B | 2 2 1 1 2 2 2 | 3 5 3 2 3 2 0 | 3 3 | 2 0 |
| C | 1 2 1 2 3 3 | 2 3 5 7 5 3 | 3 3 | 5 3 |
| D | 1 2 1 2 3 3 | 2 3 5 3 2 0 | 3 3 | 2 0 |

| Job | Local interval | Part | Delivery |
|---|---|---|---|
| Lead | [0,12) | 1 | Sing the entire line, one note per syllable |
| First hum | [4,10) | 2 | Closed-mouth hum on 0, softer than the text |
| Echo | [12,18) | 2 | Rearticulate only the final word |
| Closing hum | [14,18) | 1 | Hum on 0, release with the answer |

Singer 1 states the text and then supports the other singer. Singer 2 enters after the lead has established the phrase. On C the melody reaches its highest point and the answer rests on 3 against 0, leaving an open sonority. D returns to 0. The final A may be quieter without altering the certified pitches. These are performance directions. No mathematical result guarantees the intended tenderness.

### End-to-end checks

1. **Order and coverage (T1–T3).** Lead counts are 9+7+6+6+9 = 37. Answers contribute 3+2+2+2+3 = 12 new lexical occurrences at syllable level. Ten hums give 59 events in 20 jobs. The hums are excluded from lexical alignment. On A the cuts are at carrier counts 0 through 9, and the elapsed boundaries are 0,1,3,4,5,7,8,10,11,12. Exact durations leave one alignment. Nine syllables with ten unit carriers and one or two allowed ticks per syllable give nine placements. Eight carriers give none.
2. **Pitch (T4).** The inventory is {0,2,3,5,7}. Within each lead, no consecutive leap exceeds three semitones. Singer 1 covers [0,7] and singer 2 covers [0,5]. For illustrative target windows [−2,8] and [−1,7] the common integer shifts are −1, 0 and 1. Replacing the first window by [0,6] makes a common transposition impossible. These windows are invented examples.
3. **Form and melodic grammar (T5–T6).** A simple grammar reads the five line labels in order, tests final degrees 0,0,3,0,0 and requires a peak of 7 in C. A single alternative that ends C on 0 stays inside the inventory yet violates this grammar. The grammar is a local authorial decision. A full maqam analysis would need independent evidence for the course, tuning and ornament vocabulary.
4. **Timing and resource (T7–T9).** Gap g = 2. Singer 1 has two ticks between the lead and closing hum and two more before the next lead. Singer 2 has two ticks between first hum and echo and six before the next first hum. With abstract capacity 12, unit debit per sounding tick and recovery 6 per silent tick, the lead reaches zero exactly and every two-tick rest resets capacity. At recovery 3 the first singer reaches 6 after the first lead break, 2 after the hum, and 8 at the next lead. That lead fails despite valid local gaps.
5. **Cast and repair (T10–T14).** Two paths are given by the table. Concurrent lead and hum prove one impossible. The last cell inherits the same result. At g = 2 extending the first hum to 11 leaves neither performer available at 12. Returning to 10 is a one-tick minimum repair. A strict instruction to keep that background voice sounding across the entire cell is also false. T14 finds uncovered intervals. A third part or a different brief is needed if uninterrupted support and two other simultaneous phonations are mandatory.
6. **Source and observation (T15–T18).** In the planned graph mix captured solo takes and captured hums, with permitted EQ. The H model accepts. Replace one leaf by a generated hum or add an audible guide and H rejects. If either history is compatible with a release label, report unknown. No evidence cases give conflict. The example has no actual session graph or release permissions. Its symbolic pass conveys neither.
7. **Choice (T19–T22).** Compare ending the hum at 10 with preserving 11 by adding a singer. The first changes one tick and costs two singers. The second changes zero ticks and costs three singers. Both are nondominated on those coordinates. With a hard duet requirement choose the former. Whether the shortened hum makes the next onset easier to understand is a listener-study question.

### Sensitivity and falsification

Here h is the first hum's end. All cells give minimum singers for one block.

| Gap / h | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|
| 0 | 2 | 2 | 2 | 2 | 2 |
| 1 | 2 | 2 | 2 | 2 | 3 |
| 2 | 2 | 2 | 2 | 3 | 3 |
| 3 | 3 | 3 | 3 | 3 | 4 |
| 4 | 3 | 3 | 3 | 4 | 4 |

T12 gives two iff g ≤ 2 and h+g ≤ 12. Four are necessary iff no transition exists, equivalent to g > 2 and h+g > 14 here. Otherwise exactly one transition is possible in a maximum matching and three suffice. The checker compares this formula with an augmenting-path algorithm and direct assignment enumeration.

**Robustness matters.** Nominally both within-cell gaps are tight. If only the first hum can overrun by one tick, scheduling it to end at 9 protects its transition. If every job may release one tick late, that change alone cannot protect the lead-to-closing transition or the handoff into the next lead. Increase those gaps too, revise the cast, or reduce the uncertainty by rehearsal.

### Reproduce

From the repository root with Python 3.12, run `python projects/ftvm/satmaka.py > /tmp/satmaka.csv`. Rows are grouped by job and use global ticks, so overlapping jobs need sorting by onset for playback. The two nonlexical roles carry the label mm. Occurrence IDs distinguish the return of A from its first statement. No audio device or network is needed.

The checker covers coverage counts for the specified durations, lead inventory and leaps, job timing, fixed two-person assignment, path witnesses, the grid and four evidence verdicts. The semantic review, pronunciation, resource example, range intersection, robust timing perturbations and audience response are outside the automated checks. The Lean declarations prove their stated abstractions independently. There is no proof that the Python interpreter implements the Lean definitions.
