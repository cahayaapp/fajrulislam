/* Presentation switches restrict existing authority; they never grant it. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.CahayaFeatures=api})(typeof window!=='undefined'?window:globalThis,function(){
  const key=role=>String(role||'').trim().toLowerCase().replace(/[_\s]+/g,'-').replace(/^administrator$/,'admin');
  const locked=(role,id)=>['menu-home','menu-beranda-wali','menu-kalender-pendidikan','menu-informasi-kalender-wali'].includes(id)||(key(role)==='admin'&&id==='menu-admin-features');
  function rule(config,role){return config?.roles?.[key(role)]||(key(role)==='wali-santri'?config?.roles?.wali:null)||null}
  function addReport(role,row){
    const version=Number(row?.menuSchemaVersion||0);
    return key(role)==='direktur'&&version<7 || key(role)==='supervisor'&&version<8;
  }
  const addStatus=(role,row)=>['direktur','supervisor'].includes(key(role))&&Number(row?.menuSchemaVersion||0)<9;
  function allowed(config,role,id){if(locked(role,id))return true;if(['menu-chat','menu-chat-legacy'].includes(id))return false;const row=rule(config,role);
    if(id==='menu-status-asesmen'&&addStatus(role,row))return true;
    if(id==='menu-rapot-uas'&&addReport(role,row))return true;
    if(['mentor-usrah','direktur'].includes(key(role))&&id==='menu-karakter-semester'&&Number(row?.menuSchemaVersion||0)<6)return true;
    if(['supervisor','direktur'].includes(key(role))&&id==='menu-hasil-uas'&&Number(row?.menuSchemaVersion||0)<5)return true;if(key(role)==='supervisor'&&id==='menu-laporan-murojaah'&&!row?.menuRoutes?.some(item=>item.id===id))return true;if(key(role)==='supervisor'&&id==='menu-supervisor-v2--uks'&&Number(row?.menuSchemaVersion||0)<4)return true;if(['wali','wali-santri'].includes(key(role))&&row&&Number(row.menuSchemaVersion||0)<3){if(['menu-mentoring-wali','menu-jurnal-liburan-wali','menu-perizinan-wali','utility-kabar'].includes(id))return true;if(id==='menu-akademik-wali'&&row.enabledMenus?.includes('menu-laporan-wali'))return true;if(id.startsWith('menu-informasi-')&&row.enabledMenus?.includes('menu-informasi-penting-wali'))return true}return !Array.isArray(row?.enabledMenus)||row.enabledMenus.includes(id)||(key(role)==='konselor'&&Number(row.menuSchemaVersion||0)<2&&['menu-panduan-kerja','menu-profil'].includes(id))}
  function placement(config,role,area){const value=rule(config,role)?.placements?.[area];if(!Array.isArray(value))return null;
    const ids=new Set(value.filter(id=>typeof id==='string'&&id));
    if(area==='sidebar'&&['supervisor','direktur'].includes(key(role))&&Number(rule(config,role)?.menuSchemaVersion||0)<5)ids.add('menu-hasil-uas');
    if(area==='sidebar'&&['mentor-usrah','direktur'].includes(key(role))&&Number(rule(config,role)?.menuSchemaVersion||0)<6)ids.add('menu-karakter-semester');
    if(area==='sidebar'&&addReport(role,rule(config,role)))ids.add('menu-rapot-uas');
    if(area==='sidebar'&&addStatus(role,rule(config,role)))ids.add('menu-status-asesmen');
    return [...ids]}
  function select(items,config,role,area,fallback=items){const enabled=items.filter(item=>allowed(config,role,item.id)),ids=placement(config,role,area);return (ids===null?fallback:ids.map(id=>enabled.find(item=>item.id===id))).filter(item=>item&&enabled.some(x=>x.id===item.id)).slice(0,ids===null?Infinity:area==='quick'?4:area==='other'?6:Infinity)}
  function fiveBottom(preferred,fallback,home,more){const picked=[],seen=new Set([home.id,more.id]);for(const item of [...preferred,...fallback]){if(!item||seen.has(item.destination||item.id)||seen.has(item.id))continue;seen.add(item.destination||item.id);seen.add(item.id);picked.push(item);if(picked.length===3)break}return [picked[0],picked[1],home,picked[2],more].filter(Boolean)}
  function cached(){try{return JSON.parse(localStorage.getItem('cahayaFeatureManagementCache')||'{}').v||{}}catch{return{}}}
  return Object.freeze({key,locked,rule,allowed,placement,select,fiveBottom,cached});
});
