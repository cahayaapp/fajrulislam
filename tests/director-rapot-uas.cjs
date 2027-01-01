const assert=require('node:assert/strict');
const R=require('../js/role-system-v2'),M=require('../js/role-menu-v2'),N=require('../js/role-navigation-v2'),F=require('../js/feature-management');
const id='menu-rapot-uas',route='admin/rapot-uas.html';
for(const role of ['DIREKTUR','SUPERVISOR','GURU_PONDOK','MENTOR_USRAH','WALI_SANTRI']){
 const session=R.resolveSession({username:'uji',roleSystemVersion:2,roles:[role]});
 const items=M.model(session),director=role==='DIREKTUR';
 assert.equal(N.canAccessRoute(session,route).ok,director);
 assert.equal(N.canAccessRoute(session,route,id).ok,director);
 assert.equal(items.some(item=>item.id===id&&item.route===route&&item.group==='Evaluasi'),director);
 if(!director)continue;
 const settings={roles:{direktur:{menuSchemaVersion:6,enabledMenus:['menu-hasil-uas'],placements:{sidebar:['menu-hasil-uas']}}}};
 const visible=()=>F.select(items,settings,role,'sidebar').map(item=>item.id);
 assert.deepEqual(visible(),['menu-hasil-uas',id,'menu-status-asesmen']);
 settings.roles.direktur.menuSchemaVersion=7;
 assert.deepEqual(visible(),['menu-hasil-uas','menu-status-asesmen']);
}
for(const unit of ['PUTRA','PUTRI','ALL']){
 const session=R.resolveSession({username:'uji',roleSystemVersion:2,roles:['SUPERVISOR'],assignments:{SUPERVISOR:{unit,supervisedRoles:['GURU_PONDOK']}}});
 assert(N.canAccessRoute(session,route,id).ok);
 const settings={roles:{supervisor:{menuSchemaVersion:7,enabledMenus:['menu-hasil-uas'],placements:{sidebar:['menu-hasil-uas']}}}};
 assert(F.select(M.model(session),settings,'SUPERVISOR','sidebar').some(item=>item.id===id));
}
console.log('PASS Raport Santri, role scopes and saved sidebar preferences');
