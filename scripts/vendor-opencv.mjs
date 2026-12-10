import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const assets = {
  'opencv.js': 'e9aa95159522347410aba2321a72b19a71764de737b29030a341439ab60ea724',
  'OpenCV-LICENSE.txt': 'cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30',
};
for (const [name, expected] of Object.entries(assets)) {
  const bytes = await readFile(new URL('../vendor/' + name, import.meta.url));
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest !== expected) throw new Error(name + ' failed SHA-256 verification');
  console.log(name, digest);
}
