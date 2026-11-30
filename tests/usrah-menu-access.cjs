const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const R = require('../js/role-system-v2.js');
const N = require('../js/role-navigation-v2.js');
const M = require('../js/role-menu-v2.js');
const {profile} = require('./role-menu-v2-fixtures.cjs');
const html = fs.readFileSync('main-dashboard.html','utf8');
function extract(name) {
  const start = html.indexOf('    function '+name+'(');
  const end = html.indexOf('\n    }',start)+6;
  return html.slice(start,end);
}
for (const username of ['multazam','other']) {
  const session = R.resolveSession({...profile('DIREKTUR'),username});
  const el = {id:'menu-usrah-bersih',dataset:{},classList:{contains:()=>true,add(){}},setAttribute(){}};
  let denied = false, opened = false;
  const context = {
    canonicalRoleRuntime:true,roleV2Session:session,roleSystemV2:R,
    window:{CahayaRoleNavigationV2:N,CahayaRoleMenuV2:M},
    ensureActiveRole:()=>session.activeRole,featureMenuAllowed:()=>true,
    document:{getElementById:()=>el,body:{classList:{toggle(){},add(){}}},querySelectorAll:()=>{opened=true;throw new Error('access-passed');}},
    location:{href:'https://cahayaapp.com/main-dashboard.html'},URL,
    tampilkanPesanTidakBerwenang:()=>{denied=true;},ambilUrlDariMenu:()=> 'pembinaan/usrah-bersih.html'
  };
  vm.createContext(context);
  vm.runInContext(extract('bolehAksesMenu')+'\n'+extract('loadPage'),context);
  try {context.loadPage('pembinaan/usrah-bersih.html',el);} catch(e) {if(e.message!=='access-passed')throw e;}
  assert.equal(opened,username==='multazam');
  assert.equal(denied,username!=='multazam');
}
console.log('Dashboard click access: authorized judge passes, other account denied');
