// 선수 한글 이름 (2026-12-23 명단 기준). 위키데이터(CC0)와 직접 옮긴 표기를 섞었다.
// 없는 선수는 영문 그대로 나온다. 추가하려면 "영문 이름:한글 이름"을 | 로 이어 적는다.
const table = (s) => new Map(s.trim().split(/[|\n]+/).map((x) => x.split(':')));

export const NBA_KO = table(`
AJ Dybantsa:AJ 디반사|AJ Green:AJ 그린|AJ Johnson:AJ 존슨|AK Okereke:AK 오케레케|Aaron Gordon:애런 고든|Aaron Nesmith:에런 니스미스|Aaron Wiggins:에런 위긴스|Ace Bailey:에이스 베일리
Aday Mara:아다이 마라|Adem Bona:아뎀 보나|Adou Thiero:아두 티에로|Ajay Mitchell:에이제이 미첼|Al Horford:앨 호퍼드|Alex Caruso:알렉스 카루소|Alex Karaban:알렉스 카라반|Alex Morales:알렉스 모랄레스
Alex Sarr:알렉스 사르|Alijah Martin:알리자 마틴|Allen Graves:앨런 그레이브스|Alperen Sengun:알페렌 솅귄|Alpha Diallo:알파 디알로|Amari Williams:아마리 윌리엄스|Amen Thompson:아멘 톰프슨|Andre Drummond:안드레이 드러먼드
Andrew Nembhard:앤드루 넴하드|Andrew Wiggins:앤드루 위긴스|Anfernee Simons:앤퍼니 사이먼스|Anthony Black:앤서니 블랙|Anthony Davis:앤서니 데이비스|Anthony Edwards:앤서니 에드워즈|Anthony Gill:앤서니 길|Ariel Hukporti:아리엘 후크포르티
Arthur Kaluma:아서 칼루마|Asa Newell:에이사 뉴얼|Ausar Thompson:아사르 톰프슨|Austin Reaves:오스틴 리브스|Ayo Dosunmu:아요 도순모|Baba Miller:바바 밀러|Bam Adebayo:뱀 아데바요|Baylor Scheierman:베일러 샤이어만
Ben Saraf:벤 사라프|Ben Sheppard:벤 셰퍼드|Ben Simmons:벤 시먼스|Bennedict Mathurin:베네딕트 매서린|Bennett Stirtz:베넷 스터츠|Bilal Coulibaly:빌랄 쿨리발리|Blake Wesley:블레이크 웨슬리|Bobby Portis:바비 포티스
Bogdan Bogdanovic:보그단 보그다노비치|Bogoljub Markovic:보골류브 마르코비치|Bones Hyland:본스 하일런드|Braden Smith:브레이든 스미스|Bradley Beal:브래들리 빌|Branden Carlson:브랜던 칼슨|Brandin Podziemski:브랜딘 포지엠스키|Brandon Ingram:브랜던 잉그램
Brandon Miller:브랜던 밀러|Brandon Williams:브랜던 윌리엄스|Brayden Burries:브레이든 버리스|Brice Sensabaugh:브라이스 센서보|Bronny James:브로니 제임스|Brook Lopez:브룩 로페스|Brooks Barnhizer:브룩스 반하이저|Bruce Thornton:브루스 손턴
Bryce Hopkins:브라이스 홉킨스|Bryce McGowens:브라이스 맥가윈스|Bub Carrington:버브 캐링턴|Buddy Hield:버디 힐드|CJ McCollum:CJ 매콜럼|Cade Cunningham:케이드 커닝햄|Caleb Love:케일럽 러브|Caleb Martin:케일럽 마틴
Caleb Wilson:케일럽 윌슨|Cam Christie:캠 크리스티|Cam Spencer:캠 스펜서|Cam Thomas:캠 토머스|Cam Whitmore:캠 휘트모어|Cameron Boozer:캐머런 부저|Cameron Carr:캐머런 카|Cameron Johnson:캐머런 존슨
Caris LeVert:캐리스 르버트|Carson Cooper:카슨 쿠퍼|Carter Bryant:카터 브라이언트|Cason Wallace:케이슨 월리스|Cedric Coward:세드릭 카워드|Chaney Johnson:체이니 존슨|Charles Bassey:찰스 배시|Chaz Lanier:채즈 러니어
Chet Holmgren:쳇 홈그렌|Chris Cenac Jr.:크리스 세낙 주니어|Chris Manon:크리스 마논|Chris Youngblood:크리스 영블러드|Christian Anderson:크리스천 앤더슨|Christian Braun:크리스천 브론|Clint Capela:클린트 카펠라|Coby White:코비 화이트
Cody Williams:코디 윌리엄스|Colin Castleton:콜린 캐슬턴|Collin Gillespie:콜린 길레스피|Collin Murray-Boyles:콜린 머리보일스|Collin Sexton:콜린 섹스턴|Cooper Flagg:쿠퍼 플래그|Corey Kispert:코리 키스퍼트|Cormac Ryan:코맥 라이언
Craig Porter Jr.:크레이그 포터 주니어|DaRon Holmes II:다론 홈즈 2세|Daeqwon Plowden:다이콴 플라우든|Dailyn Swain:데일린 스웨인|Dalton Knecht:달튼 크넥트|Damian Lillard:데이미언 릴러드|Daniel Gafford:대니얼 개퍼드|Daniss Jenkins:대니스 젠킨스
Danny Wolf:대니 울프|Darius Acuff Jr.:대리어스 에이커프 주니어|Darius Garland:데리어스 갈런드|Darryn Peterson:대린 피터슨|David Jones Garcia:데이비드 존스 가르시아|Davion Mitchell:다비온 미첼|Day'Ron Sharpe:데이론 샤프|De'Aaron Fox:디애런 팍스
De'Andre Hunter:디안드레 헌터|De'Anthony Melton:디앤서니 멜튼|DeAndre Jordan:디앤드리 조던|DeMar DeRozan:더마 드로잔|Dean Wade:딘 웨이드|Deandre Ayton:디안드레 에이튼|Dejounte Murray:드존테 머레이|Deni Avdija:데니 아브디야
Dennis Schroder:데니스 슈뢰더|Dereck Lively II:데릭 라이블리 2세|Derik Queen:데릭 퀸|Derrick Jones Jr.:데릭 존스 주니어|Derrick White:데릭 화이트|Desmond Bane:데즈먼드 베인|Devin Booker:데빈 부커|Devin Carter:데빈 카터
Devin Vassell:데빈 바셀|Dillon Brooks:딜런 브룩스|Dillon Mitchell:딜런 미첼|Domantas Sabonis:도만타스 사보니스|Dominick Barlow:도미닉 발로|Donovan Clingan:도너번 클링언|Donovan Mitchell:도너번 미첼|Donte DiVincenzo:단테 디빈첸조
Dorian Finney-Smith:도리언 피니스미스|Drake Powell:드레이크 파월|Draymond Green:드레이먼드 그린|Drew Peterson:드류 피터슨|Drew Timme:드루 티미|Dru Smith:드루 스미스|Duncan Robinson:던컨 로빈슨|Duop Reath:두옵 리스
Dylan Cardwell:딜런 카드웰|Dylan Harper:딜런 하퍼|Dyson Daniels:다이슨 대니얼스|Ebuka Okorie:에부카 오코리|Egor Demin:예고르 데민|Elijah Harkless:일라이자 하클리스|Emanuel Sharp:에마누엘 샤프|Ernest Udeh Jr.:어니스트 우데 주니어
Evan Mobley:에반 모블리|Felix Okpara:펠릭스 옥파라|Franz Wagner:프란츠 바그너|Fred VanVleet:프레드 밴블리트|GG Jackson:GG 잭슨|Gabe Vincent:게이브 빈센트|Gary Payton II:게리 페이턴 2세|Gary Trent Jr.:게리 트렌트 주니어
Georges Niang:조르주 냥|Giannis Antetokounmpo:야니스 아데토쿤보|Goga Bitadze:고가 비타제|Gradey Dick:그래디 딕|Graham Ike:그레이엄 아이크|Grant Nelson:그랜트 넬슨|Grant Williams:그랜트 윌리엄스|Grayson Allen:그레이슨 앨런
Gui Santos:기 산투스|Hannes Steinbach:하네스 슈타인바흐|Harrison Barnes:해리슨 반스|Harrison Ingram:해리슨 잉그램|Henri Veesaar:헨리 베사르|Herbert Jones:허버트 존스|Hugo Gonzalez:우고 곤살레스|Immanuel Quickley:이매뉴얼 퀴클리
Isaac Jones:아이작 존스|Isaac Okoro:아이작 오코로|Isaiah Collier:아이제이아 콜리어|Isaiah Crawford:아이제이아 크로퍼드|Isaiah Evans:아이제이아 에번스|Isaiah Hartenstein:아이제이아 하르텐슈타인|Isaiah Jackson:아이제이아 잭슨|Isaiah Joe:아이제이아 조
Isaiah Stewart:아이제이아 스튜어트|Ivica Zubac:이비차 주바츠|Izaiyah Nelson:이자이아 넬슨|Ja Morant:자 머랜트|Ja'Kobe Walter:자코비 월터|Ja'Kobi Gillespie:자코비 길레스피|Jabari Smith Jr.:자바리 스미스 주니어|Jabari Walker:자바리 워커
Jaden Akins:제이든 에이킨스|Jaden Bradley:제이든 브래들리|Jaden Hardy:제이든 하디|Jaden McDaniels:제이든 맥대니얼스|Jae'Sean Tate:제이션 테이트|Jahmai Mashack:자마이 매샥|Jaime Jaquez Jr.:하이메 하케스 주니어|Jake LaRavia:제이크 라라비아
Jakob Poeltl:야코프 푈틀|Jalen Brunson:제일런 브런슨|Jalen Duren:제일런 듀런|Jalen Green:제일런 그린|Jalen Johnson:제일런 존슨|Jalen Pickett:제일런 피켓|Jalen Slawson:제일런 슬로슨|Jalen Smith:제일런 스미스
Jalen Suggs:제일런 석스|Jalen Williams:제일런 윌리엄스|Jalen Wilson:제일런 윌슨|Jamal Cain:자말 케인|Jamal Murray:저말 머리|Jamal Shead:자말 셰드|Jamaree Bouyea:자마리 부예아|James Harden:제임스 하든
James Wiseman:제임스 와이즈먼|Jamir Watkins:자미르 왓킨스|Jamison Battle:재미슨 배틀|Jarace Walker:재러스 워커|Jared McCain:재러드 매케인|Jaren Jackson Jr.:재런 잭슨 주니어|Jaron Pierre Jr.:재런 피에르 주니어|Jarred Vanderbilt:재러드 밴더빌트
Jarrett Allen:재럿 앨런|Jase Richardson:제이스 리처드슨|Javon Small:자본 스몰|Javonte Green:자본테 그린|Jaxson Hayes:잭슨 헤이즈|Jay Huff:제이 허프|Jayden Quaintance:제이든 퀘인턴스|Jaylen Brown:제일런 브라운
Jaylen Clark:제일런 클라크|Jaylen Wells:제일런 웰스|Jaylin Sellers:제일린 셀러스|Jaylin Williams:제일린 윌리엄스|Jaylon Tyson:제일런 타이슨|Jayson Kent:제이슨 켄트|Jayson Tatum:제이슨 테이텀|Jerami Grant:제러미 그랜트
Jeremiah Fears:제러마이아 피어스|Jericho Sims:제리코 심스|Jett Howard:제트 하워드|Jevon Carter:제본 카터|Jimmy Butler III:지미 버틀러|Joan Beringer:조안 베랑제|Jock Landale:조크 랜데일|Joel Embiid:조엘 엠비드
John Collins:존 콜린스|John Tonje:존 톤제|John Ukomadu:존 우코마두|Johni Broome:조나이 브룸|Johnny Furphy:조니 퍼피|Jonas Aidoo:조나스 에이두|Jonathan Isaac:조너선 아이작|Jonathan Kuminga:조나탕 쿠밍가
Jonathan Mogbo:조너선 모그보|Jordan Clarkson:조던 클라크슨|Jordan Goodwin:조던 굿윈|Jordan Hawkins:조던 호킨스|Jordan McLaughlin:조던 매클로플린|Jordan Miller:조던 밀러|Jordan Poole:조던 풀|Jordan Walsh:조던 월시
Jose Alvarado:호세 알바라도|Josh Dix:조시 딕스|Josh Giddey:조시 기디|Josh Green:조시 그린|Josh Hart:조시 하트|Josh Minott:조시 마이놋|Josh Okogie:조시 오코기|Joshua Jefferson:조슈아 제퍼슨
Jrue Holiday:즈루 홀리데이|Julian Champagnie:줄리언 섐페니|Julian Phillips:줄리언 필립스|Julian Reese:줄리언 리스|Julian Strawther:줄리언 스트로더|Julius Randle:줄리어스 랜들|Justin Champagnie:저스틴 섐페니|Justin Edwards:저스틴 에드워즈
Jusuf Nurkic:유수프 누르키치|Kam Jones:캠 존스|Karim Lopez:카림 로페스|Karl-Anthony Towns:칼앤서니 타운스|Karlo Matkovic:카를로 마트코비치|Kasparas Jakucionis:카스파라스 야쿠치오니스|Kawhi Leonard:카와이 레너드|Keaton Wagler:키턴 와글러
Keegan Murray:키건 머리|Kel'el Ware:켈엘 웨어|Keldon Johnson:켈든 존슨|Kelly Oubre Jr.:켈리 우브레 주니어|Kenrich Williams:켄리치 윌리엄스|Kentavious Caldwell-Pope:켄타비우스 칼드웰포프|Keon Ellis:키온 엘리스|Keshad Johnson:키샤드 존슨
Kevin Durant:케빈 듀랜트|Kevin Huerter:케빈 허터|Kevin McCullar Jr.:케빈 매컬러 주니어|Kevin Porter Jr.:케빈 포터 주니어|Kevon Looney:케본 루니|Keyonte George:키욘테 조지|Khalifa Diop:칼리파 디오프|Khaman Maluach:카만 말루아치
Khris Middleton:크리스 미들턴|Kingston Flemings:킹스턴 플레밍스|Klay Thompson:클레이 톰프슨|Koa Peat:코아 피트|Kobe Brown:코비 브라운|Kobe Bufkin:코비 버프킨|Kobe Sanders:코비 샌더스|Kon Knueppel:콘 크니플
Kris Dunn:크리스 던|Kris Murray:크리스 머리|Kristaps Porzingis:크리스탑스 포르진지스|Kylan Boswell:카일런 보즈웰|Kyle Anderson:카일 앤더슨|Kyle Filipowski:카일 필리파우스키|Kyle Kuzma:카일 쿠즈마|Kyrie Irving:카일리 어빙
Kyshawn George:키숀 조지|LJ Cryer:LJ 크라이어|LaMelo Ball:라멜로 볼|Labaron Philon Jr.:라바론 필론 주니어|Landry Shamet:랜드리 샤멧|Larry Nance Jr.:래리 낸스 주니어|Lauri Markkanen:라우리 마르카넨|Lawson Lovering:로슨 러버링
LeBron James:르브론 제임스|Leaky Black:리키 블랙|Leonard Miller:레너드 밀러|Liam McNeeley:리엄 맥닐리|Luguentz Dort:루겐츠 도트|Luka Doncic:루카 돈치치|Luka Garza:루카 가자|Luke Kennard:루크 케너드
Luke Kornet:루크 코넷|Malachi Smith:말라카이 스미스|Malevy Leons:말레비 레온스|Malik Dia:말릭 디아|Malik Monk:말릭 몽크|Maliq Brown:말리크 브라운|Marcus Sasser:마커스 새서|Marcus Smart:마커스 스마트
Mario Hezonja:마리오 헤조냐|Mark Williams:마크 윌리엄스|Marvin Bagley III:마빈 배글리 3세|Matas Buzelis:마타스 부젤리스|Matisse Thybulle:마티스 타이불|Max Christie:맥스 크리스티|Max Strus:맥스 스트러스|Maxime Raynaud:막심 레노
Meleek Thomas:멀리크 토머스|Micah Peavy:마이카 피비|Micah Potter:마이카 포터|Michael Ajayi:마이클 아자이|Michael Porter Jr.:마이클 포터 주니어|Mikal Bridges:미캘 브리지스|Mike Conley:마이크 콘리|Mikel Brown Jr.:마이클 브라운 주니어
Miles Bridges:마일스 브리지스|Miles McBride:마일스 맥브라이드|Mitchell Robinson:미첼 로빈슨|Mo Bamba:모 밤바|Mohamed Diawara:모하메드 디아와라|Morez Johnson Jr.:모레즈 존슨 주니어|Moritz Wagner:모리츠 바그너|Moses Moody:모지스 무디
Mouhamed Gueye:무하메드 게이|Moussa Cisse:무사 시세|Moussa Diabate:무사 디아바테|Myles Turner:마일스 터너|Myron Gardner:마이런 가드너|Nae'Qwan Tomlin:네이콴 톰린|Naji Marshall:나지 마셜|Nate Ament:네이트 에이먼트
Nate Bittle:네이트 비틀|Naz Reid:나즈 리드|Neemias Queta:네미아스 케타|Nic Claxton:닉 클랙스턴|Nick Martinelli:닉 마티넬리|Nick Richards:닉 리처즈|Nickeil Alexander-Walker:니킬 알렉산더워커|Nikola Jokic:니콜라 요키치
Nikola Jovic:니콜라 요비치|Nikola Topic:니콜라 토피치|Nikola Vucevic:니콜라 부체비치|Nique Clifford:니크 클리퍼드|Noa Essengue:노아 에상게|Noah Clowney:노아 클라우니|Noah Penda:노아 펜다|Nolan Traore:놀란 트라오레
Norchad Omier:노차드 오미에르|Norman Powell:노먼 파웰|OG Anunoby:OG 아누노비|Obi Toppin:오비 토핀|Olivier-Maxence Prosper:올리비에막상스 프로스페르|Onyeka Okongwu:온예카 오콩우|Oscar Tshiebwe:오스카 치브웨|Oso Ighodaro:오소 이고다로
Ousmane Dieng:우스만 디엥|P.J. Washington:PJ 워싱턴|PJ Hall:PJ 홀|Pacome Dadiet:파콤 다디에|Paolo Banchero:파올로 반케로|Pascal Siakam:파스칼 시아캄|Pat Spencer:팻 스펜서|Patrick Williams:패트릭 윌리엄스
Paul George:폴 조지|Paul Reed:폴 리드|Payton Pritchard:페이턴 프리처드|Pelle Larsson:펠레 라르손|Pete Nance:피트 낸스|Peyton Watson:페이턴 왓슨|Precious Achiuwa:프레셔스 아추와|Quadir Copeland:쿼디어 코플랜드
Quentin Grimes:퀜틴 그라임스|Quenton Jackson:퀜턴 잭슨|Quinten Post:퀸턴 포스트|RJ Barrett:RJ 배럿|Rafael Castro:라파엘 카스트로|Rasheer Fleming:라시어 플레밍|RayJ Dennis:레이제이 데니스|Rayan Rupert:라얀 루페르
Reed Sheppard:리드 셰퍼드|Richie Saunders:리치 손더스|Robert Williams III:로버트 윌리엄스 3세|Rocco Zikarsky:로코 지카르스키|Ron Harper Jr.:론 하퍼 주니어|Ronald Holland II:로널드 홀랜드 2세|Royce O'Neale:로이스 오닐|Rudy Gobert:뤼디 고베르
Rui Hachimura:하치무라 루이|Ryan Conwell:라이언 콘웰|Ryan Dunn:라이언 던|Ryan Kalkbrenner:라이언 칼크브레너|Ryan Nembhard:라이언 넴하드|Ryan Rollins:라이언 롤린스|Saddiq Bey:사디크 베이|Sam Hauser:샘 하우저
Sam Merrill:샘 메릴|Sandro Mamukelashvili:산드로 마무켈라슈빌리|Santi Aldama:산티 알다마|Scoot Henderson:스쿠트 헨더슨|Scottie Barnes:스코티 반스|Scotty Pippen Jr.:스코티 피펜 주니어|Sean Pedulla:숀 페둘라|Sergio de Larrea:세르히오 데 라레아
Shaedon Sharpe:셰이든 샤프|Shai Gilgeous-Alexander:셰이 길저스알렉산더|Sidy Cissoko:시디 시소코|Simone Fontecchio:시모네 폰테키오|Sion James:시온 제임스|Spencer Jones:스펜서 존스|Stephen Curry:스테판 커리|Stephon Castle:스테폰 캐슬
Steven Adams:스티븐 애덤스|Svi Mykhailiuk:스비 미하일류크|T.J. McConnell:TJ 매코널|Tacko Fall:타코 폴|Tari Eason:타리 이슨|Tarik Biberovic:타리크 비베로비치|Tarris Reed Jr.:태리스 리드 주니어|Taurean Prince:토린 프린스
Taylor Hendricks:테일러 헨드릭스|Terance Mann:테런스 맨|Terrence Shannon Jr.:테런스 섀넌 주니어|Thomas Bryant:토머스 브라이언트|Thomas Sorber:토머스 소버|Tidjane Salaun:티잔 살라윈|Tim Hardaway Jr.:팀 하더웨이 주니어|Tobe Awaka:토비 아와카
Tobi Lawal:토비 라왈|Tobias Harris:토바이어스 해리스|Tolu Smith:톨루 스미스|Toumani Camara:투마니 카마라|Trae Young:트레이 영|Trayce Jackson-Davis:트레이스 잭슨데이비스|Tre Donaldson:트레 도널드슨|Tre Johnson:트레 존슨
Tre Jones:트레 존스|Tre Mann:트레 맨|Trendon Watford:트렌던 왓퍼드|Trevon Brazile:트레번 브라질|Trey Lyles:트레이 라일스|Trey Murphy III:트레이 머피 3세|Tristan Vukcevic:트리스탄 부크체비치|Tristan da Silva:트리스탄 다 실바
Ty Jerome:타이 제롬|Tyler Bilodeau:타일러 빌로도|Tyler Herro:타일러 히로|Tyler Kolek:타일러 콜렉|Tyler Nickel:타일러 니컬|Tyreke Key:타이리크 키|Tyrese Haliburton:타이리스 핼리버턴|Tyrese Maxey:타이리스 맥시
Tyrese Proctor:타이리스 프록터|Tyus Jones:타이어스 존스|Ugonna Onyenso:우고나 오녠소|VJ Edgecombe:VJ 에지컴|Victor Wembanyama:빅토르 웸바냐마|Vit Krejci:비트 크레이치|Vladislav Goldin:블라디슬라프 골딘|Walker Kessler:워커 케슬러
Walter Clayton Jr.:월터 클레이턴 주니어|Wendell Carter Jr.:웬델 카터 주니어|Will Richard:윌 리처드|Will Riley:윌 라일리|Yang Hansen:양한선|Yanic Konan Niederhauser:야닉 코난 니더하우저|Yaxel Lendeborg:약셀 렌데보그|Yves Missi:이브 미시
Zaccharie Risacher:자카리 리자셰|Zach Collins:잭 콜린스|Zach Edey:잭 이디|Zach LaVine:잭 러빈|Zack Austin:잭 오스틴|Zeke Nnaji:지크 은나지|Ziaire Williams:지에어 윌리엄스|Zion Williamson:자이언 윌리엄슨
Zuby Ejiofor:주비 에지오포|Zyon Pullin:자이언 풀린
`);
export const MLB_KO = table(`
A.J. Puk:A. J. 퍽|AJ Blubaugh:AJ 블루바|AJ Smith-Shawver:AJ 스미스-쇼버|Aaron Judge:에런 저지|Aaron Nola:에런 놀라|Adley Rutschman:애들리 러치맨|Adrian Houser:아드리안 하우저|Alec Gamboa:알렉 감보아
Alex Bregman:알렉스 브레그먼|Alexander Cook:알렉산더 쿡|Andrew Alvarez:앤드루 알바레스|Andrew Benintendi:앤드루 베닌텐디|Andrew Sears:앤드루 시어스|Anthony Kay:앤서니 케이|Anthony Santander:앤서니 산탄데르|Anthony Volpe:앤서니 볼피
Aroldis Chapman:어롤디스 채프먼|Austin Martin:오스틴 마틴|Austin Peterson:오스틴 피터슨|Austin Riley:오스틴 라일리|Austin Wells:오스틴 웰스|Ben Brown:벤 브라운|Ben Rice:벤 라이스|Blake Adams:블레이크 애덤스
Blake Dunn:블레이크 던|Blake Snell:블레이크 스넬|Bo Bichette:보 비솃|Bobby Miller:바비 밀러|Bobby Witt Jr.:보비 윗 주니어|Brady Basso:브레이디 배소|Brandon Walter:브랜던 월터|Brandon White:브랜던 화이트
Brandon Young:브랜던 영|Brett Baty:브렛 베이티|Brice Matthews:브라이스 매슈스|Brock Stewart:브록 스튜어트|Bryan King:브라이언 킹|Bryan Torres:브라이언 토레스|Bryce Harper:브라이스 하퍼|Bryce Miller:브라이스 밀러
Byron Buxton:바이런 벅스턴|CJ Abrams:CJ 에이브럼스|Cade Smith:케이드 스미스|Cam Sanders:캠 샌더스|Cam Smith:캠 스미스|Carlos Correa:카를로스 코레아|Carlos Rodon:카를로스 로돈|Carson Williams:카슨 윌리엄스
Carter Graham:카터 그레이엄|Carter Jensen:카터 젠슨|Casey Schmitt:케이시 슈미트|Chris Murphy:크리스 머피|Chris Sale:크리스 세일|Christian Scott:크리스천 스콧|Christian Walker:크리스천 워커|Christian Yelich:크리스천 옐리치
Cody Bellinger:코디 벨린저|Cody Freeman:코디 프리먼|Cody Ponce:코디 폰세|Cole Young:콜 영|Cooper Hjerpe:쿠퍼 저피|Corey Seager:코리 시거|Craig Kimbrel:크레이그 킴브렐|DJ Herz:DJ 허츠
DL Hall:DL 홀|Dalton Rushing:돌턴 러싱|Danny Jansen:대니 잰슨|Danny Young:대니 영|Dansby Swanson:댄즈비 스완슨|David Peterson:데이비드 피터슨|Devin Williams:데빈 윌리엄스|Donovan Walton:도너번 월턴
Drew Anderson:드류 앤더슨|Dustin Harris:더스틴 해리스|Dustin May:더스틴 메이|Dylan Smith:딜런 스미스|Edgardo Henriquez:에드가르도 엔리케스|Edwin Diaz:에드윈 디아즈|Edwin Uceta:에드윈 우세타|Emilio Pagan:에밀리오 파간
Enmanuel De Jesus:엔마누엘 데 헤수스|Evan Carter:에반 카터|Evan Phillips:에반 필립스|Fernando Tatis Jr.:페르난도 타티스 주니어|Francisco Alvarez:프란시스코 알바레스|Francisco Lindor:프란시스코 린도어|Frankie Montas:프랭키 몬타스|Freddie Freeman:프레디 프리먼
Gabriel Gonzalez:가브리엘 곤살레스|Gabriel Hughes:가브리엘 휴스|Garrett Acton:개럿 액턴|Garrett Cleavinger:개럿 클레빈저|Garrett Crochet:개럿 크로셰|Garrett Martin:개럿 마틴|Garrett Mitchell:개럿 미첼|Garrett Whitlock:개럿 휘틀록
Gary Sanchez:가리 산체스|George Lombard Jr.:조지 롬바드 주니어|Gerrit Cole:게릿 콜|Giancarlo Stanton:장칼로 스탠턴|Gleyber Torres:글레이버 토레스|Gordon Graceffo:고든 그러세포|Grant Anderson:그랜트 앤더슨|Grant Holmes:그랜트 홈즈
Grant Taylor:그랜트 테일러|Ha-Seong Kim:김하성|Harrison Bader:해리슨 베이더|Hayden Harris:헤이든 해리스|Hyeseong Kim:김혜성|Isaac Collins:아이작 콜린스|Isaac Paredes:아이작 파레데스|J.C. Escarra:J. C. 에스카라
J.T. Ginn:J. T. 긴|J.T. Realmuto:J. T. 리얼무토|JJ Bleday:JJ 블러데이|JJ Wetherholt:J. J. 웨더홀트|JP Sears:JP 시어스|Jack Anderson:잭 앤더슨|Jack Leiter:잭 라이터|Jacob Gonzalez:제이컵 곤살레스
Jacob Lopez:제이컵 로페스|Jacob Melton:제이컵 멜튼|Jacob Misiorowski:제이컵 미지오로우스키|Jacob Waguespack:제이컵 왜기스팩|Jacob Wilson:제이컵 윌슨|Jacob Young:제이컵 영|Jacob deGrom:제이컵 디그롬|Jaden Hill:제이든 힐
Jahmai Jones:저마이 존스|Jake Bauers:제이크 바우어스|Jake McCarthy:제이크 매카시|James Wood:제임스 우드|Jared Jones:제러드 존스|Jared Young:제러드 영|Javier Baez:하비에르 바에스|Jayden Murray:제이든 머리
Jeremiah Jackson:제러마이아 잭슨|Jeremy Pena:제레미 페냐|Jesus Baez:헤수스 바에스|Jesus Luzardo:헤수스 루자르도|Jett Williams:제트 윌리엄스|Jimmy Crooks:지미 크룩스|Joey Ortiz:조이 오르티스|Johan Oviedo:요한 오비에도
Jonathan Loaisiga:조너선 로아이시가|Jordan Walker:조던 워커|Jorge Polanco:호르헤 폴랑코|Jose Altuve:호세 알투베|Jose Caballero:호세 카바예로|Jose Fermin:호세 페르민|Jose Trevino:호세 트레비노|Josh Smith:조시 스미스
Josh Walker:조시 워커|Joshua Baez:조슈아 바에스|Joshua White:조슈아 화이트|Juan Soto:후안 소토|Julian Garcia:줄리언 가르시아|Jung Hoo Lee:이정후|Jurickson Profar:유릭손 프로파르|Justin Crawford:저스틴 크로퍼드
Justin Dean:저스틴 딘|Justin Martinez:저스틴 마르티네스|Justin Steele:저스틴 스틸|Kai-Wei Teng:덩카이웨이|Kazuma Okamoto:오카모토 가즈마|Kenley Jansen:켄리 젠슨|Ketel Marte:케텔 마르테|Kevin Alcantara:케빈 알칸타라
Kevin Gausman:케빈 고즈먼|Kevin Kelly:케빈 켈리|Kodai Senga:센가 고다이|Kris Bryant:크리스 브라이언트|Kyle Carr:카일 카|Kyle Hart:카일 하트|Kyle Leahy:카일 레이히|Kyle Schwarber:카일 슈워버
Kyle Tucker:카일 터커|Landen Roupp:랜던 루프|Landon Knack:랜던 낵|Lars Nootbaar:라스 누트바|Logan Allen:로건 앨런|Logan Evans:로건 에번스|Logan Henderson:로건 헨더슨|Logan Porter:로건 포터
Lucas Braun:루커스 브론|Luis Arraez:루이스 아라에스|Luis Castillo:루이스 펠리페 카스티요|Luis Garcia Jr.:루이스 가르시아|Luis Gil:루이스 힐|Luis Morales:루이스 모랄레스|Luis Severino:루이스 세베리노|Luke Murphy:루크 머피
Manny Machado:매니 마차도|Marcus Semien:마커스 세미엔|Masataka Yoshida:요시다 마사타카|Mason Adams:메이슨 애덤스|Mason Miller:메이슨 밀러|Matt Chapman:맷 채프먼|Matt Olson:맷 올슨|Matt Shaw:맷 쇼
Matthew Boyd:맷 보이드|Matthew Wood:매슈 우드|Max Anderson:맥스 앤더슨|Max Clark:맥스 클라크|Max Fried:맥스 프리드|Max Muncy:맥스 먼시|Merrill Kelly:메릴 켈리|Michael Harris II:마이클 해리스 2세
Michael King:마이클 킹|Michael Wacha:마이클 와카|Mike Paredes:마이크 파레데스|Mike Trout:마이크 트라웃|Mookie Betts:무키 베츠|Munetaka Murakami:무라카미 무네타카|Nathan Eovaldi:네이선 이발디|Nick Allen:닉 앨런
Nick Kurtz:닉 커츠|Nick Martinez:닉 마르티네스|Nolan Arenado:놀란 아레나도|Ozzie Albies:오지 올비스|Patrick Bailey:패트릭 베일리|Paul Blackburn:폴 블랙번|Paul Goldschmidt:폴 골드슈미트|Pete Alonso:피트 알론소
Pete Fairbanks:피터 페어뱅크스|Peyton Graham:페이턴 그레이엄|Peyton Gray:페이턴 그레이|Rafael Devers:라파엘 데베르스|Ramon Laureano:라몬 로리아노|Randal Grichuk:랜달 그리척|Reed Garrett:리드 개릿|Richie Palacios:리치 팔라시오스
Rico Garcia:리코 가르시아|Riley Martin:라일리 마틴|Riley O'Brien:라일리 오브라이언|Riley Thompson:라일리 톰프슨|Robert Garcia:로버트 가르시아|Robert Stock:로버트 스탁|Roki Sasaki:사사키 로키|Ronald Acuna Jr.:로날드 아쿠나
Royce Lewis:로이스 루이스|Ryan Gusto:라이언 거스토|Ryan Johnson:라이언 존슨|Ryan McMahon:라이언 맥마흔|Ryan Walker:라이언 워커|Ryan Watson:라이언 왓슨|Ryan Weiss:라이언 와이스|Sal Frelick:샐 프렐릭
Sal Stewart:샐 스튜어트|Salvador Perez:살바도르 페레스|Sandy Alcantara:샌디 알칸타라|Sean Manaea:숀 머나이아|Sean Murphy:숀 머피|Seiya Suzuki:스즈키 세이야|Shane Baz:셰인 바즈|Shane Bieber:셰인 비버
Shane McClanahan:셰인 매클래너핸|Shane Smith:셰인 스미스|Shay Whitcomb:셰이 위트컴|Shelby Miller:셸비 밀러|Shohei Ohtani:오타니 쇼헤이|Shota Imanaga:이마나가 쇼타|Sonny Gray:소니 그레이|Spencer Jones:스펜서 존스
Stephen Kolek:스티븐 콜렉|Steven Matz:스티븐 매츠|Sung-Mun Song:송성문|Tanner Gordon:태너 고든|Tanner Murray:태너 머리|Tanner Scott:태너 스콧|Tatsuya Imai:이마이 다쓰야|Teoscar Hernandez:테오스카 에르난데스
Tim Hill:팀 힐|Tommy Edman:토미 에드먼|Tommy Nance:토미 낸스|Tommy White:토미 화이트|Trea Turner:트레이 터너|Trevor Martin:트레버 마틴|Trevor Rogers:트레버 로저스|Trevor Story:트레버 스토리
Tristan Peters:트리스턴 피터스|Triston Casas:트리스턴 카사스|Ty Johnson:타이 존슨|Tyler Davis:타일러 데이비스|Tyler Ferguson:타일러 퍼거슨|Tyler Glasnow:타일러 글래스노우|Tyler Mahle:타일러 말리|Tyler Phillips:타일러 필립스
Tyler Rogers:타일러 로저스|Tyler Wells:타일러 웰스|Tyrone Taylor:타이론 테일러|Victor Scott II:빅터 스콧 2세|Vladimir Guerrero Jr.:블라디미르 게레로 주니어|Walker Jenkins:워커 젠킨스|Will Smith:윌 스미스|Will Wagner:윌 와그너
William Contreras:윌리엄 콘트레라스|Willson Contreras:윌손 콘트레라스|Xander Bogaerts:산더 보하르츠|Yandy Diaz:얀디 디아즈|Yordan Alvarez:요르단 알바레스|Yoshinobu Yamamoto:야마모토 요시노부|Yu Darvish:다르빗슈 유|Yuki Matsui:마쓰이 유키
Yusei Kikuchi:기쿠치 유세이|Zach Cole:잭 콜|Zach McKinstry:잭 매킨스트리|Zach Neto:잭 네토|Zack Wheeler:잭 휠러
`);
// 프리미어리그는 동명이인과 줄임 이름이 많아 선수 번호로 찾는다
export const EPL_KO = table(`
17761:제임스 타코우스키|21205:톰 히턴|40383:프레이저 포스터|49262:제이슨 스틸|50093:데이비드 버튼|50175:대니 웰벡|54469:애덤 스미스|56979:조던 헨더슨
59735:칼 달로|60307:파스칼 그로스|60689:크리스 우드|67089:마르틴 두브라브카|72147:마르코 비조트|75115:칼럼 윌슨|76357:톰 케어니|78916:댄 번
79602:댄 벤틀리|80178:제이크 비드웰|80201:베른트 레노|81441:마크 길레스피|83299:루이스 덩크|84450:그라니트 자카|85633:마츠 셀스|86873:뱅자맹 르콩트
88894:로스 바클리|91651:마테오 코바치치|93605:토마스 뫼니에|95658:해리 매과이어|97032:버질 판 데이크|97846:알렉스 케언스|98747:닉 포프|98980:에밀리아노 마르티네스
101282:맷 크룩스|105666:잭 버틀런드|106611:마이클 킨|106760:루크 쇼|106921:헤로니모 룰리|108413:윌 휴즈|108416:존 이건|108813:크리스천 월턴
109646:토신 아다라비오요|109745:케파 아리사발라가|110690:벤 윌슨|111234:조던 픽포드|111317:데이비드 브룩스|112520:알렉스 파머|114243:제이콥 머피|114283:잭 그릴리쉬
115556:벤 데이비스|116535:알리송 베케르|119090:레온 고레츠카|119471:파비안 셰어|121709:왈테르 베니테스|122074:마커스 베티넬리|122798:앤드루 로버트슨|122806:존 맥긴
128295:크리스티안 뇌르고르|135720:케빈 단소|138001:톰 킹|141746:브루노 페르난데스|146426:세미 아자이|147675:추바 아크폼|149484:타이론 밍스|152551:제페르손 레르마
153133:앨릭스 이워비|153366:해리슨 리드|153682:해리 윌슨|154043:에인슬리 메이틀랜드나일스|154561:다비드 라야|154566:도미닉 솔란케|155408:루이스 쿡|155465:미하엘 체터러
155503:프레디 우드먼|158499:라이언 크리스티|158983:엔도 와타루|159506:올라 에이나|160817:패트릭 맥네어|166477:티모티 카스타뉴|166989:유리 틸레만스|167074:케니 테테
167512:루크 오나이언|167825:딜런 필립스|168144:맷 그라임스|169359:맷 타겟|169432:올리버 맥버니|169528:앤토니 로빈슨|169593:레미 매슈스|171270:키어런 다월
171287:조 고메스|171314:후벵 디아스|171422:앨런 브라운|172649:딘 헨더슨|172780:제임스 매디슨|172850:벤 칠웰|173774:니코 엘베디|173878:제이 다실바
173879:태미 에이브러햄|174594:루카스 은메차|174874:요아킴 안데르센|176297:마커스 래시포드|176412:하지 라이트|176420:다넬 펄롱|177815:도미닉 캘버트루인|180135:숀 롱스태프
180974:조엘린통|183015:세드리크 키프레|183656:조시 다실바|184029:마르틴 외데고르|184341:메이슨 마운트|184349:라이언 세시니온|184667:빅토르 린델뢰프|191866:크리스토페르 아예르
193278:루이 코일|194010:리코 헨리|195384:미켈 메리노|195546:에밀리아노 부엔디아|196100:구스타보 하머르|198869:벤 화이트|199598:이선 암파두|199796:매티 캐시
199798:에즈리 콘사|200089:조 윌록|200617:대니얼 제임스|200720:퀴빈 켈러허|200785:타일러 애덤스|200834:노르디 무키엘레|201658:마커스 태버니어|201666:하비 반스
201895:오마르 알데레테|202993:로드리고 벤탕쿠르|204120:올리비에 보스칼리|204480:데클런 라이스|204561:크사버 슐라거|204580:비탈리 야넬트|204813:조엘 라티보디에르|204822:오마 리처즈
204936:잔루이지 돈나룸마|204968:라이언 예이츠|205533:에디 은케티아|207189:산데르 베르게|207283:마티아스 옌센|208481:압뒬카디르 외뮈르|208706:브루누 기마랑이스|209036:마크 게히
209046:캘럼 허드슨오도이|209244:필 포든|209289:에밀 스미스 로우|209365:마테이스 더 리흐트|209400:가마다 다이치|210156:타이워 아워니이|210462:이브라힘 상가레|212314:사샤 루키치
214225:조 로던|214285:코스타스 치미카스|214572:브랜던 오스틴|214590:에런 완비사카|215136:니코 윌리엄스|215379:엘리엇 앤더슨|215413:키어넌 듀스버리홀|216051:디오구 달로
216055:플로렌티누|216094:제레미 프림퐁|216616:다라 오셰이|216646:요안 위사|218543:에세키엘 팔라시오스|218997:엘리스 심스|219168:알렉산데르 이사크|219249:맷 오라일리
219847:카이 하베르츠|219924:이사 디오프|220237:스벤 보트만|220362:악셀 디사시|220583:루크 울펜든|220627:제임스 저스틴|221389:존 빅토르|221466:마르코스 세네시
221820:리산드로 마르티네스|222531:모건 깁스화이트|222683:저스틴 클라위버르트|222694:파스칼 스트라위크|223094:엘링 홀란|223340:부카요 사카|223541:페데리코 키에사|223723:도미야스 다케히로
223827:대니얼 발라드|224117:빅토르 요케레스|224967:비탈리 미콜렌코|225796:리스 제임스|226182:제이든 보글|226597:가브리에우 마갈량이스|226944:부바카르 카마라|226965:빅토르 토르프
227444:니콜라 밀렌코비치|229600:마크 트래버스|230001:누사이르 마즈라위|230650:미켈레 디 그레고리오|230730:브랜던 토머스아산테|231065:에단 피노크|231416:페르디 카디올루|231747:장필리프 마테타
231899:잭 테일러|232112:마누엘 우가르테|232185:이스마일라 사르|232351:라이언 자일스|232356:젠슨 존스|232413:에베레치 에제|232457:아니스 메흐메티|232653:제이콥 램지
232787:코너 갤러거|232892:캘빈 배시|232928:제임스 가너|235448:엘러리 발콤|240514:키엘 셰르펜|241117:아조르 마투시와|241293:에프론 메이슨클라크|242313:오스카르 밍게사
242882:바포데 디아키테|242893:얀 그보호|242898:브레넌 존슨|243016:알렉시스 맥 알리스터|243298:코디 학포|243413:리건 슬레이터|243526:가브리엘 구드문드손|243951:소바 토마스
244042:호드리구 무니스|244723:타이릭 미첼|244850:모건 로저스|244851:콜 파머|244858:파비우 카르발류|244860:헤이든 해크니|244954:파우 토레스|245719:테일러 하우드벨리스
246301:호르헤 쿠엔카|247348:다니엘 무뇨스|247412:예르겐 스트란드 라르센|247632:페드루 네투|248056:다나카 아오|248857:노니 마두에케|248875:제레미 도쿠|249231:킨 루이스포터
250199:니콜라스 도밍게스|424876:소보슬러이 도미니크|427623:크리스 리처즈|427637:브렌든 에런슨|428580:프랭크 오니에카|428971:스티븐 벤다|430871:마테우스 쿠냐|431639:지안 플레밍
432422:산드로 토날리|432714:제임스 매커티|432720:제임스 트래포드|432830:네이선 콜린스|432987:비테슬라프 야로시|433154:드와이트 맥닐|433969:스즈키 자이온|434399:헤이닐두 만다바
434752:야카 비욜|435997:노아 오카포르|436893:훌리안 아라우조|437495:일란 멜리에|437497:멜뱅 바르|437499:막상스 라크루아|437505:윌송 이지도르|437730:앙투안 세메뇨
438234:오마르 마르무시|438464:셰이크 두쿠레|439509:크리스토스 촐리스|439668:조시 에클스|440089:미켈 담스고르|440993:일리만 은디아예|441164:페드로 포로|441191:티노 리브라멘토
441264:브라이언 브로비|441266:라이언 흐라번베르흐|441302:이안 마트센|442299:다비드 아펜그루버|442967:마에다 다이젠|443261:잭 클라크|444102:이바니우송|444180:제이든 앤서니
444463:웨슬리 포파나|444765:세프 판 덴 베르흐|445028:모리타 히데마사|445044:데얀 쿨루셰프스키|445087:로날드 아라우호|445122:유리언 팀버르|446008:브라이언 음뵈모|448047:엔소 페르난데스
448089:주앙 고메스|448104:피에로 잉카피에|448514:라얀 아이트누리|449027:기오르기 마마르다슈빌리|449429:제이컵 그리브스|449434:안토니 엘랑가|449871:아마두 오나나|450063:크빈턴 팀버르
451284:밀란 판에베이크|451340:미토마 가오루|451490:코스티냐|454490:미하엘 스보보다|455084:리프 데이비스|456512:단 은도이|457569:조르제 페트로비치|458249:조슈아 지르크제이
460028:리바이 콜윌|460842:모하메드 쿠두스|461102:바비 토마스|461199:로메인 먼들|461587:케이시 맥아티어|462424:윌리암 살리바|462491:루크 체임버스|462635:조 겔하트
463034:리암 델랍|463067:조르지뇨 뤼터|463210:셰이 찰스|463726:아마르 데디치|463936:제이미 기튼스|463981:제임스 힐|464353:하비 데이비스|465247:세너 라먼스
465351:마테우스 누네스|465390:케인 케슬러헤이든|465525:엘리오트 마타조|465642:말릭 티아우|465680:아르노 칼리뮈앙도|465694:니콜라스 곤살레스|465730:막심 더 카위퍼르|465920:미하일로 무드리크
466052:라얀 셰르키|466075:리카르도 칼라피오리|466525:안톤 슈타흐|467779:마츠 비퍼르|469142:얀 파울 판헤케|469266:뤼카 구르나두아트|469272:룸 차우나|470294:다코 갸비
470315:루카 네츠|470551:루카시 호르니체크|471551:페미 아지즈|472713:에런 히키|472739:칼 러시워스|472769:니코 오라일리|473284:콘스탄티노스 촐라키스|474120:훌리오 엔시소
475168:주앙 페드루|477064:리코 루이스|477424:요슈코 그바르디올|477555:오스카르 보브|480455:재러드 브랜스웨이트|480457:잭 루도니|481283:제임스 라이트|481624:제이든 필로진
481655:마르틴 수비멘디|482609:말로 귀스토|482616:브래들리 바르콜라|482973:이고르 제주스|483067:안토니우 실바|484420:엔조 르 페|485055:안토닌 킨스키|485337:에방 게상
485711:베냐민 셰슈코|486520:일리야 그루에프|486672:모이세스 카이세도|487053:데스티니 우도기|487117:에반 퍼거슨|487676:트라이 흄|487838:루이스 홀|487992:마테오 루게리
488024:예레미 피노|489639:바르트 페르브뤼헌|489888:아민 아들리|490094:팀 이로에그부남|490884:모하메드알리 초|491279:미키 판 더 펜|491501:제임스 매코널|492777:코너 브래들리
493105:알레한드로 가르나초|493250:아마드 디알로|493362:차비 시몬스|494521:아드리앵 트뤼페르|494595:플로리안 비르츠|494928:후안루 산체스|496181:브룩 노턴커피|496208:벤 개넌도크
496221:애덤 워튼|496661:타일러 디블링|498016:로빈 루프스|498444:펩 차바리아|499169:마일스 루이스스켈리|499604:하이앙|499716:제임스 로즈웰|499726:캘럼 올루세시
499857:테디 샤먼로|500033:마누엘 앙헬|500040:크리스티안 모스케라|500058:제이든 댄스|500151:니콜로 사보나|501390:마르셀리노 누녜스|501459:사카모토 다쓰히로|501902:찰리 휴스
502500:이고르 치아구|502697:카를로스 알카라스|503037:에마뉘엘 에메가|503139:앨릭스 스콧|507433:하우콘 라픈 발디마르손|508395:예호르 야르몰류크|509416:야신 아야리|510281:사비뉴
510663:위고 에키티케|511499:마티스 텔|512123:자웬 하잠|512462:제이크 오브라이언|513086:야니크 슈스터|513418:케빈 샤데|513466:메를린 뢸|513545:마마두 상가레
514254:디에고 고메스|514356:로메오 라비아|514514:루이스 쿠마스|515046:멜케르 엘보리|515597:라마르 보하르더|515621:샤디 리아드|516895:코비 메이누|517052:니콜라 잭슨
519440:웰리티 러키|519913:타일러 플레처|522047:타리크 무하레모비치|523700:다니엘 제비슨|531442:압둘 파타우|532529:잭 힌셜우드|532605:안드레이 산투스|533463:당고 와타라
533646:다리오 오소리오|535301:카를로스 발레바|536108:루카 건터|536661:닐손 앙굴로|538007:프로미스 데이비드|538207:윌리엄 오술라|539142:오렐 아멘다|540324:모하메드 벨루미
543158:발렌틴 바르코|543295:안토니 밀람보|543968:에메르송|544877:밀로시 케르케즈|547027:하비브 디아라|547037:잭 플레처|547701:아치 그레이|547719:루이스 마일리
549912:솀스딘 탈비|549939:마이크 펜더르스|549940:말리크 포파나|550090:디에고 코폴라|550615:타이리크 조지|550839:윌송 오도베르|550864:레니 요로|551050:후고 라르손
551210:조렐 하토|551226:마테우스 페르난데스|551466:곤살로 가르시아|551499:빅토르 무뇨스|552946:옌스 예르퇴달|553783:오스카르 삼브라노|554054:케이든 브레이스웨이트|554197:크리스 리그
554578:에웬 자우엔|556637:느헤미아 오리올라|557012:신드레 발레 에겔리|559152:재비어 고조|560262:주니오르 크루피|560552:케빈|561245:알바로 로드리게스|565297:마테오 조세프
565410:조지 픽퍼드|566213:스티븐 음푸니|567119:슈마이라 음헤우카|568420:우스망 디오망데|569577:트리스턴 로|570241:김지수|570526:루카스 베리발|570794:아난 칼라일리
570929:잭 휘터커|571779:세사르 팔라시오스|572584:압둘 와타라|575458:자이르 쿠냐|575476:무릴루|575901:훌리오 솔레르|576620:벤디토 만타토|576622:대니얼 아머
576628:셰이 레이시|577016:조시 아체암퐁|577285:조지 헤밍스|577669:노아 사디키|577725:조슈아 킹|577974:해리 애머스|578153:압두코디르 후사노프|578512:미오드라그 피바시
586309:티에르노 바리|587982:장마테오 바호야|591386:트레이 뇨니|592031:얀쿠바 민테|592740:앨피 크레스웰|592984:체마 안드레스|593117:제오바니 켄다|593174:카예 푸로
595085:그레이디 맥도널|595480:플로이드 삼바|596777:파트리크 도르구|597462:루커스 헤링턴|601767:바흐탕 살리아|604211:티무르 투티에로우|605845:디노 카이저|605972:오네스트 아하노르
606702:제레미 자케|606713:리스 먼로|606745:에이든 헤븐|606930:노벨 멘디|607464:마이클 카요데|608181:스테파노스 치마스|608227:엘리오트 스트라우드|609873:해리슨 암스트롱
610799:루카 부슈코비치|611665:바주마나 투레|611695:말리크 얄쿠예|611917:루카 윌리엄스바넷|611922:리오 은구모하|612534:벤저민 프레드릭|612855:이브라힘 오스만|613221:마티아스 페르난데스파르도
613804:엘 하지 말리크 디우프|614071:요한 만잠비|614574:알렉스 토트|616069:매콜리 제파|616077:맥스 다우먼|616109:올루타요 수불로예|616222:비토르 헤이스|616288:라이언 맥에이두
620109:마르코 팔레스트라|620487:벨코 밀로사블레비치|622758:아론 안셀미노|624773:이스테방|624777:알랑|626464:구스타부 누네스|626751:일리아스 안사|627221:시디키 셰리프
628799:댄 케이시|629068:브레이든 그레이엄|629583:톰 프록터|631000:로비니오 바즈|631786:요나 쿠시아사레|632794:알라지 밤바|636846:마디 니콜자줄리|636852:션 스퇴르
637238:아유브 부아디|638411:다얀 메탈리|638987:이브라힘 음바이|640419:주나이 바이필드|643970:제이든 리에누|645618:브래들리 버로스|647681:조반니 레오니|647839:흐리스토스 무자키티스
647850:하랄람포스 코스툴라스|651426:제이디 캉보|653481:알리송|655585:마이클 밀스|661016:유네스 이브라힘|661313:후안 앙굴로|661800:카할 매카시|661888:케일럽 이렌치
665243:메이슨 마일리|671103:모두 케바 시세|671875:키런 톰프슨|672492:조엘 드레이크스토머스|684268:조지 셰퍼드|690838:브라이언 마조|696104:쥘 아호카|697694:루카 베네통
699989:조슬랭 타 비|700308:자독 요한나|718875:탈라 은디아예|749271:베르나르지뉴 카
`);
