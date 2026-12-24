const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const languages = ['javascript', 'python', 'c', 'java', 'html', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
const context = { window: {}, Set, Map, Math, Date };
vm.createContext(context);
languages.forEach(language => {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', 'curriculum', `${language}.js`), 'utf8'), context);
});
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'levels.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'practiceManager.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'learning', 'codingPracticeManager.js'), 'utf8'), context);
context.window.GameState = {
  isLanguageAccessible: () => true,
  data: { practiceProgress: { questions: {} }, worlds: {} }
};

const manager = new context.window.Practice.constructor();
const migrated = manager.buildQuestionBank();
const expectedIds = [];
const sourceCategories = new Set();
const areaTopics = new Set();
let builders = 0;

context.window.WORLDS_CONFIG.forEach(world => {
  context.window.CURRICULUM_DATA[world.id].forEach((entry, index) => {
    const levelId = `${world.id}_lvl_${index + 1}`;
    const phaseList = entry.bossData?.phases || entry.phases;
    if ((entry.isBoss === true || Array.isArray(phaseList)) && Array.isArray(phaseList)) {
      phaseList.forEach((phase, phaseIndex) => expectedIds.push(`${levelId}:phase:${phaseIndex + 1}`));
      sourceCategories.add('boss');
    } else if (entry.codeBlocks || entry.mode === 'builder' || entry.m === 'builder') {
      builders++;
    } else {
      expectedIds.push(levelId);
      sourceCategories.add(entry.mode || entry.m || 'question');
    }
    if (world.areas[Math.min(Math.floor(index / 8), world.areas.length - 1)]) {
      areaTopics.add(`${world.id}:${world.areas[Math.min(Math.floor(index / 8), world.areas.length - 1)].id}`);
    }
  });
});

const actualIds = migrated.map(question => question.id);
const expectedSet = new Set(expectedIds);
const actualSet = new Set(actualIds);
const missingIds = expectedIds.filter(id => !actualSet.has(id));
const unexpectedIds = actualIds.filter(id => !expectedSet.has(id));
const duplicateIds = actualIds.filter((id, index) => actualIds.indexOf(id) !== index);

assert.strictEqual(expectedIds.length, 727);
assert.strictEqual(actualIds.length, 727);
assert.strictEqual(expectedSet.size, expectedIds.length);
assert.strictEqual(actualSet.size, actualIds.length);
assert.strictEqual(missingIds.length, 0);
assert.strictEqual(unexpectedIds.length, 0);
assert.strictEqual(duplicateIds.length, 0);
assert.strictEqual(manager.mappingErrors.length, 0);
assert.strictEqual(builders, 63);
assert.strictEqual(areaTopics.size, 70);
assert.strictEqual([...new Set(migrated.map(question => question.world.id))].length, 10);
assert.strictEqual([...new Set(migrated.map(question => question.category))].length, sourceCategories.size);
assert.ok(migrated.every(question => question.sourceRecord));
assert.ok(migrated.some(question => question.isBossPhase &&
  question.sourceRecord === (question.sourceEntry.bossData?.phases || question.sourceEntry.phases)[0]));
assert.ok(migrated.some(question => !question.isBossPhase && question.sourceRecord === question.sourceEntry));

const coding = new context.window.CodingPractice.constructor();
const languageTaxonomies = context.window.WORLDS_CONFIG.map(world => [world.id, coding.getTaxonomy(world.id)]);
assert.strictEqual(languageTaxonomies.length, 10);
assert.ok(languageTaxonomies.every(([, topics]) => topics.length >= 15));
const htmlTopics = coding.getTaxonomy('html').map(([id]) => id);
['document', 'semantic', 'forms', 'tables', 'accessibility', 'media', 'links', 'page-building']
  .forEach(id => assert.ok(htmlTopics.includes(id)));
assert.ok(!['dsa', 'recursion', 'pointers', 'compiler'].some(id => htmlTopics.includes(id)));

console.log(`PASS source MCQ screens: ${expectedIds.length}; mapped: ${actualIds.length}`);
console.log(`PASS missing IDs: ${missingIds.length}; unexpected IDs: ${unexpectedIds.length}; duplicate IDs: ${duplicateIds.length}`);
console.log(`PASS categories: ${sourceCategories.size}; language-area topics: ${areaTopics.size}; languages: 10; builders excluded: ${builders}`);
console.log(`PASS coding topic taxonomy: ${languageTaxonomies.length} languages; HTML-specific topics: ${htmlTopics.length}`);
