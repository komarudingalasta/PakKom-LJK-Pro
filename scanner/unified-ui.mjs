export function installUnifiedUI(){
 const $=id=>document.getElementById(id),nav=document.querySelector('nav.nav');
 if(!nav||$('unifiedNav'))return;
 const old=['navScan','navBatch','navStudents','navRecap','navSetup'];
 if(old.some(id=>!$(id)))return;
 const style=document.createElement('style');style.textContent='#unifiedNav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;width:100%}#unifiedNav button{min-width:0;font-size:12px;padding:10px 2px}#unifiedNav button.active{background:#641c34;color:white}#unifiedHub{padding:16px;background:white;border-radius:12px;margin:12px 0}#unifiedHub button{margin:5px;min-height:44px}body.camera-open #unifiedNav,body.camera-open #unifiedHub{display:none!important}';document.head.append(style);
 const hub=document.createElement('section');hub.id='unifiedHub';hub.hidden=true;nav.before(hub);
 const bar=document.createElement('div');bar.id='unifiedNav';nav.append(bar);old.forEach(id=>$(id).hidden=true);
 const locked=()=>old.some(id=>$(id).disabled);
 function go(id){if(locked())return;hub.hidden=true;$(id).click();}
 function show(name,items,note){if(locked())return;for(const id of ['batchPage','studentsPage','photoPage','editPage','setup','workspace','recap','result']){const el=$(id);if(el)el.hidden=true;}hub.replaceChildren();const h=document.createElement('h2');h.textContent=name;hub.append(h);if(note){const p=document.createElement('p');p.textContent=note;hub.append(p);}for(const [label,id] of items){const b=document.createElement('button');b.textContent=label;b.onclick=()=>go(id);hub.append(b);}hub.hidden=false;window.scrollTo(0,0);}
 const actions=[['Beranda',()=>show('Beranda',[['Mulai scan','navScan'],['Data siswa','navStudents'],['Ujian','navSetup'],['Rekap','navRecap']])],['Data',()=>show('Data master',[['Siswa','navStudents'],['Ujian dan kunci','navSetup']])],['Scanner',()=>show('Scanner',[['Kota Tangerang','navScan'],['Antrean / PDF','navBatch']],'Smart LJK belum aktif.')],['Cetak',()=>show('Cetak LJK',[],'Empat master tersedia dalam pengembangan. Cetak personal belum aktif.')],['Rekap',()=>go('navRecap')]];
 for(const [label,fn] of actions){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(locked())return;fn();for(const x of bar.children)x.classList.toggle('active',x===b);};bar.append(b);}
 for(const id of old)$(id).addEventListener('click',()=>{hub.hidden=true;}); if(!locked())actions[0][1](); bar.firstElementChild.classList.add('active');
}
