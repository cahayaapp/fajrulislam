const assert=require('node:assert/strict'),fs=require('node:fs');
const R=require('../js/role-system-v2.js'),M=require('../js/role-menu-v2.js'),N=require('../js/role-navigation-v2.js');
const {fixtures}=require('./role-menu-v2-fixtures.cjs');
const roles=new Set();
for(const fixture of fixtures){
 const s=R.resolveSession(fixture.user);roles.add(s.activeRole);
 const links=M.model(s).filter(x=>x.id==='menu-kalender-pendidikan');
 assert.equal(links.length,1,fixture.name);
 assert.equal(R.can(s.activeRole,'menu-kalender-pendidikan',s.activeAssignment),true,fixture.name);
 assert.equal(links[0].route,'kalender.html?mode=view');
 assert(N.decision(s,links[0].permission,links[0].route).ok,fixture.name);
}
assert.equal(roles.size,15);
const portal=fs.readFileSync('wali/dashboard/index.html','utf8');assert(portal.includes("section==='kalender'?'../../kalender.html?mode=view&v=310'"));assert(portal.includes("alwaysAllowed: section==='kalender'"));
console.log('All 15 roles: one calendar menu, click access, read-only route and Wali shortcut passed');
