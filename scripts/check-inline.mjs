import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const script = source.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
if (!script) throw new Error('Module script missing from index.html');
execFileSync(process.execPath, ['--input-type=module', '--check'], {input: script, stdio: ['pipe', 'inherit', 'inherit']});
