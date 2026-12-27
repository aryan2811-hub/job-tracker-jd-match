import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractSkills, analyzeJD, canonicalizeSkill } from '../src/lib/match.js';
import { SKILL_DICTIONARY, DEFAULT_MY_SKILLS } from '../src/lib/skills.js';

test('dictionary has 100+ skills', () => {
  assert.ok(SKILL_DICTIONARY.length >= 100, `only ${SKILL_DICTIONARY.length} skills`);
});

test('extracts skills from a typical JD', () => {
  const jd = 'We need a developer with React, Node.js, MongoDB and REST APIs experience.';
  const found = extractSkills(jd);
  assert.ok(found.includes('React'));
  assert.ok(found.includes('Node.js'));
  assert.ok(found.includes('MongoDB'));
  assert.ok(found.includes('REST APIs'));
});

test('aliases resolve to canonical names (JS, Node, ML)', () => {
  const found = extractSkills('Strong JS and Node skills. ML experience is a plus.');
  assert.ok(found.includes('JavaScript'));
  assert.ok(found.includes('Node.js'));
  assert.ok(found.includes('Machine Learning'));
});

test('word boundaries: Java does not match inside JavaScript', () => {
  const found = extractSkills('Expert in JavaScript and TypeScript.');
  assert.ok(found.includes('JavaScript'));
  assert.ok(!found.includes('Java'));
});

test('handles special-character skills C++ and C#', () => {
  const found = extractSkills('Experience with C++ or C# required.');
  assert.ok(found.includes('C++'));
  assert.ok(found.includes('C#'));
});

test('empty or invalid JD returns no skills', () => {
  assert.deepEqual(extractSkills(''), []);
  assert.deepEqual(extractSkills('   '), []);
  assert.deepEqual(extractSkills(null), []);
  assert.deepEqual(extractSkills(undefined), []);
});

test('canonicalizeSkill maps aliases and keeps unknown skills', () => {
  assert.equal(canonicalizeSkill('js'), 'JavaScript');
  assert.equal(canonicalizeSkill('Node'), 'Node.js');
  assert.equal(canonicalizeSkill(' react '), 'React');
  assert.equal(canonicalizeSkill('COBOL'), 'COBOL');
  assert.equal(canonicalizeSkill(''), '');
});

test('score calculation: matched / required', () => {
  const jd = 'React, JavaScript, Python and Docker required.';
  const result = analyzeJD(jd, ['React', 'JavaScript', 'Python']);
  assert.equal(result.required.length, 4);
  assert.deepEqual(result.matched.sort(), ['JavaScript', 'Python', 'React']);
  assert.deepEqual(result.missing, ['Docker']);
  assert.equal(result.score, 75);
  assert.equal(result.verdict, 'Strong match');
});

test('perfect match scores 100, no match scores 0', () => {
  assert.equal(analyzeJD('React and CSS', ['React', 'CSS']).score, 100);
  const none = analyzeJD('Docker and Kubernetes', ['React']);
  assert.equal(none.score, 0);
  assert.equal(none.verdict, 'Stretch');
});

test('empty JD analysis is safe', () => {
  const result = analyzeJD('', DEFAULT_MY_SKILLS);
  assert.equal(result.score, 0);
  assert.deepEqual(result.required, []);
  assert.equal(result.verdict, 'No skills detected');
  assert.ok(result.suggestions.length >= 1);
});

test('my skills given as aliases still match', () => {
  const result = analyzeJD('JavaScript and Node.js developer', ['JS', 'node']);
  assert.equal(result.score, 100);
});

test("Aryan's default skills match a full-stack JD strongly", () => {
  const jd = `Full Stack Developer: React, Node.js, Express, MongoDB, JavaScript,
    HTML, CSS, REST APIs, Git and GitHub. JWT authentication experience preferred.`;
  const result = analyzeJD(jd, DEFAULT_MY_SKILLS);
  assert.ok(result.score >= 75, `score was ${result.score}`);
  assert.equal(result.verdict, 'Strong match');
});
