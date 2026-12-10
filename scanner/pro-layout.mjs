// V3.0.4 responsive layout enhancement; no database operations.
export function installProLayout(){
 const nav=document.querySelector('nav.nav');
 if(!nav||!document.getElementById('unifiedNav')||document.getElementById('proLayout'))return false;
 const style=document.createElement('style');style.id='proLayout';style.textContent=`
 [hidden]{display:none!important}
 #unifiedHub,#proStoragePanel,#proBackupPanel{box-sizing:border-box;min-width:0}
 #setup,#studentsPage,#recap,#batchPage{min-width:0;overflow-wrap:anywhere}
 #setup input:not([type=checkbox]),#setup select,#studentsPage input:not([type=checkbox]),#studentsPage select{max-width:100%;box-sizing:border-box}
 #setup .row,#studentsPage .bar,#recap .filters{flex-wrap:wrap;gap:8px}
 .tablewrap{max-width:100%;overflow-x:auto;overscroll-behavior-inline:contain}
 #setup .sticky{position:static!important}
 @media(min-width:1024px){
 body:not(.camera-open) main:has(#unifiedNav){max-width:1440px;width:100%;box-sizing:border-box;padding-left:240px;padding-right:24px;margin-inline:auto}
 body:not(.camera-open) nav.nav:has(#unifiedNav){position:fixed;top:100px;bottom:24px;left:max(16px,calc((100vw - 1440px)/2 + 16px));width:200px;max-width:200px;display:block;transform:none;border-radius:16px;padding:12px;box-sizing:border-box;background:#fff;border:1px solid #e7dfe0;box-shadow:0 4px 20px #641c340b}
 #unifiedNav{display:flex!important;flex-direction:column;gap:8px!important}
 #unifiedNav button{flex-direction:row!important;justify-content:flex-start;gap:12px!important;padding:12px!important;font-size:14px!important;width:100%}
 }
 @media(max-width:600px){#setup .row button,#studentsPage .bar button{flex:1 1 120px;white-space:normal}#unifiedHub .proQuick button{padding:12px;overflow-wrap:anywhere}}
 `;document.head.append(style);return true;
}
