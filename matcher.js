function parseList(value) {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isNaN(n) ? fallback : n;
}

function inRange(value, min, max) {
  return value >= min && value <= max;
}

function scoreTrack(track, input) {
  // Alleen actieve tracks
  if (String(track.active).trim().toUpperCase() !== "TRUE") {
    return 0;
  }

  let score = 0;

  // Basis ranges
  if (inRange(input.energy_level, num(track.energy_min), num(track.energy_max))) {
    score += 2;
  }

  if (inRange(input.mental_load, num(track.mental_load_min), num(track.mental_load_max))) {
    score += 2;
  }

  if (
    inRange(
      input.emotional_tension,
      num(track.emotional_tension_min),
      num(track.emotional_tension_max)
    )
  ) {
    score += 1;
  }

  if (
    inRange(
      input.active_capacity,
      num(track.active_capacity_min),
      num(track.active_capacity_max)
    )
  ) {
    score += 1;
  }

  // Optionele extra ranges
  if (
    input.need_for_structure !== undefined &&
    inRange(
      input.need_for_structure,
      num(track.need_for_structure_min),
      num(track.need_for_structure_max)
    )
  ) {
    score += 1;
  }

  if (
    input.need_for_expression !== undefined &&
    inRange(
      input.need_for_expression,
      num(track.need_for_expression_min),
      num(track.need_for_expression_max)
    )
  ) {
    score += 1;
  }

  // Mode bonus
  const modes = parseList(track.modes);
  if (input.mode && modes.includes(String(input.mode).toLowerCase())) {
    score += 2;
  }

  // Tag bonus
  const trackTags = parseList(track.tags);
  const inputTags = Array.isArray(input.tags)
    ? input.tags.map((t) => String(t).trim().toLowerCase())
    : [];

  inputTags.forEach((tag) => {
    if (trackTags.includes(tag)) {
      score += 1;
    }
  });

  // Contra straf
  const contraTags = parseList(track.contra_tags);
  inputTags.forEach((tag) => {
    if (contraTags.includes(tag)) {
      score -= 2;
    }
  });

  // Style bonus
  const styleLabels = parseList(track.style_labels);
  if (input.style && styleLabels.includes(String(input.style).toLowerCase())) {
    score += 1;
  }

  // Priority bonus
  score += num(track.priority, 0);

  return score;
}

function matchTracks(tracks, input) {
  const scored = tracks.map((track) => ({
    ...track,
    score: scoreTrack(track, input),
  }));

  return scored
    .filter((t) => t.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

module.exports = { matchTracks };