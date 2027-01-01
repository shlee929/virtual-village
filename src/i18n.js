// UI strings. Learners are Tharu-speaking Grade 2 children learning Nepali (MTB-MLE).
// UI languages: Nepali (school language, teachers), English (partners), Korean (research team).
// Tharu, the children's mother tongue, is carried by the content (every word card, hint and
// recorded voice: see tools/content.json). A Tharu UI can be added as I18N.thr once a Tharu
// speaker has written it; until then it is left out rather than guessed. Missing keys fall back to Nepali.

export const UI_LANGS = [
  { id: 'ne', label: 'नेपाली', short: 'ने' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'ko', label: '한국어', short: '한' },
];

// Shown text is kept to a minimum (children read little; pictures, dots and the guide's voice lead).
// Many keys below are only screen-reader labels (aria-label).
export const I18N = {
  ne: {
    stageN: (n) => `स्टेज ${n}`,
    notStarted: 'सुरु भएको छैन', inProgress: (a, b) => `${a}/${b} भेटियो`, done: 'सकियो',
    startStage: 'सुरु', reset: 'सुरुदेखि', passport: 'गाउँ राहदानी',
    offlineSave: 'इन्टरनेट बिना चलाउन ३D सुरक्षित गर', offlineSaving: '३D सुरक्षित हुँदैछ', offlineReady: 'इन्टरनेट बिना पनि चल्छ', offlineRetry: 'रोकियो। फेरि थिच',
    offlineCore: 'आधारभूत फाइल सुरक्षित हुँदैछ', offlineCoreDone: 'आधारभूत फाइल सुरक्षित भयो: इन्टरनेट बिना पनि चल्छ। ३D पनि यही बटनले सुरक्षित गर', offlineCoreRetry: 'आधारभूत फाइल पूरा भएन। इन्टरनेटमा जोडेर थिच',
    offlineNoSupport: 'यो ब्राउजरमा अफलाइन सुरक्षित हुँदैन। Chrome वा Safari मा खोल',
    liteMode: 'लाइट मोड: ३६०° फोटो मात्र', liteOn: 'लाइट मोड खुल्यो: ३६०° फोटो मात्र', liteOff: 'लाइट मोड बन्द भयो: ३D देखिन्छ',
    aboutLink: 'स्रोत र प्रयोगका सर्त · अनुमति बिना पुनः वितरण नगर्नुहोस्', aboutTitle: 'स्रोत र प्रयोगका सर्त',
    aboutSource: 'यो एप नेपाल भर्चुअल गाउँ परियोजना टोलीले बनाएको हो। आधिकारिक संस्करण यहाँ मात्र छ:',
    aboutAllowed: 'शिक्षक र विद्यार्थीले कक्षामा निःशुल्क चलाउन र अफलाइन प्रयोगका लागि सुरक्षित गर्न सक्छन्।',
    aboutForbidden: 'टोलीको अनुमति बिना यो एप वा यसका फोटो, ३D मोडेल, चित्र र आवाज प्रतिलिपि, परिवर्तन, बिक्री वा पुनः वितरण गर्न पाइँदैन।',
    aboutThird: 'PlayCanvas, Lucide आइकन, Mukta र Noto Sans KR फन्ट तिनका निर्माताका हुन् र तिनकै लाइसेन्स लागू हुन्छ।',
    resetConfirm: 'सबै छाप र भेटिएका शब्द मेटिन्छन्। सुरुदेखि गर्ने?',
    home: 'स्टेज छान्ने ठाउँ', langLabel: 'भाषा',
    prevSpot: 'अघिल्लो ठाउँ', nextSpot: 'अर्को ठाउँ', walk: (d) => ({ f: 'अगाडि', b: 'पछाडि', l: 'देब्रे', r: 'दाहिने' })[d],
    listen: 'सुन', hint: 'सङ्केत', other: 'अर्को शब्द', play: 'खेलौँ',
    ok: 'हुन्छ', close: 'बन्द गर',
    fact: { baby: 'बच्चा', food: 'खाना', home: 'घर', sound: 'आवाज', move: 'चाल', group: 'खानाको समूह', unit: 'नापतौल', days: 'बार', posture: 'आसन', water: 'पानी', clay: 'माटो', carry: 'बोक्ने' },
    actRight: 'ठीक छ!', actWrong: 'फेरि प्रयास गर!', actDone: 'स्याबास!', next: 'अर्को',
    getStamp: 'छाप लिऊ',
    plantSeed: 'बिउ रोप', water: 'पानी हाल', countDone: 'गनेँ!',
    needN: (n) => `${n} वटा चाहिन्छ`,
    totalQ: 'डालोमा जम्मा कति थोक छ?',
    stampGot: (name) => `"${name}" को छाप पायौ!`, allDone: 'सबै स्टेज सकियो!',
    backToStages: 'स्टेजहरू',
    loading: 'खुल्दैछ…',
    noVoice: (lang) => `${lang} आवाज छैन`,
    findPerson: 'यी मानिसलाई खोज', findThing: 'यो सामान खोज', howTapThing: 'चम्किलो चित्र थिच', howWhyThing: 'सबै सके छाप', toolFirst: 'पहिले सामान छान',
    findSeen: 'भिडियोमा देखेको मानिस गाउँमा खोज', help: 'फेरि हेर',
    howDrag: 'तानेर हेर', howWalk: 'हिँड', howTap: 'चम्किलो मानिस थिच', howWhy: 'सबैलाई भेटे छाप', tapToGo: 'थिच',
    saySentence: 'वाक्य सुन', culture: 'संस्कृति हेर', videoSoon: 'भिडियो छिट्टै आउँछ', back: 'फर्क', turnThere: 'त्यतातिर फर्क',
    mapLabel: 'नक्सा', unknownSpot: 'के होला? छोएर हेर',
    thrLabel: 'थारु', neLabel: 'नेपाली', enLabel: 'English',
  },
  en: {
    stageN: (n) => `Stage ${n}`,
    notStarted: 'Not started', inProgress: (a, b) => `${a}/${b} found`, done: 'Done',
    startStage: 'Start', reset: 'Start over', passport: 'Village Passport',
    offlineSave: 'Save the 3D village for offline use', offlineSaving: 'Saving the 3D village', offlineReady: 'Ready to use offline', offlineRetry: 'Saving stopped. Tap to try again',
    offlineCore: 'Saving the basic files', offlineCoreDone: 'Basic files saved: works offline. Tap this button to save the 3D too', offlineCoreRetry: 'Basic files not complete. Connect to the internet and tap',
    offlineNoSupport: 'This browser cannot save for offline use. Open the page in Chrome or Safari',
    liteMode: 'Lite Mode: 360° photos only', liteOn: 'Lite Mode on: 360° photos only', liteOff: 'Lite Mode off: 3D is back',
    aboutLink: 'Source and terms of use · No unauthorized redistribution', aboutTitle: 'Source and terms of use',
    aboutSource: 'Made by the Nepal Virtual Village project team. The only official version is here:',
    aboutAllowed: 'Teachers and students may use this app in class for free, and save it for offline use.',
    aboutForbidden: 'Do not copy, change, sell or redistribute this app or its photos, 3D models, drawings and recordings without the team’s permission.',
    aboutThird: 'PlayCanvas, the Lucide icons and the Mukta and Noto Sans KR fonts belong to their makers and keep their own licences.',
    resetConfirm: 'This clears all stamps and found words. Start over?',
    home: 'Stage select', langLabel: 'Language',
    prevSpot: 'Previous spot', nextSpot: 'Next spot', walk: (d) => ({ f: 'Forward', b: 'Back', l: 'Left', r: 'Right' })[d],
    listen: 'Listen', hint: 'Hint', other: 'Another word', play: 'Play',
    ok: 'OK', close: 'Close',
    fact: { baby: 'Baby', food: 'Food', home: 'Home', sound: 'Sound', move: 'Moves', group: 'Food group', unit: 'Unit', days: 'Days', posture: 'Posture', water: 'Water', clay: 'Clay', carry: 'Carry' },
    actRight: 'Correct!', actWrong: 'Try again!', actDone: 'Great job!', next: 'Next',
    getStamp: 'Get the stamp',
    plantSeed: 'Plant the seed', water: 'Water it', countDone: 'Done!',
    needN: (n) => `We need ${n}`,
    totalQ: 'How many things are in the basket?',
    stampGot: (name) => `You got the "${name}" stamp!`, allDone: 'All stages done!',
    backToStages: 'Stages',
    loading: 'Loading…',
    noVoice: (lang) => `No ${lang} voice in this browser`,
    findPerson: 'Find this person', findThing: 'Find this', howTapThing: 'Tap a glowing picture', howWhyThing: 'Finish everything, get a stamp', toolFirst: 'Pick the tool first',
    findSeen: 'Find the person from the video in the village', help: 'How to play',
    howDrag: 'Drag to look', howWalk: 'Walk', howTap: 'Tap a glowing person', howWhy: 'Meet everyone, get a stamp', tapToGo: 'Tap',
    saySentence: 'Hear the sentence', culture: 'See the culture', videoSoon: 'Video coming soon', back: 'Back', turnThere: 'Turn that way',
    mapLabel: 'Map', unknownSpot: 'What is it? Tap to see',
    thrLabel: 'Tharu', neLabel: 'Nepali', enLabel: 'English',
  },
  ko: {
    stageN: (n) => `스테이지 ${n}`,
    notStarted: '시작 전', inProgress: (a, b) => `${a}/${b} 찾음`, done: '완료',
    startStage: '시작', reset: '처음부터', passport: '마을 여권',
    offlineSave: '인터넷 없이 쓰도록 3D 저장', offlineSaving: '3D 저장 중', offlineReady: '인터넷 없이도 쓸 수 있어요', offlineRetry: '저장이 멈췄어요. 눌러서 다시 시도',
    offlineCore: '기본 파일 저장 중', offlineCoreDone: '기본 파일 저장 완료: 인터넷 없이 쓸 수 있어요. 3D도 이 버튼으로 저장하세요', offlineCoreRetry: '기본 파일 저장이 끝나지 않았어요. 인터넷에 연결하고 눌러 주세요',
    offlineNoSupport: '이 브라우저에서는 오프라인 저장이 안 돼요. Chrome이나 Safari로 열어 주세요',
    liteMode: 'Lite Mode: 360° 사진만 보기', liteOn: 'Lite Mode 켜짐: 360° 사진만 보여요', liteOff: 'Lite Mode 꺼짐: 3D로 보여요',
    aboutLink: '출처 및 이용 조건 · 무단 재배포 금지', aboutTitle: '출처 및 이용 조건',
    aboutSource: '네팔 버추얼 빌리지 프로젝트 팀이 만들었어요. 공식 버전은 아래 주소에만 있어요:',
    aboutAllowed: '교사와 학생은 수업에서 무료로 사용하고, 오프라인용으로 저장할 수 있어요.',
    aboutForbidden: '팀의 허락 없이 이 앱과 앱에 담긴 사진, 3D 모델, 그림, 녹음 파일을 복제, 수정, 판매하거나 재배포할 수 없습니다.',
    aboutThird: 'PlayCanvas, Lucide 아이콘, Mukta와 Noto Sans KR 글꼴의 권리는 각 제작자에게 있으며 각각의 라이선스를 따릅니다.',
    resetConfirm: '모은 도장과 찾은 낱말이 모두 지워져요. 처음부터 할까요?',
    home: '스테이지 선택', langLabel: '언어',
    prevSpot: '이전 지점', nextSpot: '다음 지점', walk: (d) => ({ f: '앞으로', b: '뒤로', l: '왼쪽', r: '오른쪽' })[d],
    listen: '듣기', hint: '힌트', other: '다른 낱말', play: '놀이 시작',
    ok: '좋아요', close: '닫기',
    fact: { baby: '새끼', food: '먹이·음식', home: '사는 곳', sound: '소리', move: '움직임', group: '음식 분류', unit: '단위', days: '요일', posture: '자세', water: '물', clay: '흙', carry: '나르기' },
    actRight: '맞았어요!', actWrong: '다시 해 봐요!', actDone: '잘했어요!', next: '다음',
    getStamp: '도장 받기',
    plantSeed: '씨앗 심기', water: '물 주기', countDone: '다 셌어요',
    needN: (n) => `${n}개가 필요해요`,
    totalQ: '바구니에 모두 몇 개 있을까요?',
    stampGot: (name) => `‘${name}’ 도장을 받았어요!`, allDone: '모든 스테이지를 마쳤어요!',
    backToStages: '스테이지',
    loading: '불러오는 중…',
    noVoice: (lang) => `이 브라우저에는 ${lang} 음성이 없어요`,
    findPerson: '이 사람을 찾아요', findThing: '이것을 찾아요', howTapThing: '빛나는 그림을 눌러요', howWhyThing: '모두 끝내면 도장', toolFirst: '먼저 도구를 골라요',
    findSeen: '영상에서 본 사람을 마을에서 찾아봐요', help: '안내 다시 보기',
    howDrag: '끌어서 둘러봐요', howWalk: '걸어요', howTap: '빛나는 사람을 눌러요', howWhy: '모두 만나면 도장', tapToGo: '톡 눌러요',
    saySentence: '예문 듣기', culture: '문화 보기', videoSoon: '영상 준비 중', back: '돌아가기', turnThere: '그쪽으로 돌기',
    mapLabel: '지도', unknownSpot: '무엇일까요? 눌러 봐요',
    thrLabel: '타루어', neLabel: '네팔어', enLabel: '영어',
  },
};

const pickDefault = () => {
  try {
    const saved = localStorage.getItem('vv.lang');
    if (saved && I18N[saved]) return saved;
  } catch { /* storage blocked */ }
  return /^ko/i.test(navigator.language || '') ? 'ko' : 'ne';
};
let lang = pickDefault();
export const getLang = () => lang;
export const setLangValue = (l) => {
  if (!I18N[l]) return;
  lang = l;
  try { localStorage.setItem('vv.lang', l); } catch { /* ignore */ }
};
export const t = (k, ...a) => { const v = I18N[lang][k] ?? I18N.ne[k]; return typeof v === 'function' ? v(...a) : v; };
// localized content object {ne, en, ko, thr?}
export const L = (obj) => (obj ? obj[lang] ?? obj.ne ?? obj.en ?? obj.ko ?? '' : '');
export const toDeva = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);
// Nepali number words 0-50 (counting game)
export const NE_NUM = ['शून्य', 'एक', 'दुई', 'तीन', 'चार', 'पाँच', 'छ', 'सात', 'आठ', 'नौ', 'दस',
  'एघार', 'बाह्र', 'तेह्र', 'चौध', 'पन्ध्र', 'सोह्र', 'सत्र', 'अठार', 'उन्नाइस', 'बीस',
  'एक्काइस', 'बाइस', 'तेइस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताइस', 'अट्ठाइस', 'उनन्तीस', 'तीस',
  'एकतीस', 'बत्तीस', 'तेत्तीस', 'चौँतीस', 'पैँतीस', 'छत्तीस', 'सैँतीस', 'अठतीस', 'उनन्चालीस', 'चालीस',
  'एकचालीस', 'बयालीस', 'त्रिचालीस', 'चवालीस', 'पैँतालीस', 'छयालीस', 'सतचालीस', 'अठचालीस', 'उनन्पचास', 'पचास'];
