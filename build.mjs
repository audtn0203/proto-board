// 인터넷에 올릴 파일을 dist 폴더에 만든다. EPL 부상 정보는 이때 받아서 파일로 넣는다.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { eplInjuries } from './epl.mjs';

const live = process.env.SITE_URL ? new URL('api/epl-injuries.json', process.env.SITE_URL.replace(/\/?$/, '/')) : null;
// 새로 받지 못하면 지금 올라가 있는 파일을 그대로 쓴다. 받은 시각이 들어 있어 앱이 오래된 정보라고 알린다.
const data = await eplInjuries().catch(async (e) => {
  console.warn('EPL 부상 정보를 받지 못함:', e.message);
  const r = live && await fetch(live).catch(() => null);
  return r?.ok ? r.json().catch(() => null) : null;
});
await rm(new URL('./dist', import.meta.url), { recursive: true, force: true });
await cp(new URL('./public', import.meta.url), new URL('./dist', import.meta.url), { recursive: true });
if (data) {
  await mkdir(new URL('./dist/api', import.meta.url), { recursive: true });
  await writeFile(new URL('./dist/api/epl-injuries.json', import.meta.url), JSON.stringify(data));
}
console.log('dist 준비됨, EPL 부상 정보:', data ? new Date(data.at).toISOString() : '없음');
