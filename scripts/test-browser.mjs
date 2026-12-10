import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';

const scope = '/PakKom-LJK-Pro/';
const types = {html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml'};
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  try {
    if (!path.startsWith(scope) || path.includes('..')) throw new Error('Missing path');
    const name = path.slice(scope.length) || 'index.html';
    let bytes = await readFile(new URL('../' + name, import.meta.url));
    res.writeHead(200, {'Content-Type': types[name.split('.').pop()] || 'application/octet-stream'});
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port + scope;
const profile = await mkdtemp(join(tmpdir(), 'pakkom-browser-'));
const browser = spawn(process.env.PAKKOM_CHROMIUM || 'chromium', [
  '--disable-features=BackForwardCache', '--headless', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
  '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], {stdio: 'ignore'});
const exited = once(browser, 'exit');
let ws;
try {
  let endpoint;
  for (let i = 0; i < 100 && !endpoint; i++) {
    try {
      endpoint = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
    } catch {
      await delay(100);
    }
  }
  assert.ok(endpoint, 'Chromium CDP endpoint');
  const tabs = await (await fetch('http://127.0.0.1:' + endpoint + '/json/list')).json();
  ws = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, {once: true});
    ws.addEventListener('error', reject, {once: true});
  });
  let id = 0;
  const requests = new Map();
  const exceptions = [];
  ws.addEventListener('message', ({data}) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
    requests.get(message.id)?.(message);
  });
  function send(method, params = {}) {
    const request = ++id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        requests.delete(request);
        reject(new Error('CDP timeout: ' + method));
      }, 35000);
      requests.set(request, message => {
        requests.delete(request);
        clearTimeout(timer);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      });
      ws.send(JSON.stringify({id: request, method, params}));
    });
  }
  async function evaluate(expression) {
    const {result, exceptionDetails} = await send('Runtime.evaluate',
      {expression, awaitPromise: true, returnByValue: true});
    if (exceptionDetails) throw new Error(JSON.stringify(exceptionDetails));
    return result.value;
  }
  async function navigate(url) {
    await send('Page.navigate', {url});
    for (let i = 0; i < 100; i++) {
      if (await evaluate('location.href === ' + JSON.stringify(url) + ' && document.readyState === "complete"')) return;
      await delay(50);
    }
    throw new Error('Navigation did not complete: ' + url);
  }
  async function waitFor(expression) {
    for (let i = 0; i < 160; i++) {
      if (await evaluate(expression)) return;
      await delay(100);
    }
    throw new Error('Timed out: ' + expression + ' (' + await evaluate(
      'document.querySelector("#hint")?.textContent + " / " + document.querySelector("#liveStatus")?.textContent') + ')');
  }
  await send('Runtime.enable');
  await send('Network.enable');
  await navigate(origin);
  const fixture = {n: 10, examName: 'Ujian sintetis', mode: 'same', right: 1, wrong: 0, blank: 0, essayMax: '',
    rows: Array.from({length: 10}, () => ({key: 'A', right: 1, wrong: 0, blank: 0}))};
  await evaluate(`localStorage.setItem('pro-pakkom-v1', ${JSON.stringify(JSON.stringify(fixture))})`);
  await evaluate(`localStorage.setItem('pro-pakkom-students-v1', JSON.stringify([
    {className:'9A', absens:'1', absen:'1', name:'Siswa Fixture', nis:'0001'}
  ]))`);
  await evaluate(`(async () => {
    const req=indexedDB.open('pro-pakkom-photos',1);
    await new Promise((resolve,reject)=>{
      req.onupgradeneeded=()=>req.result.createObjectStore('photos');
      req.onerror=reject;
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction('photos','readwrite');
        tx.objectStore('photos').put({original:new Blob(['fixture'])},'fixture');
        tx.oncomplete=()=>{db.close();resolve()};
        tx.onerror=reject;
      };
    });
  })()`);
  await waitFor('Boolean(navigator.serviceWorker.controller)');
  assert.equal(await evaluate('navigator.serviceWorker.getRegistration().then(r=>r.scope)'), origin);
  await send('Network.emulateNetworkConditions',
    {offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0});
  await navigate(origin);
  const click = id => evaluate('document.getElementById(' + JSON.stringify(id) + ').click()');
  assert.equal(await evaluate('document.querySelector("#examName").value'), fixture.examName);
  assert.equal(await evaluate(`(async()=>{
    const r=indexedDB.open('pro-pakkom-photos',1);
    return new Promise((resolve,reject)=>{
      r.onerror=reject;r.onsuccess=()=>{
        const db=r.result,request=db.transaction('photos').objectStore('photos').get('fixture');
        request.onsuccess=async()=>{db.close();resolve(await request.result.original.text())};
        request.onerror=reject;
      };
    });
  })()`), 'fixture');
  for (const [width, height] of [[390,844],[412,915],[768,1024],[1440,900]]) {
    await send('Emulation.setDeviceMetricsOverride', {width,height,deviceScaleFactor:1,mobile:width<600});
    assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  }
  await click('navScan');
  await click('autoCapture');
  await waitFor('!document.querySelector("#liveShot").disabled && Boolean(document.querySelector("#liveVideo").srcObject)');
  await evaluate(`(() => {
    window.proSmokeTrack=document.querySelector('#liveVideo').srcObject.getVideoTracks()[0];
    const checkbox=document.querySelector('#liveAuto');
    checkbox.checked=true;checkbox.dispatchEvent(new Event('change'));
  })()`);
  await delay(3900);
  assert.equal(await evaluate('document.querySelector("#livePanel").hidden'), false);
  assert.equal(await evaluate('proSmokeTrack.readyState'), 'live');
  await click('liveShot');
  await waitFor('document.querySelector("#livePanel").hidden && !document.querySelector("#scan").hidden');
  assert.equal(await evaluate('proSmokeTrack.readyState'), 'ended');
  await waitFor('document.querySelector("#hint").textContent.includes("Deteksi:")');
  assert.ok(await evaluate('document.querySelector("#result").hidden'));
  assert.equal(await evaluate('localStorage.getItem("pro-pakkom-records-v2")'), null);
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const coordinateLiteral = html.match(/coords=(\[\[\[.*?\]\]\])/)[1];
  const uploadSynthetic = rotation => evaluate(`(async () => {
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=720;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,1200,720);
    ctx.strokeStyle=ctx.fillStyle='#222';ctx.lineWidth=3;
    ctx.strokeRect(100,180,1000,350);
    ctx.font='15px sans-serif';
    const coords=${coordinateLiteral};
    for(const [i,row] of coords.entries()){
      ctx.fillText(String(i+1),100+row[0][0]-35,180+row[0][1]+4);
      for(const [x,y] of row){
        ctx.beginPath();ctx.arc(100+x,180+y,8.8,0,Math.PI*2);ctx.stroke();
        if(i===0&&x===row[0][0]){ctx.beginPath();ctx.arc(100+x,180+y,7,0,Math.PI*2);ctx.fill();}
      }
    }
    const angle=${rotation};
    const rotated=document.createElement('canvas');
    rotated.width=angle%2?canvas.height:canvas.width;
    rotated.height=angle%2?canvas.width:canvas.height;
    const transformed=rotated.getContext('2d');
    transformed.translate(rotated.width/2,rotated.height/2);
    transformed.rotate(angle*Math.PI/2);
    transformed.drawImage(canvas,-canvas.width/2,-canvas.height/2);
    const blob=await new Promise(resolve=>rotated.toBlob(resolve));
    const files=new DataTransfer();
    files.items.add(new File([blob],'synthetic.png',{type:'image/png'}));
    document.querySelector('#hint').textContent='Menunggu fixture rotasi '+angle;
    const input=document.querySelector('#gallery');
    input.files=files.files;
    input.dispatchEvent(new Event('change'));
  })()`);
  for (const rotation of [1, 2, 3, 0]) {
    await uploadSynthetic(rotation);
    await waitFor('document.querySelector("#hint").textContent.includes("Kotak PG terverifikasi")');
    await click('read');
    await waitFor('!document.querySelector("#result").hidden');
    assert.ok(await evaluate('document.querySelector("#saveResult").disabled'));
  }
  assert.ok(await evaluate('!document.querySelector("#verifyPanel").hidden'));
  await evaluate(`document.querySelector('#verifyPanel button.wide').click()`);
  await waitFor('document.querySelector("#appDialog").open');
  await evaluate(`[...document.querySelectorAll('#dialogActions button')].find(b=>b.textContent==='Ya').click()`);
  await waitFor('!document.querySelector("#saveResult").disabled');
  await click('saveResult');
  await waitFor('localStorage.getItem("pro-pakkom-records-v2") !== null');
  const [record] = await evaluate('JSON.parse(localStorage.getItem("pro-pakkom-records-v2"))');
  assert.equal(record.bubbleCenters.length, 50);
  assert.equal(record.verification.length, 10);
  assert.equal(record.pg, 1);
  assert.ok(record.verification.every(a => a.verified));
  const operators = '0 g 10 10 80 80 re f';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Resources << >> /Contents 4 0 R >>',
    '<< /Length ' + operators.length + ' >>\nstream\n' + operators + '\nendstream',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  for (const [i, body] of objects.entries()) {
    offsets.push(pdf.length);
    pdf += (i + 1) + ' 0 obj\n' + body + '\nendobj\n';
  }
  const xref = pdf.length;
  pdf += 'xref\n0 5\n0000000000 65535 f \n' +
    offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
    'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
  assert.equal(await evaluate(`(async()=>{
    const module=await import('./vendor/pdfjs/pdf.min.mjs');
    module.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',location.href).href;
    const doc=await module.getDocument({data:new TextEncoder().encode(${JSON.stringify(pdf)})}).promise;
    try{
      const page=await doc.getPage(1), canvas=document.createElement('canvas');
      canvas.width=canvas.height=100;
      const ctx=canvas.getContext('2d');
      await page.render({canvasContext:ctx,viewport:page.getViewport({scale:1})}).promise;
      return ctx.getImageData(50,50,1,1).data[0];
    }finally{await doc.destroy()}
  })()`),0);
  assert.deepEqual(exceptions, []);
  console.log('Chromium: subpath, offline service worker, prior config and photo, four viewports, invalid auto capture rejection, manual capture, track cleanup, four orientations of synthetic gallery OMR, verified grading and offline PDF passed');
} finally {
  ws?.close();
  browser.kill();
  await exited.catch(() => {});
  server.closeAllConnections();
  server.close();
  await rm(profile, {recursive: true, force: true});
}
