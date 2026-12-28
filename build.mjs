// 인터넷에 올릴 파일을 dist 폴더에 만든다. EPL과 챔피언십 부상 정보는 이때 받아서 파일로 넣는다.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { injuries } from './epl.mjs';

const live = process.env.SITE_URL ? new URL('api/epl-injuries.json', process.env.SITE_URL.replace(/\/?$/, '/')) : null;
// 새로 받지 못하면 지금 올라가 있는 파일을 그대로 쓴다. 받은 시각이 들어 있어 앱이 오래된 정보라고 알린다.
const data = await injuries(async () => { const r = live && await fetch(live); return r?.ok ? r.json() : null; }).catch((e) => { console.warn(e.message); return null; });
await rm(new URL('./dist', import.meta.url), { recursive: true, force: true });
await cp(new URL('./public', import.meta.url), new URL('./dist', import.meta.url), { recursive: true });
// 파일 주소에 버전을 붙인다. 브라우저가 저장해 둔 옛 파일과 새 파일이 섞이면 앱이 깨지기 때문이다.
const dist = new URL('./dist/', import.meta.url), names = (await readdir(dist)).sort(), hash = createHash('sha256');
for (const n of names) hash.update(n).update(await readFile(new URL(n, dist)));
const v = hash.digest('hex').slice(0, 10);
const edit = async (n, f) => { const u = new URL(n, dist), old = await readFile(u, 'utf8'), now = f(old); if (now === old) throw new Error(`${n}에 버전을 붙이지 못함`); await writeFile(u, now); };
await edit('index.html', (s) => s.replace(/(href="style\.css|src="app\.js)"/g, `$1?v=${v}"`));
await edit('sw.js', (s) => s.replace(/const CACHE = '[^']+'/, `const CACHE = 'app-${v}'`));
for (const n of names.filter((x) => x.endsWith('.js') && x !== 'sw.js')) {
  const s = await readFile(new URL(n, dist), 'utf8');
  if (/from '\.\/[\w-]+\.js'/.test(s)) await edit(n, (t) => t.replace(/(from '\.\/[\w-]+\.js)'/g, `$1?v=${v}'`));
}
if (data) {
  await mkdir(new URL('./dist/api', import.meta.url), { recursive: true });
  await writeFile(new URL('./dist/api/epl-injuries.json', import.meta.url), JSON.stringify(data));
}
console.log('dist 준비됨, 버전', v, '부상 정보:', data ? `EPL ${new Date(data.at).toISOString()} 챔피언십 ${data.efl ? new Date(data.efl.at).toISOString() : '없음'}` : '없음');
