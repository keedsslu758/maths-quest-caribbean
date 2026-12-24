const assert=require('node:assert/strict');
const {summarise,strandOf,band}=require('../teacher-dashboard.js');
assert.equal(strandOf('MT.3.UM.MW.1'),'measurement');assert.equal(strandOf('MT.3.M.LM.1'),'measurement');
assert.equal(band(39)[2],'Intervention');assert.equal(band(90)[2],'Mastery');
const [a,b]=summarise([{id:'a',display_name:'A'},{id:'b',display_name:'B'}],
 [{student_id:'a',strand:'number',correct:17,total:20,completed_at:'2026-12-01'}],
 [{pupil:'a',standard:'MT.3.NS.OS.1',mark:0,marks:5},{pupil:'a',standard:'MT.3.GT.PS.1',mark:null,marks:1}]);
assert.equal(a.strands.number,68);assert.equal(a.strands.geometry,null);assert.equal(a.overall,68);assert.equal(b.overall,null);
console.log('Dashboard summary checks passed');
