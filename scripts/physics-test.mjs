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
