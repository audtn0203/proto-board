// 홈 화면에 설치해 앱처럼 쓰기: 기기 판별, 설치 버튼, 카카오톡 등 앱 안 브라우저에서 빠져나가는 주소
export function device(ua, touch = 0) {
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && touch > 1); // 아이패드는 맥으로 나온다
  const android = /Android/i.test(ua), kakao = /KAKAOTALK/i.test(ua);
  const inApp = kakao || /Instagram|FBAN|FBAV|NAVER\(inapp|\bLine\//i.test(ua);
  return { os: ios ? 'ios' : android ? 'android' : 'pc', kakao, inApp, away: inApp || (android && /SamsungBrowser/i.test(ua)) };
}
// 지금 화면을 Safari나 Chrome으로 여는 주소. 사용자가 직접 누른 링크로만 열린다
export function outside(url, d) {
  if (d.kakao) return `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  if (d.os === 'ios') return `x-safari-${url}`;
  const [page, hash] = url.split('#'); // intent 주소는 # 뒤를 설정으로 읽으므로 경기 위치는 뺀다
  return d.os === 'android' ? `intent://${page.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end` : page + (hash ? `#${hash}` : '');
}
export const STEPS = {
  ios: [
    ['Safari로 열기', '카카오톡 안에서는 설치할 수 없습니다.'],
    ['공유 버튼 누르기', '네모에서 화살표가 올라오는 모양입니다. 안 보이면 ⋯ 메뉴 안에 있습니다.'],
    ['‘홈 화면에 추가’ 누르기', '안 보이면 목록을 위로 밀어 보세요. 다음 화면에서 ‘추가’를 누릅니다.'],
    ['홈 화면의 ‘토토의 신’ 열기', '주소창 없이 앱처럼 열립니다.'],
  ],
  android: [
    ['Chrome으로 열기', '카카오톡 안에서는 설치할 수 없습니다.'],
    ['오른쪽 위 ⋮ 메뉴 누르기', '아래에 ‘앱 설치’ 버튼이 보이면 그 버튼만 눌러도 됩니다.'],
    ['‘앱 설치’ 누르기', '‘홈 화면에 추가’로 보일 수도 있습니다.'],
    ['홈 화면의 ‘토토의 신’ 열기', '주소창 없이 앱처럼 열립니다.'],
  ],
};
