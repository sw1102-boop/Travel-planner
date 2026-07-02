// ===== 여행 일정 플래너 (순수 JS, 빌드 불필요) =====

const INTEREST_LABELS = {
  culture: '문화/역사', food: '맛집/미식', nature: '자연/전망', shopping: '쇼핑',
  nightlife: '나이트라이프', art: '예술/박물관', relax: '휴식/힐링', activity: '액티비티/체험',
};
const PACE_LABELS = {
  relaxed: '여유롭게 (하루 3곳)', normal: '보통 (하루 4곳)', packed: '알차게 (하루 5곳)',
};
const PACE_SLOTS = { relaxed: 3, normal: 4, packed: 5 };
const TIME_ORDER = { morning: 0, afternoon: 1, evening: 2, any: 1 };

// 여행 기간 옵션 (라벨 -> 일수)
const DURATIONS = [
  { label: '당일치기', days: 1 },
  { label: '1박 2일', days: 2 },
  { label: '2박 3일', days: 3 },
  { label: '3박 4일', days: 4 },
  { label: '5박 6일', days: 6 },
  { label: '6박 7일', days: 7 },
];

// 도시별 명소(attractions) + 맛집(restaurants) 데이터베이스
// rating 은 널리 알려진 인기도를 참고한 대략적인 평점입니다(실시간 값 아님).
const CITIES = [
  {
    id: 'paris', name: '파리', country: '프랑스', center: { lat: 48.8566, lng: 2.3522 },
    attractions: [
      { id: 'paris-eiffel', name: '에펠탑', category: 'nature', lat: 48.8584, lng: 2.2945, timeHint: 'evening', durationHours: 2, description: '파리의 상징. 2·3층 전망대에서 도시 전경을 조망하고, 매시 정각 반짝이는 야간 조명쇼가 하이라이트. 아래 샹드마르스 잔디밭에서 피크닉도 인기.' },
      { id: 'paris-louvre', name: '루브르 박물관', category: 'art', lat: 48.8606, lng: 2.3376, timeHint: 'morning', durationHours: 3, description: '모나리자·밀로의 비너스·나폴레옹 대관식 등 3만여 점 소장. 유리 피라미드 입구가 명소이며, 오디오가이드로 핵심 작품 위주 관람 추천.' },
      { id: 'paris-notredame', name: '노트르담 대성당', category: 'culture', lat: 48.8530, lng: 2.3499, timeHint: 'any', durationHours: 1.5, description: '800년 역사의 고딕 걸작. 장미창과 첨탑, 시테섬 주변 산책이 볼거리. 복원 이후 외관과 광장을 둘러보기 좋다.' },
      { id: 'paris-orsay', name: '오르세 미술관', category: 'art', lat: 48.8600, lng: 2.3266, timeHint: 'afternoon', durationHours: 2, description: '옛 기차역을 개조한 인상파의 성지. 모네·르누아르·반 고흐의 대표작과 5층 대형 시계창 포토스팟이 유명.' },
      { id: 'paris-champs', name: '샹젤리제 & 개선문', category: 'shopping', lat: 48.8698, lng: 2.3078, timeHint: 'afternoon', durationHours: 2.5, description: '개선문 전망대에 오르면 방사형 도로가 한눈에. 명품 플래그십과 카페가 늘어선 대로에서 쇼핑과 산책을 즐긴다.' },
      { id: 'paris-montmartre', name: '몽마르뜨 & 사크레쾨르', category: 'culture', lat: 48.8867, lng: 2.3431, timeHint: 'morning', durationHours: 2, description: '언덕 위 하얀 성당에서 파리 전경 조망. 화가들이 초상화를 그려주는 테르트르 광장과 골목 카페가 정겹다.' },
      { id: 'paris-seine', name: '센강 유람선(바토무슈)', category: 'relax', lat: 48.8600, lng: 2.3120, timeHint: 'evening', durationHours: 1.5, description: '강 위에서 에펠탑·루브르·노트르담을 한 번에. 해 질 녘~야간 크루즈가 특히 낭만적이다.' },
      { id: 'paris-luxembourg', name: '뤽상부르 정원', category: 'relax', lat: 48.8462, lng: 2.3372, timeHint: 'morning', durationHours: 1.5, description: '분수 앞 그린 체어에 앉아 여유를 즐기는 파리지앵의 정원. 조각과 꽃밭, 미니 요트 연못이 볼거리.' },
      { id: 'paris-moulin', name: '물랑루즈 쇼', category: 'nightlife', lat: 48.8841, lng: 2.3324, timeHint: 'evening', durationHours: 2.5, description: '1889년 개장한 캉캉 공연의 원조. 화려한 무대와 디너 패키지로 파리의 밤을 화려하게 마무리.' },
      { id: 'paris-versailles', name: '베르사유 궁전', category: 'culture', lat: 48.8049, lng: 2.1204, timeHint: 'morning', durationHours: 4, description: '태양왕 루이 14세의 궁전. 거울의 방과 대정원, 분수쇼가 압권. 근교 반나절~하루 코스로 여유롭게.' },
      { id: 'paris-pompidou', name: '퐁피두 센터', category: 'art', lat: 48.8607, lng: 2.3522, timeHint: 'afternoon', durationHours: 2, description: '배관을 밖으로 드러낸 파격 건축의 현대미술관. 옥상 테라스에서 보는 시내 전망도 매력.' },
      { id: 'paris-latin', name: '라탱 지구 & 셰익스피어앤코', category: 'culture', lat: 48.8523, lng: 2.3470, timeHint: 'afternoon', durationHours: 1.5, description: '소르본 대학과 고서점이 모인 학생가. 전설의 서점 셰익스피어 앤 컴퍼니와 골목 카페 탐방.' },
      { id: 'paris-galeries', name: '갤러리 라파예트', category: 'shopping', lat: 48.8738, lng: 2.3320, timeHint: 'afternoon', durationHours: 2, description: '아르누보 스테인드글라스 돔이 아름다운 백화점. 옥상 무료 전망대에서 오페라 가르니에와 에펠탑을 감상.' },
    ],
    restaurants: [
      { id: 'paris-r1', name: 'Le Comptoir du Relais', cuisine: '프렌치 비스트로', lat: 48.8517, lng: 2.3387, rating: 4.4, note: '생제르맹 대표 비스트로, 예약 추천' },
      { id: 'paris-r2', name: "L'As du Fallafel", cuisine: '팔라펠(마레)', lat: 48.8575, lng: 2.3592, rating: 4.5, note: '마레 지구 길거리 팔라펠 명가' },
      { id: 'paris-r3', name: 'Bouillon Chartier', cuisine: '전통 프렌치', lat: 48.8719, lng: 2.3435, rating: 4.2, note: '100년 전통, 가성비 좋은 정통 요리' },
      { id: 'paris-r4', name: 'Pink Mamma', cuisine: '이탈리안', lat: 48.8814, lng: 2.3376, rating: 4.5, note: '인스타 성지 트러플 파스타' },
      { id: 'paris-r5', name: 'Angelina', cuisine: '카페/디저트', lat: 48.8654, lng: 2.3283, rating: 4.3, note: '진한 핫초콜릿과 몽블랑으로 유명' },
      { id: 'paris-r6', name: 'Breizh Café', cuisine: '크레페/갈레트', lat: 48.8607, lng: 2.3628, rating: 4.4, note: '정통 브르타뉴식 갈레트 맛집' },
    ],
  },
  {
    id: 'tokyo', name: '도쿄', country: '일본', center: { lat: 35.6762, lng: 139.6503 },
    attractions: [
      { id: 'tokyo-sensoji', name: '센소지 & 나카미세', category: 'culture', lat: 35.7148, lng: 139.7967, timeHint: 'morning', durationHours: 2, description: '도쿄 最古 사찰. 거대한 붉은 등롱의 카미나리몬과 참배길 나카미세에서 전통 간식·기념품 쇼핑, 오미쿠지(운세) 체험.' },
      { id: 'tokyo-shibuya', name: '시부야 스크램블 & 스카이', category: 'shopping', lat: 35.6595, lng: 139.7005, timeHint: 'afternoon', durationHours: 2.5, description: '세계 최다 인파 교차로. 하치코 동상, 시부야 스카이 옥상 전망대, 109 백화점 쇼핑까지 젊음의 거리.' },
      { id: 'tokyo-tsukiji', name: '츠키지 장외시장', category: 'food', lat: 35.6654, lng: 139.7707, timeHint: 'morning', durationHours: 2, description: '갓 잡은 스시·계란말이·성게덮밥을 맛보는 미식 천국. 아침 일찍 방문해 노점 먹거리 투어 추천.' },
      { id: 'tokyo-teamlab', name: 'teamLab Planets', category: 'art', lat: 35.6499, lng: 139.7900, timeHint: 'afternoon', durationHours: 2.5, description: '맨발로 물속을 걷고 꽃과 빛에 둘러싸이는 몰입형 디지털 아트. 예약 필수, 인생샷 명소.' },
      { id: 'tokyo-shinjuku', name: '신주쿠 & 골든가이', category: 'nightlife', lat: 35.6938, lng: 139.7036, timeHint: 'evening', durationHours: 2.5, description: '네온 가득한 가부키초와 작은 술집이 빼곡한 골든가이. 오모이데요코초 꼬치집에서 이자카야 문화 체험.' },
      { id: 'tokyo-meiji', name: '메이지 신궁', category: 'nature', lat: 35.6764, lng: 139.6993, timeHint: 'morning', durationHours: 1.5, description: '도심 속 울창한 숲길 참배로. 거대한 도리이와 봉납 술통, 운이 좋으면 전통 결혼식도 볼 수 있다.' },
      { id: 'tokyo-skytree', name: '도쿄 스카이트리', category: 'nature', lat: 35.7101, lng: 139.8107, timeHint: 'evening', durationHours: 1.5, description: '634m 세계 최고층 전파탑. 유리 바닥 전망대와 야경, 하단 솔라마치 쇼핑몰까지 알차다.' },
      { id: 'tokyo-akihabara', name: '아키하바라', category: 'shopping', lat: 35.7022, lng: 139.7745, timeHint: 'afternoon', durationHours: 2, description: '전자상가와 애니·게임의 성지. 피규어·레트로 게임샵 탐방과 메이드 카페 체험이 이색적.' },
      { id: 'tokyo-ueno', name: '우에노 공원 & 박물관', category: 'relax', lat: 35.7156, lng: 139.7745, timeHint: 'morning', durationHours: 2, description: '국립박물관·서양미술관·동물원이 모인 문화 공원. 봄 벚꽃, 연못 산책이 볼거리.' },
      { id: 'tokyo-odaiba', name: '오다이바', category: 'activity', lat: 35.6300, lng: 139.7800, timeHint: 'afternoon', durationHours: 2.5, description: '레인보우브리지 뷰의 해변공원과 실물대 건담, 대관람차·온천 테마파크로 온종일 즐기는 인공섬.' },
      { id: 'tokyo-harajuku', name: '하라주쿠 & 다케시타도리', category: 'shopping', lat: 35.6702, lng: 139.7027, timeHint: 'afternoon', durationHours: 2, description: '컬러풀한 청소년 패션과 크레페·솜사탕 노점. 뒷골목 우라하라주쿠의 편집숍 탐방도 인기.' },
      { id: 'tokyo-imperial', name: '고쿄(황궁) & 정원', category: 'culture', lat: 35.6852, lng: 139.7528, timeHint: 'morning', durationHours: 1.5, description: '해자와 니주바시 다리로 유명한 천황 거처. 히가시교엔 정원 산책과 마루노우치 거리 조망.' },
      { id: 'tokyo-shinjuku-garden', name: '신주쿠 교엔', category: 'nature', lat: 35.6852, lng: 139.7100, timeHint: 'afternoon', durationHours: 1.5, description: '일본·프랑스·영국식 정원이 어우러진 도심 휴식처. 사계절 꽃과 잔디밭 피크닉이 좋다.' },
    ],
    restaurants: [
      { id: 'tokyo-r1', name: 'Ichiran Ramen (시부야)', cuisine: '돈코츠 라멘', lat: 35.6614, lng: 139.7010, rating: 4.3, note: '1인 부스 맞춤형 라멘, 관광객 필수' },
      { id: 'tokyo-r2', name: 'Sushi Zanmai (츠키지)', cuisine: '스시', lat: 35.6659, lng: 139.7700, rating: 4.2, note: '24시간 신선한 스시, 접근성 좋음' },
      { id: 'tokyo-r3', name: 'Tonkatsu Maisen (아오야마)', cuisine: '돈카츠', lat: 35.6659, lng: 139.7100, rating: 4.4, note: '겉바속촉 로스카츠 노포' },
      { id: 'tokyo-r4', name: 'Tempura Tsunahachi (신주쿠)', cuisine: '텐푸라', lat: 35.6912, lng: 139.7030, rating: 4.3, note: '눈앞에서 튀겨주는 정통 튀김' },
      { id: 'tokyo-r5', name: 'Gyukatsu Motomura', cuisine: '규카츠', lat: 35.6580, lng: 139.7016, rating: 4.5, note: '직접 구워 먹는 소고기 커틀릿' },
      { id: 'tokyo-r6', name: 'Afuri (에비스)', cuisine: '유즈 라멘', lat: 35.6467, lng: 139.7100, rating: 4.3, note: '유자 향 담백한 시오 라멘' },
    ],
  },
  {
    id: 'newyork', name: '뉴욕', country: '미국', center: { lat: 40.7128, lng: -74.0060 },
    attractions: [
      { id: 'ny-statue', name: '자유의 여신상 & 엘리스섬', category: 'culture', lat: 40.6892, lng: -74.0445, timeHint: 'morning', durationHours: 3, description: '페리를 타고 오르는 뉴욕의 상징. 왕관 전망(예약)과 이민 역사 박물관, 맨해튼 스카이라인 조망.' },
      { id: 'ny-central', name: '센트럴 파크', category: 'nature', lat: 40.7829, lng: -73.9654, timeHint: 'morning', durationHours: 2, description: '맨해튼 심장부의 거대 공원. 베데스다 분수·보트하우스·존 레논 추모 스트로베리필즈 산책.' },
      { id: 'ny-met', name: '메트로폴리탄 미술관', category: 'art', lat: 40.7794, lng: -73.9632, timeHint: 'afternoon', durationHours: 3, description: '이집트 신전부터 인상파까지 200만 점. 옥상 가든바에서 센트럴파크 조망도 놓치지 말 것.' },
      { id: 'ny-times', name: '타임스퀘어', category: 'nightlife', lat: 40.7580, lng: -73.9855, timeHint: 'evening', durationHours: 1.5, description: '거대 전광판이 불야성을 이루는 세계의 교차로. 밤에 특히 화려하며 브로드웨이 극장가와 인접.' },
      { id: 'ny-empire', name: '엠파이어 스테이트 빌딩', category: 'nature', lat: 40.7484, lng: -73.9857, timeHint: 'evening', durationHours: 1.5, description: '86층 전망대에서 보는 맨해튼 파노라마. 해 질 녘 골든아워와 야경 타이밍이 인기.' },
      { id: 'ny-soho', name: '소호 & 그리니치빌리지', category: 'shopping', lat: 40.7233, lng: -74.0030, timeHint: 'afternoon', durationHours: 2.5, description: '주철 건축과 자갈길 사이 부티크·브랜드 플래그십. 감각적인 편집숍과 갤러리 산책.' },
      { id: 'ny-chelsea', name: '첼시마켓 & 하이라인', category: 'food', lat: 40.7424, lng: -74.0060, timeHint: 'afternoon', durationHours: 2, description: '옛 과자공장 실내마켓의 다양한 먹거리와, 폐선로를 정원으로 바꾼 하이라인 공중 산책로.' },
      { id: 'ny-brooklyn', name: '브루클린 브리지 & 덤보', category: 'nature', lat: 40.7061, lng: -73.9969, timeHint: 'morning', durationHours: 2, description: '도보로 건너는 상징적 다리. 덤보의 워싱턴가 골목에서 맨해튼교 배경 인생샷.' },
      { id: 'ny-broadway', name: '브로드웨이 뮤지컬', category: 'activity', lat: 40.7590, lng: -73.9845, timeHint: 'evening', durationHours: 2.5, description: '라이온킹·위키드 등 세계 최고 수준의 공연. TKTS 부스 당일 할인 티켓도 노려볼 만.' },
      { id: 'ny-moma', name: 'MoMA 현대미술관', category: 'art', lat: 40.7614, lng: -73.9776, timeHint: 'afternoon', durationHours: 2, description: '반 고흐 별이 빛나는 밤·앤디 워홀·피카소 등 근현대 명작 총집합.' },
      { id: 'ny-oneworld', name: '원월드 전망대 & 9/11 메모리얼', category: 'culture', lat: 40.7127, lng: -74.0134, timeHint: 'morning', durationHours: 2, description: '서반구 최고층 전망대와 추모의 쌍둥이 폭포. 감동과 조망을 함께.' },
      { id: 'ny-fifth', name: '5번가 & 록펠러센터', category: 'shopping', lat: 40.7587, lng: -73.9787, timeHint: 'afternoon', durationHours: 2, description: '명품 거리 쇼핑과 Top of the Rock 전망대. 겨울엔 스케이트장과 대형 트리로 유명.' },
    ],
    restaurants: [
      { id: 'ny-r1', name: "Katz's Delicatessen", cuisine: '파스트라미 샌드위치', lat: 40.7223, lng: -73.9874, rating: 4.5, note: '1888년 창업, 영화 촬영지로 유명' },
      { id: 'ny-r2', name: "Joe's Pizza", cuisine: '뉴욕 피자', lat: 40.7305, lng: -74.0020, rating: 4.5, note: '한 조각 뉴욕 스타일 피자 성지' },
      { id: 'ny-r3', name: 'Shake Shack (매디슨스퀘어)', cuisine: '버거', lat: 40.7414, lng: -73.9880, rating: 4.4, note: '뉴욕에서 시작된 수제버거 원조' },
      { id: 'ny-r4', name: 'Levain Bakery', cuisine: '베이커리', lat: 40.7799, lng: -73.9800, rating: 4.6, note: '겉바속촉 대형 쿠키로 유명' },
      { id: 'ny-r5', name: 'Peter Luger Steak House', cuisine: '스테이크', lat: 40.7098, lng: -73.9626, rating: 4.4, note: '130년 전통 브루클린 스테이크 명가' },
      { id: 'ny-r6', name: "Xi'an Famous Foods", cuisine: '중국 면요리', lat: 40.7150, lng: -73.9950, rating: 4.3, note: '쫄깃한 비앙비앙면과 큐민 램' },
    ],
  },
  {
    id: 'rome', name: '로마', country: '이탈리아', center: { lat: 41.9028, lng: 12.4964 },
    attractions: [
      { id: 'rome-colosseum', name: '콜로세움', category: 'culture', lat: 41.8902, lng: 12.4922, timeHint: 'morning', durationHours: 2.5, description: '5만 관중을 수용하던 고대 원형경기장. 검투사 경기가 열리던 아레나 지하 구조와 관람석을 둘러본다(예약 추천).' },
      { id: 'rome-vatican', name: '바티칸 박물관 & 시스티나', category: 'art', lat: 41.9065, lng: 12.4536, timeHint: 'morning', durationHours: 3.5, description: '미켈란젤로의 천지창조·최후의 심판 천장화가 있는 시스티나 성당과 라파엘로의 방, 나선형 계단이 하이라이트.' },
      { id: 'rome-stpeter', name: '성 베드로 대성당 & 광장', category: 'culture', lat: 41.9022, lng: 12.4539, timeHint: 'afternoon', durationHours: 2, description: '세계 최대 성당. 미켈란젤로의 피에타와 쿠폴라(돔) 전망대에서 바티칸과 로마 시내를 조망.' },
      { id: 'rome-trevi', name: '트레비 분수', category: 'culture', lat: 41.9009, lng: 12.4833, timeHint: 'evening', durationHours: 1, description: '동전을 던지면 다시 로마에 온다는 바로크 분수. 조명이 켜지는 밤에 특히 아름답다.' },
      { id: 'rome-pantheon', name: '판테온', category: 'culture', lat: 41.8986, lng: 12.4769, timeHint: 'afternoon', durationHours: 1, description: '2000년을 견딘 완벽한 돔과 천장의 원형 채광창(오쿨루스). 라파엘로의 무덤이 안치돼 있다.' },
      { id: 'rome-forum', name: '포로 로마노 & 팔라티노', category: 'culture', lat: 41.8925, lng: 12.4853, timeHint: 'morning', durationHours: 2, description: '고대 로마 정치·종교의 중심 유적지. 개선문과 신전 잔해 사이를 걸으며 제국의 흥망을 상상.' },
      { id: 'rome-spanish', name: '스페인 계단 & 나보나 광장', category: 'shopping', lat: 41.9058, lng: 12.4823, timeHint: 'afternoon', durationHours: 2, description: '명품 거리와 광장 산책. 베르니니의 4대강 분수가 있는 나보나 광장까지 도보로 이어진다.' },
      { id: 'rome-borghese', name: '보르게세 미술관 & 정원', category: 'art', lat: 41.9142, lng: 12.4923, timeHint: 'morning', durationHours: 2, description: '베르니니 조각과 카라바조 회화의 보고. 넓은 정원에서 자전거·산책으로 여유를(시간제 예약).' },
      { id: 'rome-trastevere', name: '트라스테베레 골목', category: 'food', lat: 41.8890, lng: 12.4700, timeHint: 'evening', durationHours: 2, description: '담쟁이 골목과 아기자기한 광장. 정통 로마 요리와 젤라또, 밤이면 라이브 음악이 흐르는 감성 동네.' },
      { id: 'rome-castel', name: '산탄젤로 성', category: 'culture', lat: 41.9031, lng: 12.4663, timeHint: 'afternoon', durationHours: 1.5, description: '황제의 영묘에서 요새·감옥으로 변신한 원통형 성. 옥상 테라스에서 성 베드로 대성당 조망.' },
    ],
    restaurants: [
      { id: 'rome-r1', name: 'Da Enzo al 29', cuisine: '정통 로마요리', lat: 41.8887, lng: 12.4780, rating: 4.5, note: '카르보나라·카치오에페페 성지(대기 김)' },
      { id: 'rome-r2', name: 'Roscioli', cuisine: '살루메리아/파스타', lat: 41.8946, lng: 12.4740, rating: 4.5, note: '치즈·햄과 파스타로 유명한 델리' },
      { id: 'rome-r3', name: 'Pizzarium Bonci', cuisine: '로마식 조각피자', lat: 41.9070, lng: 12.4470, rating: 4.4, note: '바티칸 근처 최고의 알탈리오 피자' },
      { id: 'rome-r4', name: 'Giolitti', cuisine: '젤라또', lat: 41.9009, lng: 12.4780, rating: 4.4, note: '1900년 창업 로마 대표 젤라떼리아' },
      { id: 'rome-r5', name: 'Trapizzino', cuisine: '스트리트푸드', lat: 41.8895, lng: 12.4720, rating: 4.3, note: '삼각 빵에 로마식 스튜를 채운 명물' },
      { id: 'rome-r6', name: 'Armando al Pantheon', cuisine: '전통 트라토리아', lat: 41.8990, lng: 12.4765, rating: 4.5, note: '판테온 옆 예약 필수 노포' },
    ],
  },
  {
    id: 'bangkok', name: '방콕', country: '태국', center: { lat: 13.7563, lng: 100.5018 },
    attractions: [
      { id: 'bkk-grand', name: '왕궁 & 왓 프라깨우', category: 'culture', lat: 13.7500, lng: 100.4913, timeHint: 'morning', durationHours: 2.5, description: '금빛 첨탑이 화려한 태국 왕실 궁전과 에메랄드 불상 사원. 복장 규정(어깨·무릎 가리기) 주의.' },
      { id: 'bkk-wat-arun', name: '왓 아룬(새벽사원)', category: 'culture', lat: 13.7437, lng: 100.4889, timeHint: 'evening', durationHours: 1.5, description: '차오프라야 강변에 우뚝한 도자기 장식 탑. 계단을 올라 강 전망을, 해 질 녘 실루엣이 절경.' },
      { id: 'bkk-wat-pho', name: '왓 포 & 와불상', category: 'culture', lat: 13.7465, lng: 100.4927, timeHint: 'morning', durationHours: 1.5, description: '길이 46m 황금 와불상과 타이 마사지의 발상지. 사원 내 전통 마사지 체험 가능.' },
      { id: 'bkk-chatuchak', name: '짜뚜짝 주말시장', category: 'shopping', lat: 13.7999, lng: 100.5501, timeHint: 'morning', durationHours: 3, description: '15,000여 점포의 세계 최대급 주말시장. 의류·수공예·빈티지·먹거리까지 없는 게 없다(주말만).' },
      { id: 'bkk-khaosan', name: '카오산 로드', category: 'nightlife', lat: 13.7590, lng: 100.4977, timeHint: 'evening', durationHours: 2, description: '배낭여행자의 성지. 노점 팟타이·전갈꼬치, 라이브 바와 흥겨운 밤거리 분위기.' },
      { id: 'bkk-chinatown', name: '차이나타운(야오와랏)', category: 'food', lat: 13.7400, lng: 100.5100, timeHint: 'evening', durationHours: 2, description: '네온 간판 아래 노점 미식 천국. 해산물·딤섬·망고밥을 길거리에서 저렴하게 즐긴다.' },
      { id: 'bkk-floating', name: '담넌사두억 수상시장', category: 'activity', lat: 13.5200, lng: 99.9600, timeHint: 'morning', durationHours: 4, description: '보트를 타고 좁은 수로를 누비며 과일·국수를 사 먹는 전통 수상시장(근교 반나절).' },
      { id: 'bkk-rooftop', name: '루프탑 바(마하나콘/시로코)', category: 'nightlife', lat: 13.7220, lng: 100.5140, timeHint: 'evening', durationHours: 2, description: '초고층 스카이바에서 방콕 야경과 칵테일. 유리 스카이워크 전망대도 스릴 만점.' },
      { id: 'bkk-jim', name: '짐 톰슨 하우스', category: 'culture', lat: 13.7494, lng: 100.5285, timeHint: 'afternoon', durationHours: 1.5, description: '태국 실크를 부흥시킨 미국인의 전통 티크 가옥 박물관. 열대 정원과 예술품 컬렉션.' },
      { id: 'bkk-iconsiam', name: '아이콘시암', category: 'shopping', lat: 13.7266, lng: 100.5100, timeHint: 'afternoon', durationHours: 2, description: '강변의 초대형 럭셔리 몰. 실내 수상시장과 분수쇼, 럭셔리 브랜드 쇼핑을 한 번에.' },
    ],
    restaurants: [
      { id: 'bkk-r1', name: 'Thipsamai Pad Thai', cuisine: '팟타이', lat: 13.7527, lng: 100.5060, rating: 4.4, note: '70년 전통 계란 팟타이 명가' },
      { id: 'bkk-r2', name: 'Jay Fai', cuisine: '길거리 미쉐린', lat: 13.7530, lng: 100.5050, rating: 4.3, note: '미쉐린 게살 오믈렛(대기 매우 김)' },
      { id: 'bkk-r3', name: 'Nara Thai Cuisine', cuisine: '정통 태국요리', lat: 13.7460, lng: 100.5390, rating: 4.5, note: '깔끔한 똠얌꿍·팟타이, 몰 입점' },
      { id: 'bkk-r4', name: 'Somtum Der', cuisine: '이싼(쏨땀)', lat: 13.7220, lng: 100.5300, rating: 4.4, note: '매콤한 파파야 샐러드와 구이' },
      { id: 'bkk-r5', name: 'Raan Jay Fai 인근 노점', cuisine: '보트누들', lat: 13.7410, lng: 100.5090, rating: 4.2, note: '진한 국물의 태국식 쌀국수' },
      { id: 'bkk-r6', name: 'After You Dessert Cafe', cuisine: '디저트', lat: 13.7300, lng: 100.5340, rating: 4.4, note: '시부야 허니토스트·빙수 인기' },
    ],
  },
  {
    id: 'london', name: '런던', country: '영국', center: { lat: 51.5074, lng: -0.1278 },
    attractions: [
      { id: 'ldn-bigben', name: '빅벤 & 웨스트민스터', category: 'culture', lat: 51.5007, lng: -0.1246, timeHint: 'morning', durationHours: 1.5, description: '국회의사당의 상징 시계탑과 웨스트민스터 사원. 템스강 다리에서 보는 야경도 유명.' },
      { id: 'ldn-british', name: '영국 박물관', category: 'art', lat: 51.5194, lng: -0.1270, timeHint: 'morning', durationHours: 3, description: '로제타스톤·이집트 미라·파르테논 조각 등 인류 유산의 보고. 무료 입장, 대형 유리 지붕 중정도 볼거리.' },
      { id: 'ldn-eye', name: '런던 아이', category: 'nature', lat: 51.5033, lng: -0.1195, timeHint: 'evening', durationHours: 1, description: '135m 대관람차에서 30분간 도는 런던 파노라마. 해 질 녘 탑승이 인기.' },
      { id: 'ldn-tower', name: '타워브리지 & 런던탑', category: 'culture', lat: 51.5055, lng: -0.0754, timeHint: 'afternoon', durationHours: 2, description: '개폐식 다리의 유리 통로 전망과, 왕관 보석·처형 역사로 유명한 천년 요새 런던탑.' },
      { id: 'ldn-camden', name: '캠든 마켓', category: 'shopping', lat: 51.5416, lng: -0.1465, timeHint: 'afternoon', durationHours: 2, description: '펑크·빈티지 감성의 개성만점 마켓. 운하 옆 세계 각국 먹거리 노점도 풍성.' },
      { id: 'ldn-borough', name: '버로우 마켓', category: 'food', lat: 51.5055, lng: -0.0909, timeHint: 'afternoon', durationHours: 1.5, description: '천 년 역사의 식재료·먹거리 시장. 치즈·굴·수제버거 등 런던 미식가들의 성지.' },
      { id: 'ldn-hyde', name: '하이드 파크 & 켄싱턴', category: 'relax', lat: 51.5073, lng: -0.1657, timeHint: 'morning', durationHours: 1.5, description: '서펜타인 호수와 스피커스 코너가 있는 왕립 공원. 인접한 켄싱턴 궁전 정원도 산책 코스.' },
      { id: 'ldn-westend', name: '웨스트엔드 뮤지컬', category: 'activity', lat: 51.5130, lng: -0.1300, timeHint: 'evening', durationHours: 2.5, description: '레미제라블·오페라의 유령의 본고장. 레스터 스퀘어 당일 할인 부스도 참고.' },
      { id: 'ldn-national', name: '내셔널 갤러리 & 트라팔가', category: 'art', lat: 51.5089, lng: -0.1283, timeHint: 'afternoon', durationHours: 2, description: '고흐·모네·다빈치를 무료로 만나는 미술관. 앞 트라팔가 광장의 사자상과 분수가 명소.' },
      { id: 'ldn-notting', name: '노팅힐 & 포토벨로', category: 'shopping', lat: 51.5170, lng: -0.2050, timeHint: 'morning', durationHours: 2, description: '파스텔톤 주택가와 앤티크로 유명한 포토벨로 마켓. 영화 속 서점 풍경을 찾아보는 재미.' },
    ],
    restaurants: [
      { id: 'ldn-r1', name: 'Dishoom', cuisine: '봄베이 인도요리', lat: 51.5131, lng: -0.1290, rating: 4.6, note: '런던 최고 인기 인도식당(대기 김)' },
      { id: 'ldn-r2', name: 'The Wolseley', cuisine: '유러피안/애프터눈티', lat: 51.5075, lng: -0.1410, rating: 4.4, note: '우아한 브런치·애프터눈티 명소' },
      { id: 'ldn-r3', name: "Poppie's Fish & Chips", cuisine: '피시앤칩스', lat: 51.5210, lng: -0.0720, rating: 4.4, note: '레트로 감성 정통 피시앤칩스' },
      { id: 'ldn-r4', name: 'Borough Market Kitchen', cuisine: '스트리트푸드', lat: 51.5055, lng: -0.0909, rating: 4.5, note: '시장 내 다양한 세계 먹거리' },
      { id: 'ldn-r5', name: 'Flat Iron', cuisine: '스테이크', lat: 51.5135, lng: -0.1330, rating: 4.4, note: '가성비 좋은 플랫아이언 스테이크' },
      { id: 'ldn-r6', name: 'Padella', cuisine: '수제 파스타', lat: 51.5053, lng: -0.0905, rating: 4.5, note: '갓 뽑은 생파스타로 유명(줄서기)' },
    ],
  },
  {
    id: 'barcelona', name: '바르셀로나', country: '스페인', center: { lat: 41.3874, lng: 2.1686 },
    attractions: [
      { id: 'bcn-sagrada', name: '사그라다 파밀리아', category: 'culture', lat: 41.4036, lng: 2.1744, timeHint: 'morning', durationHours: 2, description: '가우디가 40여 년 매달린 미완성 대성당. 숲을 형상화한 기둥과 스테인드글라스 빛의 향연(예약 필수).' },
      { id: 'bcn-guell', name: '구엘 공원', category: 'art', lat: 41.4145, lng: 2.1527, timeHint: 'morning', durationHours: 2, description: '알록달록 모자이크 도마뱀과 물결 벤치. 언덕 테라스에서 바르셀로나 시내와 지중해를 조망.' },
      { id: 'bcn-batllo', name: '카사 바트요 & 카사 밀라', category: 'art', lat: 41.3917, lng: 2.1650, timeHint: 'afternoon', durationHours: 2, description: '뼈와 파도를 닮은 가우디의 주택 걸작. 곡선 발코니와 옥상 굴뚝 조형이 환상적.' },
      { id: 'bcn-ramblas', name: '람블라스 & 보케리아', category: 'food', lat: 41.3818, lng: 2.1716, timeHint: 'afternoon', durationHours: 2, description: '활기찬 보행자 대로와 색색의 청과·타파스 시장. 하몽·생과일주스로 미식 산책.' },
      { id: 'bcn-gothic', name: '고딕 지구 & 대성당', category: 'culture', lat: 41.3833, lng: 2.1777, timeHint: 'morning', durationHours: 1.5, description: '로마 시대 성벽과 중세 골목이 미로처럼 얽힌 구시가. 광장 카페와 숨은 성당을 발견하는 재미.' },
      { id: 'bcn-barceloneta', name: '바르셀로네타 해변', category: 'relax', lat: 41.3784, lng: 2.1925, timeHint: 'afternoon', durationHours: 2, description: '도심에서 바로 닿는 지중해 해변. 해산물 파에야와 비치바, 산책로 자전거가 여유롭다.' },
      { id: 'bcn-montjuic', name: '몬주익 언덕 & 분수쇼', category: 'nature', lat: 41.3641, lng: 2.1585, timeHint: 'evening', durationHours: 2, description: '올림픽 경기장과 성곽, 마법의 분수쇼(주말 야간)로 유명. 케이블카 전망도 일품.' },
      { id: 'bcn-camp', name: '캄프 누(FC 바르셀로나)', category: 'activity', lat: 41.3809, lng: 2.1228, timeHint: 'afternoon', durationHours: 2, description: '유럽 최대 축구 경기장 투어. 선수 라커룸·피치·박물관에서 메시의 흔적을 느낀다.' },
      { id: 'bcn-picasso', name: '피카소 미술관', category: 'art', lat: 41.3851, lng: 2.1809, timeHint: 'afternoon', durationHours: 1.5, description: '중세 저택에 자리한 피카소 초기작의 보고. 그의 성장 과정을 시대순으로 감상.' },
      { id: 'bcn-tibidabo', name: '티비다보 전망 & 놀이공원', category: 'nature', lat: 41.4225, lng: 2.1187, timeHint: 'morning', durationHours: 2.5, description: '도시 최고봉의 성당과 100년 전통 놀이공원. 바르셀로나 전경이 발아래 펼쳐진다.' },
    ],
    restaurants: [
      { id: 'bcn-r1', name: 'Cervecería Catalana', cuisine: '타파스', lat: 41.3917, lng: 2.1610, rating: 4.5, note: '현지인도 줄 서는 타파스 명가' },
      { id: 'bcn-r2', name: 'Bar del Pla', cuisine: '모던 타파스', lat: 41.3855, lng: 2.1810, rating: 4.5, note: '피카소미술관 근처 미식 타파스' },
      { id: 'bcn-r3', name: 'La Paradeta', cuisine: '해산물/파에야', lat: 41.3880, lng: 2.1820, rating: 4.4, note: '고른 해산물을 즉석 조리' },
      { id: 'bcn-r4', name: 'Bo de B', cuisine: '샌드위치', lat: 41.3810, lng: 2.1830, rating: 4.6, note: '가성비 최고의 푸짐한 샌드위치' },
      { id: 'bcn-r5', name: 'Can Paixano (La Xampanyeria)', cuisine: '카바/타파스', lat: 41.3835, lng: 2.1840, rating: 4.5, note: '서서 즐기는 스파클링과 보카디요' },
      { id: 'bcn-r6', name: 'Chök', cuisine: '디저트', lat: 41.3840, lng: 2.1720, rating: 4.4, note: '수제 도넛·초콜릿 인기 카페' },
    ],
  },
];

// ===== 메모 저장 (localStorage) =====
const MEMO_KEY = 'travel-planner-memos';
function readMemos() { try { return JSON.parse(localStorage.getItem(MEMO_KEY)) || {}; } catch { return {}; } }
function getMemo(id) { return readMemos()[id] || ''; }
function saveMemo(id, memo) {
  const all = readMemos();
  if (!memo || memo.trim() === '') delete all[id]; else all[id] = memo;
  localStorage.setItem(MEMO_KEY, JSON.stringify(all));
}

// ===== 유틸 =====
let uidCounter = 1;
const newUid = () => 'item-' + (uidCounter++);
function getCityById(id) { return CITIES.find(c => c.id === id); }
function distance(a, b) { const dLat = a.lat - b.lat, dLng = a.lng - b.lng; return Math.sqrt(dLat*dLat + dLng*dLng); }
function formatTime(hour) {
  let h = Math.floor(hour), m = Math.round((hour - h) * 60);
  if (m === 60) { h += 1; m = 0; }
  return String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0');
}

// ===== 일정 자동 생성 =====
function generateItinerary(city, prefs, numDays, durationLabel) {
  const slots = PACE_SLOTS[prefs.pace];
  const scored = city.attractions
    .map(a => ({ a, score: (prefs.interests.includes(a.category) ? 100 : 10) + Math.random() * 5 }))
    .sort((x, y) => y.score - x.score);

  const needed = Math.min(scored.length, numDays * slots);
  const selected = scored.slice(0, needed).map(s => s.a);

  const buckets = Array.from({ length: numDays }, () => []);
  selected.forEach((a, i) => buckets[i % numDays].push(a));

  const rest = city.restaurants;
  const days = buckets.map((attrs, idx) => ({
    dayNumber: idx + 1,
    items: scheduleDay(orderByTimeAndProximity(attrs), rest[(idx * 2) % rest.length], rest[(idx * 2 + 1) % rest.length]),
  }));

  return { cityId: city.id, cityName: city.name, durationLabel, days };
}

function orderByTimeAndProximity(attrs) {
  const byTime = [...attrs].sort((a, b) => TIME_ORDER[a.timeHint || 'any'] - TIME_ORDER[b.timeHint || 'any']);
  if (byTime.length <= 2) return byTime;
  const result = [byTime[0]];
  const rest = byTime.slice(1);
  while (rest.length) {
    const last = result[result.length - 1];
    let ni = 0, nd = Infinity;
    rest.forEach((p, i) => { const d = distance(last, p); if (d < nd) { nd = d; ni = i; } });
    result.push(rest.splice(ni, 1)[0]);
  }
  return result;
}

function attractionItem(a, start, end) {
  return { itemId: newUid(), kind: 'attraction', refId: a.id, name: a.name, category: a.category,
    description: a.description, lat: a.lat, lng: a.lng, startTime: formatTime(start), endTime: formatTime(end) };
}
function mealItem(r, mealName, start, end) {
  return { itemId: newUid(), kind: 'meal', refId: r.id, name: r.name, mealName,
    cuisine: r.cuisine, rating: r.rating, description: r.note, lat: r.lat, lng: r.lng,
    startTime: formatTime(start), endTime: formatTime(end) };
}

function scheduleDay(attrs, lunch, dinner) {
  const items = [];
  const evening = attrs.filter(a => a.timeHint === 'evening');
  const dayAttrs = attrs.filter(a => a.timeHint !== 'evening');
  const mid = Math.ceil(dayAttrs.length / 2);
  const morning = dayAttrs.slice(0, mid);
  const afternoon = dayAttrs.slice(mid);

  let cursor = 9;
  morning.forEach((a, i) => { if (i > 0) cursor += 0.5; const s = cursor; cursor += a.durationHours; items.push(attractionItem(a, s, cursor)); });

  // 점심 (12시 이후)
  cursor = Math.max(cursor + 0.25, 12);
  { const s = cursor; cursor += 1.5; items.push(mealItem(lunch, '점심', s, cursor)); }

  afternoon.forEach(a => { cursor += 0.5; const s = cursor; cursor += a.durationHours; items.push(attractionItem(a, s, cursor)); });

  // 저녁 (18시 이후)
  cursor = Math.max(cursor + 0.25, 18);
  { const s = cursor; cursor += 1.5; items.push(mealItem(dinner, '저녁', s, cursor)); }

  evening.forEach(a => { cursor += 0.5; const s = cursor; cursor += a.durationHours; items.push(attractionItem(a, s, cursor)); });

  return items;
}

// ===== 상태 & DOM =====
let currentPlan = null;
let currentCity = null;
let selectedItemId = null;
let activeDay = 1; // 현재 보고 있는 날짜 탭

const $ = (id) => document.getElementById(id);
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

// ===== 구글 지도 =====
function mapEmbedUrl(item) {
  if (item && item.lat && item.lng) return `https://www.google.com/maps?q=${item.lat},${item.lng}&z=15&hl=ko&output=embed`;
  const q = encodeURIComponent(currentCity.name + ' ' + (item ? item.name : ''));
  return `https://www.google.com/maps?q=${q}&z=14&hl=ko&output=embed`;
}
function cityMapUrl() {
  return `https://www.google.com/maps?q=${currentCity.center.lat},${currentCity.center.lng}&z=12&hl=ko&output=embed`;
}
function externalMapUrl(item) {
  const q = (item.lat && item.lng) ? `${item.lat},${item.lng}` : encodeURIComponent(currentCity.name + ' ' + item.name);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}
function reviewUrl(item) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentCity.name + ' ' + item.name)}`;
}

// ===== 폼 초기화 =====
function placeholderOption() {
  const o = document.createElement('option');
  o.value = ''; o.textContent = '선택'; o.selected = true; o.disabled = false;
  return o;
}

function initForm() {
  const citySel = $('citySelect');
  citySel.appendChild(placeholderOption());
  CITIES.forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = `${c.name} (${c.country})`; citySel.appendChild(o); });

  const durSel = $('durationSelect');
  durSel.appendChild(placeholderOption());
  DURATIONS.forEach(d => { const o = document.createElement('option'); o.value = String(d.days); o.textContent = d.label; durSel.appendChild(o); });

  const paceSel = $('paceSelect');
  paceSel.appendChild(placeholderOption());
  Object.keys(PACE_LABELS).forEach(p => { const o = document.createElement('option'); o.value = p; o.textContent = PACE_LABELS[p]; paceSel.appendChild(o); });

  renderChips([]);

  $('prefForm').addEventListener('submit', onSubmit);
  $('resetBtn').addEventListener('click', onReset);
  $('shareBtn').addEventListener('click', onShare);
  $('saveCloudBtn').addEventListener('click', onSaveCloud);

  // 공유 시트 버튼
  $('ss-device').addEventListener('click', () => {
    if (navigator.share) navigator.share({ title: '여행 일정', text: '내 여행 일정을 확인해보세요', url: shareUrl }).catch(() => {});
    closeShareSheet();
  });
  $('ss-email').addEventListener('click', () => {
    location.href = 'mailto:?subject=' + encodeURIComponent('여행 일정 공유') +
      '&body=' + encodeURIComponent('내 여행 일정을 확인해보세요:\n' + shareUrl);
    closeShareSheet();
  });
  $('ss-copy').addEventListener('click', () => { copyText(shareUrl); showToast('링크가 복사되었습니다'); closeShareSheet(); });
  $('ss-close').addEventListener('click', closeShareSheet);
  $('shareSheet').addEventListener('click', (e) => { if (e.target.id === 'shareSheet') closeShareSheet(); });

  handleSharedLoad();
}

function renderChips(active) {
  const chips = $('interestChips');
  chips.innerHTML = '';
  Object.keys(INTEREST_LABELS).forEach(key => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (active.includes(key) ? ' active' : '');
    b.textContent = INTEREST_LABELS[key];
    b.dataset.key = key;
    b.addEventListener('click', () => b.classList.toggle('active'));
    chips.appendChild(b);
  });
}

function onSubmit(e) {
  e.preventDefault();
  const interests = [...document.querySelectorAll('#interestChips .chip.active')].map(c => c.dataset.key);
  const cityId = $('citySelect').value;
  const durVal = $('durationSelect').value;
  const pace = $('paceSelect').value;

  // 미선택 항목 검사 -> 알럿 안내
  const missing = [];
  if (!cityId) missing.push('여행 도시');
  if (!durVal) missing.push('여행 기간');
  if (interests.length === 0) missing.push('여행 성향(관심사)');
  if (!pace) missing.push('여행 페이스');
  if (missing.length) {
    alert('다음 항목을 선택해 주세요:\n\n· ' + missing.join('\n· '));
    return;
  }
  $('formError').style.display = 'none';

  const durSel = $('durationSelect');
  const numDays = Number(durVal);
  const durationLabel = durSel.options[durSel.selectedIndex].textContent;
  const prefs = { interests, pace };

  currentCity = getCityById(cityId);
  currentPlan = generateItinerary(currentCity, prefs, numDays, durationLabel);
  selectedItemId = null;
  activeDay = 1;
  exitSharedMode();

  $('placeholder').style.display = 'none';
  $('planArea').style.display = 'block';
  renderItinerary();
  $('mapFrame').src = cityMapUrl();
}

function onReset() {
  currentPlan = null; currentCity = null; selectedItemId = null;
  $('citySelect').selectedIndex = 0;
  $('durationSelect').selectedIndex = 0;
  $('paceSelect').selectedIndex = 0;
  renderChips([]);
  $('formError').style.display = 'none';
  $('planArea').style.display = 'none';
  $('placeholder').style.display = 'block';
  $('mapFrame').src = 'about:blank';
  exitSharedMode();
}

// ===== 일정 렌더링 =====
function renderItinerary() {
  const el = $('itinerary');
  const days = currentPlan.days;
  const multiDay = days.length > 1;
  if (activeDay < 1 || activeDay > days.length) activeDay = 1;

  let html = `<h2>${escapeHtml(currentPlan.cityName)} 여행 일정 <span class="days-count">${escapeHtml(currentPlan.durationLabel)}</span></h2>`;

  // 날짜 탭 (당일치기는 미노출)
  if (multiDay) {
    html += '<div class="day-tabs">';
    days.forEach(day => {
      html += `<button type="button" class="day-tab${day.dayNumber === activeDay ? ' active' : ''}" data-tab="${day.dayNumber}">Day ${day.dayNumber}</button>`;
    });
    html += '</div>';
  }

  const visibleDays = multiDay ? days.filter(d => d.dayNumber === activeDay) : days;
  visibleDays.forEach(day => {
    html += `<section class="day-block" data-day="${day.dayNumber}">
      <div class="day-head">
        ${multiDay ? `<h3>Day ${day.dayNumber}</h3>` : '<span></span>'}
        <button type="button" class="add-btn" data-addday="${day.dayNumber}">+ 일정 추가</button>
      </div>`;

    html += `<div class="add-form" data-form="${day.dayNumber}">
        <div class="row">
          <input type="text" data-f="name" placeholder="장소/일정 이름" />
          <select data-f="cat">
            ${Object.keys(INTEREST_LABELS).map(k => `<option value="${k}">${INTEREST_LABELS[k]}</option>`).join('')}
          </select>
        </div>
        <div class="row">
          <input type="time" data-f="start" value="10:00" />
          <input type="time" data-f="end" value="11:00" />
        </div>
        <input type="text" data-f="desc" placeholder="메모/설명 (선택)" />
        <input type="url" data-f="link" placeholder="구글 지도/리뷰 링크 (선택)" />
        <div class="actions">
          <button type="button" class="save" data-saveday="${day.dayNumber}">추가</button>
          <button type="button" class="cancel" data-cancelday="${day.dayNumber}">취소</button>
        </div>
      </div>`;

    if (day.items.length === 0) {
      html += `<p class="desc">추천 장소가 없습니다. '일정 추가'로 직접 넣어보세요.</p>`;
    } else {
      day.items.forEach(item => { html += cardHtml(item); });
    }
    html += `</section>`;
  });

  el.innerHTML = html;
  wireItineraryEvents(el);
}

function cardHtml(item) {
  const isMeal = item.kind === 'meal';
  const catLabel = isMeal ? `🍽 ${escapeHtml(item.mealName)} · ${escapeHtml(item.cuisine)}` : (INTEREST_LABELS[item.category] || '내 일정');
  const ratingHtml = (isMeal && item.rating) ? `<span class="rating">★ ${item.rating}</span>` : '';
  // 추천 장소/맛집은 구글 검색 링크, 직접 추가한 일정은 입력한 링크가 있을 때만 노출
  const linkUrl = item.kind === 'custom' ? (item.link || '') : reviewUrl(item);
  const linksHtml = linkUrl
    ? `<div class="card-links"><a href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener">⭐ 구글 리뷰·평점 보기</a></div>`
    : '';
  return `
    <div class="place-card${isMeal ? ' meal' : ''}${selectedItemId === item.itemId ? ' selected' : ''}" data-item="${item.itemId}">
      <button type="button" class="del-btn" data-del="${item.itemId}" title="삭제">×</button>
      <div class="place-head">
        <span class="time">${escapeHtml(item.startTime)} ~ ${escapeHtml(item.endTime)}</span>
        <span class="cat${isMeal ? ' meal-cat' : ''}">${catLabel} ${ratingHtml}</span>
      </div>
      <h4>${escapeHtml(item.name)}</h4>
      <p class="desc">${escapeHtml(item.description || '')}</p>
      ${linksHtml}
      <div class="memo-wrap">
        <textarea data-memo="${item.refId || item.itemId}" placeholder="메모 (예: 예약 필요, 근처 맛집 등)">${escapeHtml(getMemo(item.refId || item.itemId))}</textarea>
        <span class="saved-tag" data-tag="${item.refId || item.itemId}" style="display:none">저장됨 ✓</span>
      </div>
    </div>`;
}

function findItem(itemId) {
  for (const day of currentPlan.days) {
    const it = day.items.find(i => i.itemId === itemId);
    if (it) return it;
  }
  return null;
}

function wireItineraryEvents(el) {
  // 날짜 탭 전환
  el.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
    activeDay = Number(btn.dataset.tab);
    renderItinerary();
  }));

  // 카드 영역 전체 클릭 -> 지도 이동 (입력칸/버튼/링크 클릭은 제외)
  el.querySelectorAll('.place-card').forEach(card => {
    const id = card.dataset.item;
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button, textarea, input, select')) return;
      focusItem(id);
    });
  });

  // 삭제
  el.querySelectorAll('[data-del]').forEach(btn => btn.addEventListener('click', () => deleteItem(btn.dataset.del)));

  // 일정 추가 폼 토글
  el.querySelectorAll('[data-addday]').forEach(btn => btn.addEventListener('click', () => {
    const form = el.querySelector(`.add-form[data-form="${btn.dataset.addday}"]`);
    form.classList.toggle('open');
  }));
  el.querySelectorAll('[data-cancelday]').forEach(btn => btn.addEventListener('click', () => {
    el.querySelector(`.add-form[data-form="${btn.dataset.cancelday}"]`).classList.remove('open');
  }));
  el.querySelectorAll('[data-saveday]').forEach(btn => btn.addEventListener('click', () => addCustomItem(btn.dataset.saveday, el)));

  // 메모 자동 저장
  el.querySelectorAll('textarea[data-memo]').forEach(ta => {
    let timer;
    ta.addEventListener('input', () => {
      clearTimeout(timer);
      const id = ta.dataset.memo;
      timer = setTimeout(() => {
        saveMemo(id, ta.value);
        const tag = el.querySelector(`[data-tag="${id}"]`);
        if (tag) { tag.style.display = 'inline'; setTimeout(() => tag.style.display = 'none', 1500); }
      }, 600);
    });
  });
}

function focusItem(itemId) {
  selectedItemId = itemId;
  const item = findItem(itemId);
  if (item) $('mapFrame').src = mapEmbedUrl(item);
  document.querySelectorAll('.place-card').forEach(c => c.classList.toggle('selected', c.dataset.item === itemId));
}

function deleteItem(itemId) {
  if (!confirm('일정을 삭제하시겠습니까?')) return;
  currentPlan.days.forEach(day => { day.items = day.items.filter(i => i.itemId !== itemId); });
  if (selectedItemId === itemId) selectedItemId = null;
  renderItinerary();
}

function addCustomItem(dayNumber, el) {
  const form = el.querySelector(`.add-form[data-form="${dayNumber}"]`);
  const name = form.querySelector('[data-f="name"]').value.trim();
  if (!name) { form.querySelector('[data-f="name"]').focus(); return; }
  const cat = form.querySelector('[data-f="cat"]').value;
  const start = form.querySelector('[data-f="start"]').value || '';
  const end = form.querySelector('[data-f="end"]').value || '';
  const desc = form.querySelector('[data-f="desc"]').value.trim();
  const link = form.querySelector('[data-f="link"]').value.trim();

  const day = currentPlan.days.find(d => String(d.dayNumber) === String(dayNumber));
  const item = { itemId: newUid(), kind: 'custom', refId: null, name, category: cat,
    description: desc, link: link, lat: null, lng: null, startTime: start, endTime: end };

  // 시작 시간 순으로 정렬 삽입
  day.items.push(item);
  day.items.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  renderItinerary();
}

// ===== 공유 & 저장 =====

// [구글 스프레드시트 연동] 아래 url 에 Apps Script 웹앱 주소(...exec)를 넣으면
// 실시간 DB 방식으로 동작합니다. 비워두면 링크에 데이터를 담는 방식으로 동작합니다.
const CLOUD = { url: 'https://script.google.com/macros/s/AKfycbxSZz6N3u2IZvci_baaPDQq_J4SMf0gdvanehayAoMPWSfSqpR0-BT0k4GJY30rI322/exec' };
function cloudEnabled() { return !!CLOUD.url; }

let sharedMode = false;    // 공유 링크로 열람 중인지
let sharedTripId = null;   // 클라우드 저장 id

// 유니코드 안전 base64 (URL 안전 문자)
function encodeData(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function decodeData(str) {
  let s = str.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return JSON.parse(decodeURIComponent(escape(atob(s))));
}

// 현재 일정 + 메모를 하나의 payload 로 묶기
function buildPayload() {
  const memos = {};
  currentPlan.days.forEach(day => day.items.forEach(it => {
    const key = it.refId || it.itemId;
    const m = getMemo(key);
    if (m) memos[key] = m;
  }));
  return {
    v: 2, cityId: currentPlan.cityId, cityName: currentPlan.cityName,
    durationLabel: currentPlan.durationLabel, days: currentPlan.days, memos,
  };
}

// payload -> 화면에 로드
function loadPlan(payload, opts) {
  opts = opts || {};
  currentCity = getCityById(payload.cityId) || { name: payload.cityName, center: { lat: 0, lng: 0 } };
  currentPlan = {
    cityId: payload.cityId, cityName: payload.cityName,
    durationLabel: payload.durationLabel, days: payload.days || [],
  };
  currentPlan.days.forEach(d => d.items.forEach(it => { if (!it.itemId) it.itemId = newUid(); }));

  // 공유된 메모를 로컬에 병합 -> 화면에 표시 & 이후 수정 가능
  if (payload.memos) {
    const all = readMemos();
    Object.assign(all, payload.memos);
    localStorage.setItem(MEMO_KEY, JSON.stringify(all));
  }

  selectedItemId = null;
  activeDay = 1;
  $('placeholder').style.display = 'none';
  $('planArea').style.display = 'block';
  renderItinerary();
  $('mapFrame').src = cityMapUrl();

  if (opts.shared) enterSharedMode(opts.tripId);
  else exitSharedMode();
}

function enterSharedMode(tripId) {
  sharedMode = true; sharedTripId = tripId || null;
  const banner = $('banner');
  banner.style.display = 'flex';
  banner.innerHTML = '<span>🔗 공유된 일정을 보고 있어요. 장소를 추가·삭제하거나 메모를 남길 수 있습니다.</span>';
  $('saveCloudBtn').style.display = (cloudEnabled() && sharedTripId) ? 'inline-flex' : 'none';
  // 공유 화면에서는 일정 자동 생성(사이드바) 영역을 숨기고 추가·수정만 허용
  $('sidebar').style.display = 'none';
  document.querySelector('.layout').style.gridTemplateColumns = '1fr';
}
function exitSharedMode() {
  sharedMode = false; sharedTripId = null;
  $('banner').style.display = 'none';
  $('saveCloudBtn').style.display = 'none';
  $('sidebar').style.display = '';
  document.querySelector('.layout').style.gridTemplateColumns = '';
}

// [기능3] 링크 공유하기
let shareUrl = '';

async function onShare() {
  if (!currentPlan) return;
  const base = location.href.split('#')[0].split('?')[0];
  let url;

  if (cloudEnabled()) {
    showToast('저장 중...');
    try {
      const id = await saveToCloud(buildPayload(), sharedTripId);
      sharedTripId = id;
      url = base + '?trip=' + id;
      $('saveCloudBtn').style.display = 'inline-flex';
    } catch (err) {
      showToast('저장 실패: ' + err.message);
      return;
    }
  } else {
    url = base + '#plan=' + encodeData(buildPayload());
  }

  await copyText(url);
  showToast('링크가 복사되었습니다');
  openShareSheet(url);
}

// 공유 시트 (기기 공유 / 이메일 / 복사)
function openShareSheet(url) {
  shareUrl = url;
  $('ss-device').style.display = navigator.share ? 'block' : 'none';
  $('shareSheet').style.display = 'flex';
}
function closeShareSheet() { $('shareSheet').style.display = 'none'; }

// 토스트 팝업
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

// 클립보드 복사 (file:// 등 비보안 컨텍스트 대비 폴백 포함)
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.focus(); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

// 변경사항 저장 (클라우드)
async function onSaveCloud() {
  if (!cloudEnabled() || !currentPlan) return;
  showToast('저장 중...');
  try {
    sharedTripId = await saveToCloud(buildPayload(), sharedTripId);
    showToast('변경사항이 저장되었습니다');
  } catch (err) {
    showToast('저장 실패: ' + err.message);
  }
}

// 페이지 로드시 공유 링크 처리
function handleSharedLoad() {
  const tripId = new URLSearchParams(location.search).get('trip');
  const hash = location.hash.indexOf('#plan=') === 0 ? location.hash.slice(6) : '';

  if (tripId && cloudEnabled()) {
    loadFromCloud(tripId)
      .then(data => loadPlan(data, { shared: true, tripId }))
      .catch(err => alert('공유 일정을 불러오지 못했습니다: ' + err.message));
  } else if (hash) {
    try { loadPlan(decodeData(hash), { shared: true }); }
    catch (e) { alert('공유 링크가 올바르지 않습니다.'); }
  }
}

// ===== 구글 스프레드시트(Apps Script) 통신 =====
async function saveToCloud(payload, id) {
  const body = JSON.stringify({ action: 'save', id: id || '', data: payload });
  const res = await fetch(CLOUD.url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // 프리플라이트 회피
    body,
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || '알 수 없는 오류');
  return json.id;
}
async function loadFromCloud(id) {
  const res = await fetch(CLOUD.url + '?id=' + encodeURIComponent(id));
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || '없는 일정');
  return json.data;
}

// 시작
initForm();
