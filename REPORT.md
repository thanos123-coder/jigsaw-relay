# Jigsaw Relay

Community operations · Product report · Version 0.2.0 · 15 December 2026

**Repair a classroom jigsaw activity after absences leave teams without a presenter for a required topic.**

## Who would open it

A teacher discovers that two home teams lost their water-cycle presenters today. A third team has one prepared expert. With two visiting rounds that student can visit both teams, one after the other.

## Check who missed a visitor

A home team can receive every required presentation while a learner misses one by visiting another team. Jigsaw Relay reports the size of the audience left at home, yet a teacher cannot tell who missed which explanation without cross-checking the entire rota.

Added individual lesson coverage and recap partners drawn from the actual audience.

Select `learnerCoverage` in **Results**. Compare missedWhileAway with teamTopicsMissing. Use recaps to pair a returning presenter with someone who stayed home for that lesson.

**Worked example** — Two teams of two learners each exchange one presenter in the same round. Both teams receive the topic, but each presenter needs one recap from the teammate who stayed.

## Research and comparison

* [The Jigsaw Classroom · Ten steps](https://www.jigsaw.org/) — Students return from expert groups to explain their segments to teammates and later take a quiz. A visit logged against the team does not establish that each member heard it.

* [Carnegie Mellon Eberly Center · Retrieval practice](https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/retrievalpractice/) — Recalling ideas from memory in a low-stakes task is one way to revisit material. A teammate who heard the explanation is a plausible partner for a short recap.

The standard jigsaw sequence assumes learners return to the home group. In the visiting variation some remain away during another expert’s lesson. A learner-level check complements the existing team coverage and workload totals.

## Design and verification for version 0.2

Create a catch-up list identifying each presenter who missed a visitor, the topic and round, and a teammate who remained for that lesson. Separate topics the entire team still needs from lessons missed by individuals.

Index travellers by round and home team. Cross-reference each incoming lesson with those departures and identify the remaining listeners from the present roster. Assign a recap partner from those who heard the talk, distributing requests by prior recap count and then roster order. Keep the existing visit sequence. Never count an absent learner as either a listener or a presenter.

**Check this case** — Have two learners teach Soil for Red and two teach Water for Blue. If one from each team visits the other in the same round, both teams are covered but two presenters need recaps with the respective stayers. In two one-person teams exchanging visits in separate rounds there are no such misses.

This records a chance to hear an explanation. It cannot verify attention or mastery, and recap partners need time after visiting rounds.

**Implementation limits** — This assumes all present learners heard their home lessons. A chance to hear a topic does not establish mastery.

## Follow-up review

Added a catch-up timetable that avoids assigning a learner to two recaps at the same time, whether listening or explaining.

Read recapTimetable by recapSlot after the visiting rounds. Pairs in the same slot can meet together, and lessonRound identifies the original visit.

**Regression case** — When two Red presenters return to one listener, the listener gives recaps in slots 1 and 2. A separate Blue pair can use slot 1.

Each pair gets one equal-length session. The first available slot rule can require more sessions than a globally shortest timetable.

## Alternate example · Blue’s water presenter returns

Mark L3 present. Blue can cover Water at home, leaving a single visit from L1 to Gold in round 1.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `visits` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — A visit needs at least one learner at home to listen. Two one-person teams exchanging topics need separate rounds.

## Why build a separate tool

Keep home teams fixed and schedule visiting topic experts in rounds so nobody must present twice in the same round and every uncovered topic remains visible.

Try that task with [SagiKatan/GroupDivision](https://github.com/SagiKatan/GroupDivision) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`student group assignment stars:>=1000`](https://github.com/search?type=repositories&q=student+group+assignment+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`student group assignment in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=student+group+assignment+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`settings`** — One row with topics as distinct labels separated by | and rounds as the positive whole number of visiting periods after home presentations.

* **`learners`** — Use one unique learner alias, team label, assigned topic and present boolean per student. Include absent students to preserve team membership.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

List each active team’s missing topics after home presentations. In each visiting round order gaps by the number of present experts for that topic, then team and topic input order. Assign the eligible expert with fewest visits to date, using row order for ties. Each guest can teach once per round and each team can host one guest. Skip a whole team if all its members are absent.

## What to do with the result

Read visits aloud using round, destination and presenter. Check uncovered for remaining topics and workload for students making repeated trips. Add a round or restore an absent learner to compare.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`settings`** — `topics` (string), `rounds` (number)

* **`learners`** — `learner` (string), `team` (string), `topic` (string), `present` (boolean)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`visits`** · 2 → 1 rows. `round`, `presenter`, `home`, `destination`, `topic`, `homeAudience`.

* **`uncovered`** · 0 → 0 rows. Empty in both examples.

* **`workload`** · 4 → 5 rows. `learner`, `team`, `topic`, `visits`.

* **`inactive`** · 1 → 1 rows. `team`, `reason`.

* **`learnerCoverage`** · 4 → 5 rows. `learner`, `team`, `homeTopics`, `visitingLessonsHeard`, `missedWhileAway`, `recapsToGive`, `teamTopicsMissing`.

* **`recaps`** · 0 → 0 rows. Empty in both examples.

* **`recapTimetable`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

The plan assumes visitors have finished their own presentations and can miss the visiting lesson at home. Greedy selection may require extra rounds.

## Acceptance cases

One expert can cover two destinations in two rounds. A single round leaves one destination uncovered. A topic with no present expert remains unassigned.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* One expert can take two trips across two rounds
* One round leaves one destination
* No present expert is explicitly reported
* Reject unknown material
* Replaying an exported workspace preserves the original rows and result
* Two one-person teams alternate visits to keep a listener at home
* Count learners rather than distinct topics when reserving an audience
* Mutual visits with listeners produce a recap for each travelling presenter
* Separate single-learner rounds need no recaps and absent pupils are excluded
* Every present learner accounts for all topics even after a lost visiting round
* A listener giving two recaps cannot meet both travelers in the same slot

## Pilot before broader release

Try the plan alongside a teacher’s usual regrouping and count teams that heard every topic without extending the period.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
