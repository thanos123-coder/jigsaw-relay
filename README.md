# Jigsaw Relay

Repair a classroom jigsaw activity after absences leave teams without a presenter for a required topic.

A teacher discovers that two home teams lost their water-cycle presenters today. A third team has one prepared expert. With two visiting rounds that student can visit both teams, one after the other.

## Check who missed a visitor

Added individual lesson coverage and recap partners drawn from the actual audience. Two teams of two learners each exchange one presenter in the same round. Both teams receive the topic, but each presenter needs one recap from the teammate who stayed.

Added a catch-up timetable that avoids assigning a learner to two recaps at the same time, whether listening or explaining.

![Jigsaw Relay offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `learnerCoverage` in Results. Compare missedWhileAway with teamTopicsMissing. Use recaps to pair a returning presenter with someone who stayed home for that lesson.

Read recapTimetable by recapSlot after the visiting rounds. Pairs in the same slot can meet together, and lessonRound identifies the original visit.

This assumes all present learners heard their home lessons. A chance to hear a topic does not establish mastery. Each pair gets one equal-length session. The first available slot rule can require more sessions than a globally shortest timetable.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Blue’s water presenter returns** — Mark L3 present. Blue can cover Water at home, leaving a single visit from L1 to Gold in round 1.

Choose **Compare examples** to load the second case and inspect `visits`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

A visit needs at least one learner at home to listen. Two one-person teams exchanging topics need separate rounds.

## Input reference

- **`settings`** · One row with topics as distinct labels separated by | and rounds as the positive whole number of visiting periods after home presentations.
  
  Headers — `topics`, `rounds`
- **`learners`** · Use one unique learner alias, team label, assigned topic and present boolean per student. Include absent students to preserve team membership.
  
  Headers — `learner`, `team`, `topic`, `present`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `visits` · 2 sample rows
- `uncovered` · 0 sample rows
- `workload` · 4 sample rows
- `inactive` · 1 sample rows
- `learnerCoverage` · 4 sample rows
- `recaps` · 0 sample rows
- `recapTimetable` · 0 sample rows

First row of `learnerCoverage` from the included example

```json
{
  "learner": "L1",
  "team": "Red",
  "homeTopics": 2,
  "visitingLessonsHeard": 0,
  "missedWhileAway": 0,
  "recapsToGive": 0,
  "teamTopicsMissing": 0
}
```

Read visits aloud using round, destination and presenter. Check uncovered for remaining topics and workload for students making repeated trips. Add a round or restore an absent learner to compare.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv learnerCoverage
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace settings=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `jigsaw-relay --demo`. Remove it with `npm uninstall --global jigsaw-relay`.

## Method and limits

List each active team’s missing topics after home presentations. In each visiting round order gaps by the number of present experts for that topic, then team and topic input order. Assign the eligible expert with fewest visits to date, using row order for ties. Each guest can teach once per round and each team can host one guest. Skip a whole team if all its members are absent.

The plan assumes visitors have finished their own presentations and can miss the visiting lesson at home. Greedy selection may require extra rounds.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
