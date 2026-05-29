/**
 * test.js – Unit tests for filterEmployeesBySkills
 *
 * Run with:   node server/test.js
 *
 * No external dependencies — uses Node's built-in `assert` module.
 * The function is reimplemented here as a plain JS copy so the tests
 * work without a TypeScript compilation step.
 */

import assert from 'assert';

/* ──────────────────────────────────────────────
   Inline copy of filterEmployeesBySkills (JS)
   Kept in sync with server/db.ts
   ────────────────────────────────────────────── */
function filterEmployeesBySkills(employees, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) {
    return employees;
  }

  const normalizedRequired = requiredSkills.map(s => s.toLowerCase().trim());

  return employees.filter(emp => {
    if (!emp.skills || emp.skills.length === 0) return false;

    return emp.skills.some(empSkill => {
      const normalizedEmpSkill = empSkill.toLowerCase().trim();
      return normalizedRequired.some(reqSkill =>
        normalizedEmpSkill.includes(reqSkill) || reqSkill.includes(normalizedEmpSkill)
      );
    });
  });
}

/* ──────────────────────────────────────────────
   Shared fixtures
   ────────────────────────────────────────────── */
const EMPLOYEES = [
  { id: 'e1', name: 'Alice',   skills: ['React', 'Node.js', 'TypeScript'] },
  { id: 'e2', name: 'Bob',     skills: ['Python', 'Django', 'PostgreSQL'] },
  { id: 'e3', name: 'Charlie', skills: ['Java', 'Spring Boot', 'AWS'] },
  { id: 'e4', name: 'Diana',   skills: ['React', 'GraphQL', 'AWS'] },
  { id: 'e5', name: 'Eve',     skills: [] },                         // no skills
  { id: 'e6', name: 'Frank',   skills: null },                       // null skills
  { id: 'e7', name: 'Grace',   skills: ['node'] },                   // lowercase variant
  { id: 'e8', name: 'Hank',    skills: ['React Native', 'Expo'] },  // partial match test
];

/* ──────────────────────────────────────────────
   Minimal test runner
   ────────────────────────────────────────────── */
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌  ${name}`);
    console.error(`       ${err.message}`);
    failed++;
  }
}

function ids(employees) {
  return employees.map(e => e.id).sort();
}

/* ──────────────────────────────────────────────
   Test cases
   ────────────────────────────────────────────── */
console.log('\n─────────────────────────────────────────');
console.log(' filterEmployeesBySkills – test suite');
console.log('─────────────────────────────────────────\n');

// 1. No filter → all employees returned unchanged
test('returns full list when requiredSkills is undefined', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, undefined);
  assert.strictEqual(result.length, EMPLOYEES.length);
  assert.strictEqual(result, EMPLOYEES, 'should return the same array reference');
});

// 2. Empty requiredSkills → all employees returned unchanged
test('returns full list when requiredSkills is []', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, []);
  assert.strictEqual(result.length, EMPLOYEES.length);
});

// 3. Exact match (case-insensitive)
test('matches employees with an exact skill (case-insensitive)', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['react']);
  // e1 (React), e4 (React), e8 (React Native) — "react" is substring of "react native"
  assert.deepStrictEqual(ids(result), ['e1', 'e4', 'e8'].sort());
});

// 4. Partial match: required skill is substring of employee skill
test('matches when required skill is a substring of employee skill', () => {
  // "node" should match "Node.js" (node ⊂ node.js)
  const result = filterEmployeesBySkills(EMPLOYEES, ['node']);
  // e1 has "Node.js", e7 has "node"
  assert.ok(ids(result).includes('e1'), 'Alice (Node.js) should match');
  assert.ok(ids(result).includes('e7'), 'Grace (node) should match');
});

// 5. Partial match: employee skill is substring of required skill
test('matches when employee skill is a substring of required skill', () => {
  // required: "postgresql database" — "postgresql" ⊂ "postgresql database"
  // Bob has "PostgreSQL"
  const result = filterEmployeesBySkills(EMPLOYEES, ['postgresql database']);
  assert.ok(ids(result).includes('e2'), 'Bob (PostgreSQL) should match');
});

// 6. Multiple required skills – union (OR) semantics
test('matches employees who have ANY of the required skills', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['Python', 'AWS']);
  // Bob (Python), Charlie (AWS), Diana (AWS)
  assert.deepStrictEqual(ids(result), ['e2', 'e3', 'e4'].sort());
});

// 7. Employees with empty skills array are excluded
test('excludes employees with an empty skills array', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['React']);
  assert.ok(!ids(result).includes('e5'), 'Eve (empty skills) should not match');
});

// 8. Employees with null skills are excluded
test('excludes employees with null skills', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['React']);
  assert.ok(!ids(result).includes('e6'), 'Frank (null skills) should not match');
});

// 9. No employees match
test('returns empty array when no employees match required skills', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['Rust', 'Kotlin', 'Haskell']);
  assert.strictEqual(result.length, 0);
});

// 10. All employees match
test('returns all (skill-having) employees when required skill is broad enough', () => {
  // Every employee that has skills will have at least one char, so a very short
  // required skill that is a substring of many real skills: "a"
  const result = filterEmployeesBySkills(EMPLOYEES, ['a']); // 'a' in Java, React, GraphQL…
  // Only e5 (empty) and e6 (null) should not match
  assert.ok(!ids(result).includes('e5'));
  assert.ok(!ids(result).includes('e6'));
});

// 11. Empty employees list
test('returns empty array when employees list is empty', () => {
  const result = filterEmployeesBySkills([], ['React']);
  assert.strictEqual(result.length, 0);
});

// 12. Whitespace is trimmed from required skills
test('trims whitespace from required skills before matching', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['  React  ']);
  assert.ok(ids(result).includes('e1'), 'Alice should match despite surrounding spaces');
});

// 13. Mixed case in required skills
test('handles mixed case in required skills', () => {
  const result = filterEmployeesBySkills(EMPLOYEES, ['PYTHON']);
  assert.ok(ids(result).includes('e2'), 'Bob (Python) should match PYTHON');
});

// 14. Does not mutate original array
test('does not mutate the original employees array', () => {
  const original = [...EMPLOYEES];
  filterEmployeesBySkills(EMPLOYEES, ['React']);
  assert.strictEqual(EMPLOYEES.length, original.length, 'original array length should be unchanged');
});

// 15. Single employee, single matching skill
test('works with a single employee and single matching skill', () => {
  const single = [{ id: 'x1', name: 'Xena', skills: ['Go'] }];
  const result = filterEmployeesBySkills(single, ['go']);
  assert.strictEqual(result.length, 1);
});

/* ──────────────────────────────────────────────
   Summary
   ────────────────────────────────────────────── */
console.log('\n─────────────────────────────────────────');
console.log(` Results: ${passed} passed, ${failed} failed`);
console.log('─────────────────────────────────────────\n');

if (failed > 0) {
  process.exit(1);
}
