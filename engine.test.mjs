import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";

test("one expert can take two trips across two rounds", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.visits.map((v) => [v.destination, v.round]),
    [
      ["Blue", 1],
      ["Gold", 2],
    ],
  );
  assert.equal(r.workload[0].visits, 2);
  assert.equal(r.inactive[0].team, "Gray");
});
test("one round leaves one destination", () => {
  const x = structuredClone(example);
  x.settings[0].rounds = 1;
  assert.equal(analyze(x).uncovered[0].team, "Gold");
});
test("no present expert is explicitly reported", () => {
  const x = structuredClone(example);
  x.learners[0].present = false;
  const r = analyze(x);
  assert.equal(r.uncovered.length, 3);
  assert.ok(r.uncovered.every((g) => g.availableExperts === 0));
});
test("reject unknown material", () =>
  assert.throws(() => analyze({ ...example, settings: [{ topics: "Air", rounds: 1 }] }), /topic/));

test("replaying an exported workspace preserves the original rows and result", () => {
  const copy = structuredClone(example);
  const first = analyze(copy);
  assert.deepEqual(copy, example);
  assert.deepEqual(analyze(JSON.parse(JSON.stringify(copy))), JSON.parse(JSON.stringify(first)));
});

test("Two one-person teams alternate visits to keep a listener at home", () => {
  const x = structuredClone(example);
  x.learners = [x.learners[0], x.learners[3]];
  const r = analyze(x);
  assert.deepEqual(
    r.visits.map((v) => [v.round, v.homeAudience]),
    [
      [1, 1],
      [2, 1],
    ],
  );
  assert.equal(r.uncovered.length, 0);
  x.settings[0].rounds = 1;
  assert.match(analyze(x).uncovered[0].reason, /listen/);
});

test("Count learners rather than distinct topics when reserving an audience", () => {
  const x = structuredClone(example);
  x.learners = [x.learners[0], x.learners[3], { ...x.learners[0], learner: "L8" }];
  assert.equal(analyze(x).visits[0].homeAudience, 2);
});

test("Mutual visits with listeners produce a recap for each travelling presenter", () => {
  const learners = ["Red", "Red", "Blue", "Blue"].map((team, i) => ({
    learner: "L" + i,
    team,
    topic: i < 2 ? "Soil" : "Water",
    present: true,
  }));
  const r = analyze({ ...example, learners });
  assert.equal(r.uncovered.length, 0);
  assert.deepEqual(
    r.recaps.map((p) => [p.learner, p.recapPartner, p.topic]),
    [
      ["L0", "L1", "Water"],
      ["L2", "L3", "Soil"],
    ],
  );
});
test("Separate single-learner rounds need no recaps and absent pupils are excluded", () => {
  const learners = [example.learners[0], example.learners[3], example.learners[6]];
  const r = analyze({ ...example, learners });
  assert.deepEqual(r.recaps, []);
  assert.deepEqual(
    r.learnerCoverage.map((a) => [a.learner, a.visitingLessonsHeard]),
    [
      ["L1", 1],
      ["L4", 1],
    ],
  );
});
test("Every present learner accounts for all topics even after a lost visiting round", () => {
  for (const rounds of [1, 2, 3]) {
    const r = analyze({ ...example, settings: [{ topics: "Water|Soil|Wind", rounds }] });
    for (const u of r.learnerCoverage)
      assert.equal(u.homeTopics + u.visitingLessonsHeard + u.missedWhileAway + u.teamTopicsMissing, 3);
    assert.equal(
      r.recaps.length,
      r.learnerCoverage.reduce((n, u) => n + u.recapsToGive, 0),
    );
    assert.ok(r.learnerCoverage.every((u) => u.teamTopicsMissing >= 1));
  }
});

test("A listener giving two recaps cannot meet both travelers in the same slot", () => {
  const settings = [{ topics: "Water|Soil", rounds: 1 }];
  const learners = ["Red", "Red", "Red", "Blue", "Blue", "Gold"].map((team, i) => ({
    learner: "L" + i,
    team,
    topic: i < 3 ? "Water" : "Soil",
    present: true,
  }));
  const r = analyze({ settings, learners });
  const red = r.recapTimetable.filter((t) => t.team === "Red");
  assert.deepEqual(
    red.map((t) => [t.learner, t.recapPartner, t.recapSlot]),
    [
      ["L0", "L2", 1],
      ["L1", "L2", 2],
    ],
  );
  assert.equal(r.recapTimetable.filter((t) => t.recapSlot === 1).length, 2);
  const uses = r.recapTimetable.flatMap((t) =>
    [t.learner, t.recapPartner].map((p) => JSON.stringify([t.recapSlot, p])),
  );
  assert.equal(new Set(uses).size, uses.length);
});
