const fs = require('fs');
const path = require('path');
const vm = require('vm');

const context = {
  window: { addEventListener: () => {} },
  document: {
    getElementById: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {}
  },
  localStorage: { getItem: () => null },
  console
};
vm.createContext(context);

const root = path.join(__dirname, '..');
const languages = ['javascript', 'python', 'c', 'java', 'html', 'cpp', 'csharp', 'go', 'ruby', 'swift'];
languages.forEach(language => {
  const source = fs.readFileSync(path.join(root, 'js', 'curriculum', `${language}.js`), 'utf8');
  vm.runInContext(source, context);
});
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'levels.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'codingQuestions.js'), 'utf8'), context);
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'battleZone.js'), 'utf8'), context);

const battle = context.window.BattleZone;
const freeWorlds = context.window.WORLDS_CONFIG.filter(world => world.tier === 'free');
let failures = 0;

if (battle.getUsableChallenges('cpp').length !== 0) {
  console.error('FAIL: premium terminal challenges are accessible through the Battle Zone selector.');
  failures++;
}

freeWorlds.forEach(world => {
  const challenges = battle.getUsableChallenges(world.id);
  if (challenges.length < 3) {
    console.error(`FAIL: ${world.id} has only ${challenges.length} usable terminal challenges.`);
    failures++;
    return;
  }

  battle.worldId = world.id;
  for (let mission = 1; mission <= 50; mission++) {
    const selected = [0, 1, 2].map(index => battle.getTerminalChallenge(mission, index));
    if (selected.some(challenge => !challenge)) {
      console.error(`FAIL: ${world.id} mission ${mission} has an empty terminal challenge.`);
      failures++;
      continue;
    }
    if (new Set(selected.map(challenge => challenge.levelNumber)).size !== selected.length) {
      console.error(`FAIL: ${world.id} mission ${mission} reuses a challenge across terminals.`);
      failures++;
    }
  }
  console.log(`✓ ${world.id}: ${challenges.length} complete curriculum questions rotate through 50 missions × 3 terminals.`);
});

const jsCodingMissions = Array.from({ length: 30 }, (_, index) => {
  battle.worldEntry = true;
  battle.worldId = 'javascript';
  return battle.getWorldCodingQuestion(index + 1)?.id;
});
if (jsCodingMissions.some(id => !id) || new Set(jsCodingMissions).size !== 30 || battle.getWorldCodingQuestion(31) !== null) {
  console.error('FAIL: JavaScript World missions do not select distinct available code questions without wrapping.');
  failures++;
}

const htmlCodingMissions = Array.from({ length: 7 }, (_, index) => {
  battle.worldId = 'html';
  return battle.getWorldCodingQuestion(index + 1)?.id;
});
if (htmlCodingMissions.some(id => !id) || new Set(htmlCodingMissions).size !== 7 || battle.getWorldCodingQuestion(8) !== null) {
  console.error('FAIL: HTML World missions do not select distinct available code questions without wrapping.');
  failures++;
}

battle.worldEntry = true;
battle.worldId = 'javascript';
battle.worldMission = context.window.LEVELS_DATA.find(level => level.worldId === 'javascript' && level.levelNumber === 1);
if (battle.getTerminalChallenge(1, 0) !== battle.worldMission) {
  console.error('FAIL: World mission terminals do not use the selected level curriculum challenge.');
  failures++;
}
battle.enemies = [{ alive: false }];
battle.terminals = [{ active: true }];
if (battle.hasMissionObjectives()) {
  console.error('FAIL: A World mission can be won before its coding terminal is cleared.');
  failures++;
}
battle.terminals[0].active = false;
if (!battle.hasMissionObjectives()) {
  console.error('FAIL: A World mission does not complete after its hostiles and terminal are cleared.');
  failures++;
}

if (failures) process.exit(1);
console.log('Battle Zone and World mission checks passed.');
