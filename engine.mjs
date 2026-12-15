function ok(test, message) {
  if (!test) throw new Error(message);
}
function label(value, field) {
  ok(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= 120 &&
      !/[|\u0000-\u001f]/.test(value),
    field + " must be a nonblank label of at most 120 characters, without edge spaces or pipes",
  );
}
function whole(value, field, min = 0, max = 1000000) {
  ok(
    Number.isSafeInteger(value) && value >= min && value <= max,
    field + " must be a whole number between " + min + " and " + max,
  );
}
function rows(data, table, fields, max, min = 0) {
  ok(
    Array.isArray(data) && data.length >= min && data.length <= max,
    table + " requires " + min + " to " + max + " rows",
  );
  let seen = new Set();
  for (const line of data) {
    for (const name of fields) label(line[name], table + "." + name);
    const id = fields.map((f) => line[f]).join("|");
    ok(!seen.has(id), "Duplicate " + table + " key " + id);
    seen.add(id);
  }
}
function list(text, field, optional = false, max = 100) {
  if (optional && text === "") return [];
  ok(typeof text === "string" && text.length <= max * 124, field + " list is too long");
  const tokens = text.split("|").map((x) => x.trim());
  ok(tokens.length <= max, field + " allows " + max + " entries");
  for (const token of tokens) label(token, field);
  ok(new Set(tokens).size === tokens.length, "Duplicate entry in " + field);
  return tokens;
}
function single(data, name = "settings") {
  ok(Array.isArray(data) && data.length === 1, "Provide exactly one row in " + name);
  return data[0];
}
function bool(value, field) {
  ok(typeof value === "boolean", field + " must be true or false");
}

export const example = {
  settings: [{ topics: "Water|Soil", rounds: 2 }],
  learners: [
    { learner: "L1", team: "Red", topic: "Water", present: true },
    { learner: "L2", team: "Red", topic: "Soil", present: true },
    { learner: "L3", team: "Blue", topic: "Water", present: false },
    { learner: "L4", team: "Blue", topic: "Soil", present: true },
    { learner: "L5", team: "Gold", topic: "Water", present: false },
    { learner: "L6", team: "Gold", topic: "Soil", present: true },
    { learner: "L7", team: "Gray", topic: "Water", present: false },
  ],
};
export function analyze({ settings, learners }) {
  const config = single(settings),
    topics = list(config.topics, "topics", false, 30);
  whole(config.rounds, "rounds", 1, 100);
  rows(learners, "learners", ["learner"], 300, 1);
  const attendance = new Map(),
    teams = new Map(),
    experts = new Map(topics.map((t) => [t, []])),
    visits = [],
    workload = [],
    inactive = [];
  for (const s of learners) {
    label(s.team, "team");
    bool(s.present, "present");
    ok(experts.has(s.topic), "Unknown topic for " + s.learner);
    if (!teams.has(s.team)) teams.set(s.team, new Set());
    if (s.present) {
      teams.get(s.team).add(s.topic);
      attendance.set(s.team, (attendance.get(s.team) || 0) + 1);
      const speaker = { learner: s.learner, team: s.team, topic: s.topic, visits: 0 };
      experts.get(s.topic).push(speaker);
      workload.push(speaker);
    }
  }
  let gaps = [];
  for (const [team, home] of teams) {
    if (!home.size) {
      inactive.push({ team, reason: "No learners present" });
      continue;
    }
    for (const topic of topics)
      if (!home.has(topic)) gaps.push({ team, topic, availableExperts: experts.get(topic).length });
  }
  gaps.sort((a, b) => a.availableExperts - b.availableExperts);
  for (let round = 1; round <= config.rounds && gaps.length; round++) {
    const remaining = new Map(attendance),
      busy = new Set(),
      hosts = new Set();
    gaps = gaps.filter((g) => {
      if (hosts.has(g.team) || !remaining.get(g.team)) return true;
      let winner;
      for (const expert of experts.get(g.topic))
        if (
          !busy.has(expert) &&
          (!hosts.has(expert.team) || remaining.get(expert.team) > 1) &&
          (!winner || expert.visits < winner.visits)
        )
          winner = expert;
      if (!winner) return true;
      winner.visits++;
      busy.add(winner);
      hosts.add(g.team);
      remaining.set(winner.team, remaining.get(winner.team) - 1);
      visits.push({
        round,
        presenter: winner.learner,
        home: winner.team,
        destination: g.team,
        topic: g.topic,
      });
      return false;
    });
    for (const visit of visits)
      if (visit.round === round) visit.homeAudience = remaining.get(visit.destination);
    if (!busy.size) break;
  }
  const uncovered = gaps.map((g) => ({
    ...g,
    reason: g.availableExperts
      ? "No round left with a free presenter, a host slot and someone at home to listen"
      : "No presenter present for this topic",
  }));
  // A hosted lesson can be missed by classmates who are visiting elsewhere.
  const recaps = [],
    present = new Map(),
    travellers = new Map();
  const learnerCoverage = workload.map(({ learner, team }) => ({
    learner,
    team,
    homeTopics: teams.get(team).size,
    visitingLessonsHeard: 0,
    missedWhileAway: 0,
    recapsToGive: 0,
    teamTopicsMissing: uncovered.filter((g) => g.team === team).length,
  }));
  for (const p of learnerCoverage) {
    if (!present.has(p.team)) present.set(p.team, []);
    present.get(p.team).push(p);
  }
  for (const v of visits) {
    if (!travellers.has(v.round)) travellers.set(v.round, new Set());
    travellers.get(v.round).add(v.presenter);
  }
  for (const { round, topic, destination, presenter } of visits) {
    const away = travellers.get(round);
    const group = present.get(destination);
    const listeners = group.filter((p) => !away.has(p.learner));
    for (const p of listeners) p.visitingLessonsHeard++;
    for (const p of group) {
      if (!away.has(p.learner)) continue;
      p.missedWhileAway++;
      const partner = listeners.reduce((best, a) => (a.recapsToGive < best.recapsToGive ? a : best));
      partner.recapsToGive++;
      recaps.push({
        round,
        team: destination,
        topic,
        visitor: presenter,
        learner: p.learner,
        recapPartner: partner.learner,
      });
    }
  }
  // Both roles consume a slot. Keep lesson order for ties and fit the pair
  // into the first shared opening after the visiting rounds.
  const occupied = new Map(learnerCoverage.map(({ learner }) => [learner, new Set()]));
  for (const r of recaps) {
    const learner = occupied.get(r.learner),
      partner = occupied.get(r.recapPartner);
    let slot = 1;
    while (learner.has(slot) || partner.has(slot)) slot++;
    learner.add(slot);
    partner.add(slot);
    r.recapSlot = slot;
  }
  const recapTimetable = recaps
    .map(({ recapSlot, round, team, topic, learner, recapPartner }) => ({
      recapSlot,
      team,
      learner,
      recapPartner,
      topic,
      lessonRound: round,
    }))
    .sort((a, b) => a.recapSlot - b.recapSlot);
  return { visits, uncovered, workload, inactive, learnerCoverage, recaps, recapTimetable };
}
