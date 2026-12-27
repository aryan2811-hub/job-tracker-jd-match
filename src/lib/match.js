// Pure JD-matching logic — no React, no DOM — so it can be unit-tested with node --test.
//
// How it works (simple version):
// 1. We keep a dictionary of known skills and their aliases (JS -> JavaScript).
// 2. We scan the job description text for each skill/alias using word boundaries,
//    so "Java" does not match inside "JavaScript".
// 3. Skills found in the JD are the "required" skills. We compare them with the
//    user's skill list: matched vs missing, and score = matched / required * 100.

import { SKILL_DICTIONARY } from './skills.js';

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// True if `alias` appears in `textLower` as a standalone term.
// Boundaries exclude letters/digits and the characters that are part of skill
// names like C++, C#, Node.js — so "java" won't match "javascript" and
// "node" still matches "Node.js" only via its own alias rules.
function containsTerm(textLower, alias) {
  const pattern = new RegExp(
    `(?<![a-z0-9+#.])${escapeRegExp(alias)}(?![a-z0-9+#])`,
    'i',
  );
  return pattern.test(textLower);
}

// Map any spelling of a skill to its canonical name, e.g. "js" -> "JavaScript".
// Returns the trimmed input unchanged if the skill is not in the dictionary.
export function canonicalizeSkill(skill) {
  if (!skill || typeof skill !== 'string') return '';
  const needle = skill.trim().toLowerCase();
  if (!needle) return '';
  for (const entry of SKILL_DICTIONARY) {
    if (entry.name.toLowerCase() === needle || entry.aliases.includes(needle)) {
      return entry.name;
    }
  }
  return skill.trim();
}

// Extract the canonical names of all dictionary skills mentioned in a JD.
export function extractSkills(jdText) {
  if (!jdText || typeof jdText !== 'string' || !jdText.trim()) return [];
  const text = jdText.toLowerCase();
  const found = [];
  for (const entry of SKILL_DICTIONARY) {
    // Longest aliases first so specific spellings win (order doesn't change
    // the result, it just avoids redundant checks).
    const aliases = [...entry.aliases].sort((a, b) => b.length - a.length);
    if (aliases.some((alias) => containsTerm(text, alias))) {
      found.push(entry.name);
    }
  }
  return found;
}

export function verdictForScore(score, requiredCount) {
  if (!requiredCount) return 'No skills detected';
  if (score >= 75) return 'Strong match';
  if (score >= 50) return 'Good match';
  return 'Stretch';
}

// Main entry point: compare a JD against the user's skills.
export function analyzeJD(jdText, mySkills = []) {
  const required = extractSkills(jdText);
  const mine = new Set(
    (mySkills || []).map(canonicalizeSkill).filter(Boolean),
  );
  const matched = required.filter((skill) => mine.has(skill));
  const missing = required.filter((skill) => !mine.has(skill));
  const score = required.length
    ? Math.round((matched.length / required.length) * 100)
    : 0;

  const suggestions = [];
  if (!required.length) {
    suggestions.push(
      'No known tech skills were detected. Paste the full job description, including the requirements section.',
    );
  } else {
    if (missing.length) {
      suggestions.push(
        `Focus on learning or highlighting: ${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ` and ${missing.length - 5} more` : ''}.`,
      );
    }
    if (matched.length) {
      suggestions.push(
        `Lead your resume with your matched skills: ${matched.slice(0, 5).join(', ')}.`,
      );
    }
    if (score >= 75) {
      suggestions.push('Strong fit — apply early and tailor your resume to this JD.');
    } else if (score >= 50) {
      suggestions.push('Good fit — apply, and prepare examples for the missing skills you are learning.');
    } else {
      suggestions.push('Stretch role — apply if you are excited about it, but keep building the missing skills.');
    }
  }

  return {
    required,
    matched,
    missing,
    score,
    verdict: verdictForScore(score, required.length),
    suggestions,
  };
}
