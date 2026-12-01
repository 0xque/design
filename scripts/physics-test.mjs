import assert from 'node:assert/strict';
import {springStep,springResponse,springSettled,SPRING_PRESETS} from '../src/library/spring-physics.ts';
const near=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,`${a} != ${b}`);
for(const config of [...Object.values(SPRING_PRESETS),{stiffness:100,damping:20,mass:1},{stiffness:100,damping:60,mass:1}]){
 const initial={position:.23,velocity:1.75};
 const zero=springStep(initial,1,0,config);near(zero.position,initial.position);near(zero.velocity,initial.velocity);
 const one=springStep(initial,1,.48,config),split=springStep(springStep(initial,1,.18,config),1,.30,config);
 near(one.position,split.position);near(one.velocity,split.velocity);
 const changed=springStep(one,0,0,config);near(changed.position,one.position);near(changed.velocity,one.velocity);
 const end=springStep(changed,0,30,config);assert.ok(springSettled(end,0));
}
assert.ok(Math.max(...Array.from({length:200},(_,i)=>springResponse(i/100,SPRING_PRESETS.Bouncy).position))>1.25);
assert.ok(Math.max(...Array.from({length:200},(_,i)=>springResponse(i/100,SPRING_PRESETS.Soft).position))<=1);
console.log('Physics: exact integration, all damping regimes, retarget continuity, overshoot and settling PASS');

const regimes = [
 {name: 'underdamped', config: {stiffness: 100, damping: 10, mass: 1}},
 {name: 'critical', config: {stiffness: 100, damping: 20, mass: 1}},
 {name: 'overdamped', config: {stiffness: 100, damping: 30, mass: 1}},
];
const h = 1e-5;
for (const {name, config} of regimes) {
 const response = Array.from({length: 2001}, (_, i) => springResponse(i / 1000, config));
 const peak = Math.max(...response.map(state => state.position));
 if (name === 'underdamped') {
  // First peak of the unit step for damping ratio 1/2.
  near(peak, 1 + Math.exp(-Math.PI / Math.sqrt(3)), 2e-6);
  const trough = Math.min(...response.slice(400).map(state => state.position));
  near(trough, 1 - Math.exp(-2 * Math.PI / Math.sqrt(3)), 2e-6);
  assert.ok(response.every(state => state.position >= 0));
 } else {
  assert.ok(response.every(state => state.position >= 0 && state.position <= 1 && state.velocity >= 0), name);
  assert.ok(peak > .99, name);
  const criticalAt100ms = 1 - 2 * Math.exp(-1);
  if (name === 'critical') near(response[100].position, criticalAt100ms);
  else assert.ok(response[100].position < criticalAt100ms);
 }

 let state = {position: 0, velocity: 0};
 let target = 1;
 let settings = config;
 for (const [time, nextTarget, nextSettings] of [
  [.08, -1, config],
  [.01, 2, {...config, stiffness: 144}],
 ]) {
  const before = springStep(state, target, time - h, settings);
  const at = springStep(state, target, time, settings);
  const after = springStep(at, nextTarget, h, nextSettings);
  const leftSlope = (at.position - before.position) / h;
  const rightSlope = (after.position - at.position) / h;
  assert.ok(at.velocity > 1, name);
  near(leftSlope, at.velocity, .003);
  near(rightSlope, at.velocity, .003);
  near(rightSlope, leftSlope, .003);
  assert.ok(Math.abs(after.position - nextTarget) > .5, name);
  state = at;
  target = nextTarget;
  settings = nextSettings;
 }
}
console.log('Physics: unit-step bounds and C1 continuity through two positive-time retargets PASS');
