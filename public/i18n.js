/* 다국어 + 나라별 음식 팩 자동 선택
 * 언어: 기기 언어(navigator.languages) → ko / ja / en
 * 나라: 기기 지역(ko-KR의 KR 등) → 없으면 시간대(Asia/Seoul, Asia/Tokyo) → 없으면 언어로 추정
 * 정식 앱에서는 iOS Locale.current.region / Android Locale.getDefault().country 값을 쓰면 더 정확합니다. */
(function () {
  const STR = {
    ko: {
      title: 'Recipop', sub: '채우고, 지우고, 요리하자!', best: '최고 기록 {n}', day: '{n}일차', playDay: '{n}일차 요리', contDay: '{n}일차 이어하기', endless: '무한 모드', book: '레시피북',
      shop: '상점', bannerAd: '<b>배너 광고 자리</b> · 실제 앱에서는 AdMob 배너', removeAds: '광고 제거',
      lvSub: '오늘의 추천 요리를 모두 완성하세요', goal: '추천 요리 <b>{n}</b>개 완성', iceNote: '성에 낀 칸이 있어요 · 두 번 지워야 녹아요',
      itemH: '시작 전 아이템 · 눌러서 고르기', itemNudge: '눌러서 아이템을 골라 보세요', ipTag: '적용 중', tpItT: '아이템도 쓸 수 있어요', tpItD: '하루를 시작하기 전에 아이템을 골라 쓸 수 있어요. 어려우면 꼭 써 보세요! 처음에는 1개씩 선물로 드려요.', tpItA: '깨끗한 냉장고: 남은 재료·성에 없이 시작', tpItB: '쉬운 하루: 만들 요리가 1개 줄어요', failItemT: '아이템을 쓰면 더 쉬워져요', failItemHave: '남은 아이템이 있어요. 골라서 다시 도전해 보세요!', failItemBuy: '시작 화면에서 코인으로 아이템을 살 수 있어요.', retryItem: '아이템 쓰고 {n}일 다시',
      bClean: '깨끗한 냉장고', bCleanD: '남은 재료·성에 없이 시작', bReg: '쉬운 하루', bRegD: '완성할 요리 1개 줄이기', have: '{n}개', coinN: '{n}코인', start: '요리 시작',
      guests: '요리', order: '{w} 추천', lastGuest: '마지막 요리예요!', score: '점수',
      saved: '오늘 요리는 저장됐어요. 언제든 이어서 할 수 있어요', tut: '계란·밥 조각을 맨 아래 줄 빈칸에 끌어다 놓아 보세요',
      newRecipe: '새 요리를 배웠어요!', guestPlus: '요리 완성 +1',
      praise: ['좋아요!', '훌륭해요!', '대박!', '미쳤다!!'], combo: '콤보 x{n}', comboL: '콤보', bestMemo: '최고 기록', allClear: '냉장고 텅텅!',
      full: '냉장고가 꽉 찼어요', fullDay: '냉장고 꽉 참 위기!', gameOver: '게임 오버', gotGuests: '<b>{a}/{b}</b>개 요리를 완성했어요 · {c}개만 더!', pts: '<b>{a}</b>점 · 최고 {b}점',
      catHelp: '고양이 룸메이트가 냉장고를 비워 주면 이어서 할 수 있어요', adCont: '광고 보고 이어하기', coinCont: '{n}코인으로 이어하기', giveUp: '포기하기', quit: '끝내기',
      success: '오늘 요리 끝!', next: '{n}일차 요리', home: '홈', double: '광고 보고 코인 2배', starTip3: '완벽한 하루였어요!', starTipC: '이어하기 없이 성공하면 별을 더 받아요', starTip: '더 적은 조각으로 끝내면 별 3개!',
      dayOver: '오늘 요리는 여기까지', retryNote: '괜찮아요! 같은 날을 다시 도전할 수 있어요.', retry: '다시 하기', retryDay: '{n}일차 다시 하기', newBest: '최고 기록 달성!',
      catT: '야식 타임!', catS: '고양이 룸메이트가 냉장고를 털어서 자리가 생겼어요', noCoin: '코인이 부족해요', plusCoin: '코인 +{n}', moreCoin: '코인 +{n} 추가!',
      bookNote: '게임에서 한 번 만든 요리는 실제 레시피가 열려요', all: '전체', madeN: '{n}번 만듦', cookedBadge: '실제로 만듦', cookedMeta: '실제로 만들어 봤어요',
      gameIng: '게임 속 필요 재료', ing: '재료', sauce: '양념', how: '만드는 법', tip: '요리 팁', timer: '타이머 {t}', toCook: '요리 모드로 따라 하기',
      locked: '게임에서 이 요리를 한 번 만들면 실제 레시피가 열려요.', lockedS: '필요한 재료를 한 줄에 모아 보세요.', adPeek: '광고 보고 지금 레시피 보기', bookAll: '셰프 패키지로 전체 레시피 열기 · {p}',
      cookMode: '요리 모드', prepare: '먼저 준비해요', stepN: '{a} / {b} 단계', timerStart: '타이머 시작 {t}', pause: '일시정지 {t}', timeUp: '시간 됐어요!', prev: '이전', cookStart: '요리 시작', nextStep: '다음 단계', done: '완성했어요!',
      cookDone: '{n} 완성!', cookFirst: '실제로 만든 요리 배지와 코인 100개를 받았어요.', cookAgain: '또 만들어 주셨네요. 맛있게 드세요!', enjoy: '맛있게 먹기',
      demo: '테스트 모드 · 실제로 결제되지 않아요. 정식 앱에서는 App Store / Google Play 결제로 연결돼요.', freeCoin: '무료 코인 50', freeCoinD: '광고 보면 받아요 · 오늘 {n}/5', watch: '광고 보기', owned: '보유 중', restore: '구매 복원', restoreNone: '복원할 구매 내역이 없어요 (데모)',
      storeH: 'App Store / Google Play 결제창 (데모)', iap: '앱 내 구입', storeDemo: '테스트 모드라 실제로 결제되지 않고 상품만 지급돼요.', buy: '구매하기', cancel: '취소', processing: '처리 중…',
      adInter: '전면 광고 (데모)', adReward: '보상형 광고 (데모)', adA: '오늘 저녁 뭐 먹지?', adAs: '셰프 패키지로 광고 없이, 모든 레시피를!', adB: '실제 앱에서는 이 자리에', adBs: 'AdMob 광고가 재생돼요', adRewardNote: '끝까지 보면 보상을 받아요', rewardGot: '보상을 받았어요',
      g_chef: '셰프 패키지 지급 완료!', g_noads: '광고가 제거됐어요', g_book: '모든 레시피가 열렸어요', g_item: '아이템을 받았어요',
      stageUp: '새 가게로 이사했어요!', newIng: '새 재료가 들어왔어요. 새 요리를 만들 수 있어요!', ok: '좋아요',
      tbBook: '레시피북을 눌러 보세요! 진짜 요리 방법이 들어 있어요', tbCard: '{n}을 눌러요', tbGo: '요리 시작을 눌러요', tbReady: "재료를 눌러 체크해 보고 '요리 시작'을 눌러요", tbStep: "설명을 읽고 '다음 단계'를 눌러요", tbLast: '마지막이에요! 눌러서 마무리해요', tuPlay: '주황 버튼을 눌러 1일차를 시작해요', tuGo: '시작을 눌러요', tuDrag: '아래 조각을 끌어서 깜빡이는 칸에 놓아 보세요', tutTag: '튜토리얼', tpGoT: '이제 직접 해 봐요!', tpGoD: '깜빡이는 조각을 손가락 표시를 따라 끌어다 놓아 보세요. 한 줄이 바로 채워져요!', tpGoBtn: '알겠어요', tpB1T: '① 한 줄이 완성됐어요', tpB1D: '가로나 세로 한 줄이 가득 차면 그 줄이 사라져요. 같은 재료끼리 맞출 필요는 없어요.', tpB2T: '② 요리가 만들어졌어요', tpB2D: '사라진 줄에 들어 있던 재료로 요리가 만들어져요. 방금은 {a}, {b} 재료로 “{d}” 완성!', tpB3T: '③ 위쪽은 손님의 주문이에요', tpB3D: '주문과 같은 요리를 만들면 목표가 올라가고, 목표를 채우면 그날이 끝나요. 주문과 다른 요리를 만들어도 괜찮아요.', tpB5T: '이제 진짜 요리를 해 볼까요?', tpB5D: '만든 요리는 레시피북에 모여요. 레시피북에서는 진짜 요리 방법이 나와요. 직접 따라 해 봐요!', tutWelT: '1분 튜토리얼', tutWelD: '먼저 조각 놓는 법을 해 보고, 레시피북에서 진짜 요리 모드까지 직접 눌러 볼게요. 끝나면 자유롭게 게임을 즐기시면 돼요!', tutWelGo: '튜토리얼 시작', tutSkip: '이미 알아요 (건너뛰기)', tutDoneT: '요리 완성!', tutDoneD: '한 줄을 가득 채우면 사라지고, 그 줄의 재료로 요리가 만들어져요. 위쪽 주문과 같으면 목표가 올라가고, 달라도 괜찮아요. 놓을 자리가 없으면 그날이 끝나요. 이제 레시피북에서 진짜 요리 방법을 볼까요?', tutDoneGo: '레시피북 열어 보기', tutEndT: '튜토리얼 끝!', tutEndD: '이제부터는 마음껏 게임을 즐겨 보세요. 주문을 채우고, 요리를 모아 레시피북을 채워 보세요!', tutEndGo: '게임 시작', tutStay: '튜토리얼을 먼저 끝내 주세요', tutLine1: '깜빡이는 조각을 끌어다 놓아 한 줄을 채워 보세요!', tutLine2: '위쪽 주문에 꼭 맞출 필요는 없어요. 줄만 깨도 재료가 모여요', tutCookT: '진짜 요리 모드를 체험해 볼까요?', tutCookD: '레시피북의 모든 요리는 이렇게 순서대로 따라 하며 진짜로 만들 수 있어요. {n}으로 한 번 해 봐요!', tutCookGo: '요리 시작', popCheer: '{n}일 완료! 팝이가 신났어요', charT: '팝이 꾸미기', part_apron: '앞치마', part_hat: '모자', part_scarf: '스카프', ci_a1: '하늘 앞치마', ci_a2: '빨간 앞치마', ci_a3: '체크 앞치마', ci_a4: '황금 앞치마', ci_h1: '요리사 모자', ci_h2: '빨간 베레모', ci_h3: '황금 요리사 모자', ci_s1: '빨간 스카프', ci_s2: '민트 스카프', ci_s3: '노랑 땡땡이 스카프', wear: '입기', wearing: '입는 중', ci_got: '{n} 구매 완료!', co1T: '① 조각을 끌어서 놓아요', co1D: '아래에 있는 재료 조각을 손가락으로 끌어다 냉장고 칸에 놓아요. 한 조각을 놓으면 새 조각이 나와요.', co2T: '② 한 줄을 채우면 사라져요', co2D: '가로나 세로 한 줄이 가득 차면 그 줄이 터져요. 같은 재료끼리 맞출 필요는 없어요. 줄만 깨면 돼요!', co3T: '③ 줄이 터지면 요리가 완성돼요', co3D: '터진 줄에 요리 재료가 모두 들어 있으면 그 요리가 만들어져요. 위쪽 주문과 같은 요리면 목표가 올라가고, 목표를 채우면 그날은 끝나요. 주문과 다른 요리도 괜찮아요.', co4T: '④ 놓을 자리가 없으면 끝나요', co4D: '조각을 놓을 자리가 하나도 없으면 그날이 끝나요. 막혔을 땐 코인이나 광고로 한 번 더 이어갈 수 있어요.', co5T: '자, 시작해 볼까요?', co5D: '손가락이 알려 주는 대로 조각을 놓아 보세요. 한 줄이 바로 완성돼요!', co6T: '요리 완성!', co6D: '만든 요리는 레시피북에 모이고 코인도 받아요. 레시피북에서는 진짜 요리 방법도 볼 수 있어요. 이제 위쪽 주문 요리를 더 만들어 봐요!', coachGo: '시작하기', coachOk: '계속하기', settings: '설정', gcBoard: '순위표', gcAch: '업적', gcOff: 'Game Center에 로그인되어 있지 않아요. 설정 > Game Center를 확인해 주세요.', sound: '효과음', music: '음악', vibe: '진동', sendLog: '문제 기록 보내기', logDone: '기록을 복사했어요. 메시지에 붙여 보내 주세요.', logFail: '기록을 보내지 못했어요.', on: '켜짐', off: '꺼짐', lang: '언어', food: '음식', howto: '게임 방법', reset: '처음부터 다시 하기', ver: (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? 'v1.0' : '데모 버전 1.0 · iOS / Android 출시용 웹 목업'),
      resetQ: '처음부터 다시 할까요?', resetD: '일차, 별, 코인, 레시피북 기록이 모두 지워져요.', resetOk: '처음부터', confirm: '확인',
      endQ: '무한 모드를 할까요?', endD: '{n}일차 요리가 진행 중이에요. 무한 모드를 시작하면 그날은 처음부터 다시 해야 해요.', endOk: '무한 모드 시작', buyQ: '{n}코인으로 살까요?', buyOk: '사기',
      howT: '게임 방법', h1: '아래 재료 조각을 끌어다 냉장고 빈칸에 넣어요.', h2: '가로나 세로 한 줄이 꽉 차면 줄이 터져요. <b>같은 재료끼리 맞출 필요 없어요.</b> 아무 재료로든 한 줄만 채우면 그 재료로 요리가 나와요.', h3: '위 <b>추천 요리</b>와 똑같이 맞추지 않아도 줄은 터져요. 터진 줄에 추천 요리 재료가 모두 들어 있으면 요리 1개 완성! 추천 요리를 다 완성하면 <b>오늘 요리 끝!</b>', h4: '놓을 자리가 없으면 오늘 요리는 끝나요. 고양이에게 냉장고를 비워 달라고 하면 이어서 할 수 있어요.', h5: '만든 요리는 <b>레시피북</b>에서 실제 레시피로 열려요. 요리 모드로 진짜 요리도 해 보세요!',
      hideToday: '오늘 하루 보지 않기', gotIt: '알겠어요', lv: '난이도 {n}',
      shop_start: ['첫 구매 스타터팩', '코인 1,000 + 깨끗한 냉장고 2 + 쉬운 하루 2 · 한 번만 살 수 있어요', '한정'], shop_chef: ['셰프 패키지', '광고 제거 + 코인 3,000 + 전체 레시피 + 아이템 각 5개', '최고 혜택'], shop_noads: ['광고 제거', '배너·전면 광고가 영구히 사라져요'], shop_pass: ['30일 코인 패스', '바로 코인 1,000 + 30일 동안 매일 코인 200'],
      shop_c1: ['코인 1,200', ''], shop_c2: ['코인 3,000', '+20% 보너스 포함', '인기'], shop_c3: ['코인 7,000', '+40% 보너스 포함'], shop_c4: ['코인 22,000', '+60% 보너스 포함', '대용량'], shop_clean: ['깨끗한 냉장고 3개', '시작할 때 남은 재료·성에 없이'], shop_reg: ['쉬운 하루 3개', '그날 완성할 요리 1개 줄이기'], shop_set: ['아이템 세트', '깨끗한 냉장고 5 + 쉬운 하루 5'],
      todayL: '오늘의 요리', todayS: '만들면 코인 2배 · 레시피 보기 ›', today2x: '오늘의 요리! 코인 2배', attT: '출석 도장', attS: '7일째엔 코인 500', attNow: '받기', attGot: '출석 보상: 코인 {n}', attDone: '내일 또 만나요', day7: '{n}일', sec_special: '특별 상품', sec_coin: '코인', sec_item: '아이템 (코인으로 구매)', passLeft: '패스 {n}일 남음', passGot: '코인 패스: 오늘의 코인 200을 받았어요', g_start: '스타터팩을 받았어요!', g_pass: '코인 패스가 시작됐어요!',
      price: n => '₩' + n.toLocaleString('ko-KR')
    },
    en: {
      title: 'Recipop', sub: 'Fill it, clear it, cook it!', best: 'Best {n}', day: 'Day {n}', playDay: 'Play Day {n}', contDay: 'Continue Day {n}', endless: 'Endless', book: 'Recipes',
      shop: 'Shop', bannerAd: '<b>Banner ad slot</b> · AdMob banner in the real app', removeAds: 'Remove ads',
      lvSub: 'Cook every featured dish today', goal: 'Cook <b>{n}</b> dishes', iceNote: 'Frosty cells today · clear them twice',
      itemH: 'Items before you start · tap to pick', itemNudge: 'Tap to pick an item', ipTag: 'Active', tpItT: 'You can use items too', tpItD: 'Pick items before a day starts. They help a lot on hard days! You get 1 of each as a gift.', tpItA: 'Clean Fridge: no leftovers or frost', tpItB: 'Easy Day: one fewer dish', failItemT: 'Items make it easier', failItemHave: 'You still have items. Pick one and try again!', failItemBuy: 'You can buy items with coins on the start screen.', retryItem: 'Retry Day {n} with items',
      bClean: 'Clean Fridge', bCleanD: 'Start without leftovers or frost', bReg: 'Easy Day', bRegD: 'One fewer dish', have: '×{n}', coinN: '{n} coins', start: 'Open Shop',
      guests: 'Dishes', order: '{w}', lastGuest: 'Last dish!', score: 'Score',
      saved: 'Progress saved. Come back anytime!', tut: 'Drag the egg & bread piece into the empty bottom-right cells',
      newRecipe: 'New recipe learned!', guestPlus: 'Dish done +1',
      praise: ['Good!', 'Great!', 'Amazing!', 'Unbelievable!'], combo: 'Combo x{n}', comboL: 'COMBO', bestMemo: 'Best score', allClear: 'Fridge cleared!',
      full: 'The fridge is full', fullDay: 'Almost there!', gameOver: 'Game Over', gotGuests: 'Cooked <b>{a}/{b}</b> · just {c} more!', pts: '<b>{a}</b> pts · best {b}',
      catHelp: 'Let the cat roommate raid the fridge to keep going', adCont: 'Watch ad to continue', coinCont: 'Continue for {n} coins', giveUp: 'Give up', quit: 'End game',
      success: 'Day complete!', next: 'Day {n}', home: 'Home', double: 'Watch ad for 2× coins', starTip3: 'A perfect day!', starTipC: 'Finish without continuing for more stars', starTip: 'Use fewer pieces for 3 stars!',
      dayOver: 'That’s all for today', retryNote: 'No worries — try the same day again.', retry: 'Retry', retryDay: 'Retry Day {n}', newBest: 'New best!',
      catT: 'Midnight snack!', catS: 'The cat raided the fridge and made some room', noCoin: 'Not enough coins', plusCoin: '+{n} coins', moreCoin: '+{n} more coins!',
      bookNote: 'Cook a dish once in the game to unlock its real recipe', all: 'All', madeN: 'Made {n}×', cookedBadge: 'Cooked IRL', cookedMeta: 'You cooked this for real',
      gameIng: 'In-game ingredients', ing: 'Ingredients', sauce: 'Seasoning', how: 'Directions', tip: 'Tip', timer: 'Timer {t}', toCook: 'Cook along step by step',
      locked: 'Make this dish once in the game to unlock the real recipe.', lockedS: 'Line up its ingredients in one row.', adPeek: 'Watch ad to peek now', bookAll: 'Unlock all with Chef Pack · {p}',
      cookMode: 'Cook mode', prepare: 'Get ready', stepN: 'Step {a} / {b}', timerStart: 'Start timer {t}', pause: 'Pause {t}', timeUp: 'Time’s up!', prev: 'Back', cookStart: 'Start cooking', nextStep: 'Next step', done: 'All done!',
      cookDone: '{n} done!', cookFirst: 'You earned the Cooked IRL badge and 100 coins.', cookAgain: 'Cooked again — enjoy!', enjoy: 'Enjoy',
      demo: 'Test mode · no real charges. The real app uses App Store / Google Play billing.', freeCoin: '50 free coins', freeCoinD: 'Watch an ad · {n}/5 today', watch: 'Watch', owned: 'Owned', restore: 'Restore purchases', restoreNone: 'Nothing to restore (demo)',
      storeH: 'App Store / Google Play checkout (demo)', iap: 'In-app purchase', storeDemo: 'Test mode — you get the item without being charged.', buy: 'Buy', cancel: 'Cancel', processing: 'Processing…',
      adInter: 'Interstitial ad (demo)', adReward: 'Rewarded ad (demo)', adA: 'What’s for dinner?', adAs: 'Chef Pack: no ads and every recipe!', adB: 'In the real app', adBs: 'an AdMob ad plays here', adRewardNote: 'Watch to the end for your reward', rewardGot: 'Reward received',
      g_chef: 'Chef Pack delivered!', g_noads: 'Ads removed', g_book: 'All recipes unlocked', g_item: 'Item received',
      stageUp: 'You moved to a new kitchen!', newIng: 'New ingredients arrived — new dishes await!', ok: 'Nice',
      tbBook: 'Tap the recipe book! It has real cooking steps', tbCard: 'Tap {n}', tbGo: 'Tap Start cooking', tbReady: 'Tick the ingredients, then tap Start', tbStep: 'Read the step, then tap Next', tbLast: 'Last step! Tap to finish', tuPlay: 'Tap the orange button to start Day 1', tuGo: 'Tap Start', tuDrag: 'Drag this piece onto the blinking spot', tutTag: 'Tutorial', tpGoT: 'Now you try!', tpGoD: 'Drag the blinking piece where the finger shows. A line will be done right away!', tpGoBtn: 'Got it', tpB1T: '1. A line is complete', tpB1D: "When a whole row or column is full, it clears. The ingredients don't have to match.", tpB2T: '2. A dish was made', tpB2D: 'The ingredients in the cleared line make a dish. Just now, {a} and {b} made {d}.', tpB3T: '3. The top shows guest orders', tpB3D: 'Make the ordered dish to move toward the goal, and reaching it ends the day. Other dishes are fine too.', tpB5T: 'Ready for real cooking?', tpB5D: 'Dishes you make are collected in the recipe book, which has real cooking steps. Follow along!', tutWelT: '1-minute tutorial', tutWelD: "First you'll place a piece, then try real cooking mode in the recipe book. After that, the game is all yours!", tutWelGo: 'Start tutorial', tutSkip: 'I already know (skip)', tutDoneT: 'Dish done!', tutDoneD: "Fill a whole line and it clears, and the ingredients in it make a dish. Matching an order on top moves you toward the goal, but other dishes are fine too. When no piece fits, the day ends. Now let's see real cooking steps in the recipe book!", tutDoneGo: 'Open recipe book', tutEndT: 'Tutorial done!', tutEndD: 'Now play freely. Fill orders and collect dishes to complete your recipe book!', tutEndGo: 'Start playing', tutStay: 'Please finish the tutorial first', tutLine1: 'Drag the blinking piece here to fill the line!', tutLine2: "You don't have to match the orders on top. Clearing lines is enough", tutCookT: 'Try real cooking mode?', tutCookD: 'Every dish in the recipe book can be cooked for real, step by step. Try {n} now!', tutCookGo: 'Start cooking', popCheer: 'Day {n} done! Pop is thrilled', charT: 'Dress up Pop', part_apron: 'Apron', part_hat: 'Hat', part_scarf: 'Scarf', ci_a1: 'Sky apron', ci_a2: 'Red apron', ci_a3: 'Checkered apron', ci_a4: 'Golden apron', ci_h1: 'Chef hat', ci_h2: 'Red beret', ci_h3: 'Golden chef hat', ci_s1: 'Red scarf', ci_s2: 'Mint scarf', ci_s3: 'Yellow dotted scarf', wear: 'Wear', wearing: 'Wearing', ci_got: 'Got {n}!', co1T: '1. Drag a piece onto the grid', co1D: 'Drag an ingredient piece from the bottom into the fridge grid. A new piece appears after each one you place.', co2T: '2. Fill a line and it clears', co2D: "When a whole row or column is full, it pops. The ingredients don't have to match. Just clear lines!", co3T: '3. Cleared lines make dishes', co3D: "If the cleared line holds all the ingredients of a dish, that dish gets cooked. Cooking a dish from the orders on top moves you toward the goal, and reaching it ends the day. Other dishes are fine too.", co4T: '4. No room left means the day ends', co4D: "If no piece can be placed anywhere, the day is over. When you're stuck, you can continue once with coins or an ad.", co5T: "Ready? Let's go!", co5D: 'Place the piece where the finger shows. A line will be done right away!', co6T: 'Dish done!', co6D: 'Dishes you make are collected in your recipe book and earn coins. The recipe book also has real cooking steps. Now make more dishes from the orders on top!', coachGo: 'Start', coachOk: 'Continue', settings: 'Settings', gcBoard: 'Leaderboard', gcAch: 'Achievements', gcOff: 'Not signed in to Game Center. Check Settings > Game Center.', sound: 'Sound effects', music: 'Music', vibe: 'Vibration', sendLog: 'Send problem log', logDone: 'Log copied — paste it into a message.', logFail: 'Could not share the log.', on: 'On', off: 'Off', lang: 'Language', food: 'Cuisine', howto: 'How to play', reset: 'Reset progress', ver: (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? 'v1.0' : 'Demo v1.0 · web mockup for iOS / Android'),
      resetQ: 'Start over?', resetD: 'Days, stars, coins and recipes will all be erased.', resetOk: 'Start over', confirm: 'OK',
      endQ: 'Play Endless?', endD: 'Day {n} is in progress. Starting Endless means replaying that day from the start.', endOk: 'Play Endless', buyQ: 'Buy for {n} coins?', buyOk: 'Buy',
      howT: 'How to play', h1: 'Drag ingredient pieces into the empty fridge cells.', h2: 'Fill any full row or column to pop it. <b>Ingredients don’t need to match</b> — any mix works and cooks a dish from what’s in the line.', h3: 'Lines pop even if they don’t match the <b>featured dishes</b> above. If a popped line has all of a dish’s ingredients, that dish is done. Cook them all to <b>finish the day</b>.', h4: 'No room left? Let the cat raid the fridge and keep going.', h5: 'Dishes you cook unlock <b>real recipes</b> in the recipe book — try cooking them for real!',
      hideToday: 'Don’t show again today', gotIt: 'Got it', lv: '{n}',
      shop_start: ['Starter Pack', '1,000 coins + Clean Fridge ×2 + Easy Day ×2 · one time only', 'Limited'], shop_chef: ['Chef Pack', 'No ads + 3,000 coins + every recipe + 5 of each item', 'Best value'], shop_noads: ['Remove Ads', 'Banner & interstitial ads gone for good'], shop_pass: ['30-Day Coin Pass', '1,000 coins now + 200 coins every day for 30 days'],
      shop_c1: ['1,200 coins', ''], shop_c2: ['3,000 coins', '+20% bonus', 'Popular'], shop_c3: ['7,000 coins', '+40% bonus'], shop_c4: ['22,000 coins', '+60% bonus', 'Mega'], shop_clean: ['Clean Fridge ×3', 'Start with no leftovers or frost'], shop_reg: ['Easy Day ×3', 'One fewer dish per day'], shop_set: ['Item Bundle', 'Clean Fridge ×5 + Easy Day ×5'],
      todayL: 'Dish of the day', todayS: '2× coins when cooked · view recipe ›', today2x: 'Dish of the day! 2× coins', attT: 'Daily stamp', attS: 'Day 7: 500 coins', attNow: 'Claim', attGot: 'Daily reward: {n} coins', attDone: 'See you tomorrow', day7: 'D{n}', sec_special: 'Special offers', sec_coin: 'Coins', sec_item: 'Items (buy with coins)', passLeft: 'Pass · {n} days left', passGot: 'Coin Pass: today\'s 200 coins received', g_start: 'Starter Pack received!', g_pass: 'Coin Pass started!',
      price: n => '$' + ({ 1200: '0.99', 2500: '1.99', 3300: '2.99', 5500: '3.99', 5900: '4.99', 9900: '7.99', 12000: '9.99', 33000: '24.99' }[n] || (n / 1200).toFixed(2))
    },
    ja: {
      title: 'レシポップ', sub: 'つめて、消して、料理しよう！', best: 'ベスト {n}', day: '{n}日目', playDay: '{n}日目の料理', contDay: '{n}日目のつづき', endless: 'エンドレス', book: 'レシピ帳',
      shop: 'ショップ', bannerAd: '<b>バナー広告枠</b> · 本番アプリではAdMobバナー', removeAds: '広告を消す',
      lvSub: '今日のおすすめ料理をぜんぶ作ろう', goal: 'おすすめ料理 <b>{n}</b>品', iceNote: '霜のついたマスあり · 2回消すと溶けます',
      itemH: 'スタート前のアイテム・タップで選択', itemNudge: 'タップしてアイテムを選ぼう', ipTag: '使用中', tpItT: 'アイテムも使えます', tpItD: '一日を始める前にアイテムを選べます。難しい日に使ってみてください！最初は1個ずつプレゼント。', tpItA: 'きれいな冷蔵庫：残り物・霜なし', tpItB: 'らくらくデー：料理が1品減る', failItemT: 'アイテムを使うと楽になります', failItemHave: 'アイテムが残っています。選んで再挑戦！', failItemBuy: 'スタート画面でコインでアイテムを買えます。', retryItem: 'アイテムを使って{n}日目に再挑戦',
      bClean: 'きれいな冷蔵庫', bCleanD: '残り物・霜なしでスタート', bReg: 'らくらくデー', bRegD: '作る料理を1品減らす', have: '{n}個', coinN: '{n}コイン', start: '料理スタート',
      guests: '料理', order: '{w}のおすすめ', lastGuest: '最後の1品！', score: 'スコア',
      saved: '今日の料理を保存しました。いつでも続きができます', tut: 'たまごとごはんのピースを右下の空きマスへドラッグしよう',
      newRecipe: '新しい料理をおぼえた！', guestPlus: '料理完成 +1',
      praise: ['いいね！', 'すごい！', '最高！', '神！！'], combo: 'コンボ x{n}', comboL: 'コンボ', bestMemo: 'ハイスコア', allClear: '冷蔵庫すっからかん！',
      full: '冷蔵庫がいっぱい', fullDay: '冷蔵庫ピンチ！', gameOver: 'ゲームオーバー', gotGuests: '<b>{a}/{b}</b>人に提供 · あと{c}人！', pts: '<b>{a}</b>点 · ベスト {b}点',
      catHelp: 'ネコのルームメイトに冷蔵庫を空けてもらえば続けられます', adCont: '広告を見て続ける', coinCont: '{n}コインで続ける', giveUp: 'あきらめる', quit: '終わる',
      success: '今日の料理完成！', next: '{n}日目へ', home: 'ホーム', double: '広告を見てコイン2倍', starTip3: 'パーフェクトな一日！', starTipC: '続けずにクリアすると星が増えます', starTip: '少ないピースで終えると星3つ！',
      dayOver: '今日の料理はここまで', retryNote: '大丈夫！同じ日にもう一度挑戦できます。', retry: 'もう一度', retryDay: '{n}日目をやり直す', newBest: 'ベスト更新！',
      catT: '夜食タイム！', catS: 'ネコが冷蔵庫をあさってスペースができました', noCoin: 'コインが足りません', plusCoin: 'コイン +{n}', moreCoin: 'コイン +{n} 追加！',
      bookNote: 'ゲームで一度作った料理は、本物のレシピが見られます', all: 'すべて', madeN: '{n}回作った', cookedBadge: '実際に作った', cookedMeta: '実際に作りました',
      gameIng: 'ゲームでの材料', ing: '材料', sauce: '調味料', how: '作り方', tip: 'コツ', timer: 'タイマー {t}', toCook: 'クッキングモードで作る',
      locked: 'ゲームでこの料理を一度作ると、本物のレシピが開きます。', lockedS: '材料を一列にそろえよう。', adPeek: '広告を見て今すぐ見る', bookAll: 'シェフパックで全レシピ · {p}',
      cookMode: 'クッキングモード', prepare: 'まずは準備', stepN: '{a} / {b} ステップ', timerStart: 'タイマー開始 {t}', pause: '一時停止 {t}', timeUp: '時間です！', prev: '前へ', cookStart: '調理スタート', nextStep: '次へ', done: '完成！',
      cookDone: '{n} 完成！', cookFirst: '「実際に作った」バッジとコイン100枚をゲット。', cookAgain: 'また作ってくれましたね。めしあがれ！', enjoy: 'いただきます',
      demo: 'テストモード · 実際には課金されません。本番はApp Store / Google Play決済です。', freeCoin: '無料コイン 50', freeCoinD: '広告を見てもらう · 今日 {n}/5', watch: '見る', owned: '購入済み', restore: '購入を復元', restoreNone: '復元できる購入はありません（デモ）',
      storeH: 'App Store / Google Play 決済画面（デモ）', iap: 'アプリ内課金', storeDemo: 'テストモードなので課金されずに商品だけ受け取れます。', buy: '購入する', cancel: 'キャンセル', processing: '処理中…',
      adInter: 'インタースティシャル広告（デモ）', adReward: 'リワード広告（デモ）', adA: '今日の晩ごはん、何にする？', adAs: 'シェフパックで広告なし＆全レシピ！', adB: '本番アプリでは', adBs: 'ここでAdMob広告が流れます', adRewardNote: '最後まで見るとごほうび', rewardGot: 'ごほうびを受け取りました',
      g_chef: 'シェフパックを受け取りました！', g_noads: '広告を消しました', g_book: '全部のレシピが見られます', g_item: 'アイテムを受け取りました',
      stageUp: '新しいお店に引っ越し！', newIng: '新しい材料が入荷。新しい料理が作れます！', ok: 'OK',
      tbBook: 'レシピ帳をタップ！本物の作り方が入っています', tbCard: '{n}をタップ', tbGo: '「料理スタート」をタップ', tbReady: '材料にチェックして、スタートをタップ', tbStep: '手順を読んで「次へ」をタップ', tbLast: '最後です！タップして完了', tuPlay: 'オレンジのボタンで1日目を始めよう', tuGo: 'スタートをタップ', tuDrag: '下のピースを点滅するマスにドラッグしよう', tutTag: 'チュートリアル', tpGoT: 'さあ、やってみよう！', tpGoD: '点滅するピースを指の表示のところへドラッグしてね。すぐに1列そろいます！', tpGoBtn: 'わかった', tpB1T: '① 1列そろいました', tpB1D: '縦か横が1列いっぱいになると消えます。同じ食材でそろえる必要はありません。', tpB2T: '② 料理ができました', tpB2D: '消えた列の食材で料理ができます。今は{a}と{b}で「{d}」ができました。', tpB3T: '③ 上はお客さんの注文です', tpB3D: '注文と同じ料理を作ると目標が進み、目標を満たすとその日は終わりです。違う料理でもOKです。', tpB5T: '本物の料理をやってみよう', tpB5D: '作った料理はレシピ帳に集まり、レシピ帳には本物の作り方があります。一緒に作ってみよう！', tutWelT: '1分チュートリアル', tutWelD: 'まずピースの置き方を体験して、レシピ帳で本物の料理モードまで試します。終わったら自由に遊んでね！', tutWelGo: 'チュートリアル開始', tutSkip: '知ってるのでスキップ', tutDoneT: '料理が完成！', tutDoneD: '1列をそろえると消えて、その列の食材で料理ができます。上の注文と同じなら目標が進み、違う料理でもOKです。置く場所がないとその日は終わりです。レシピ帳で本物の作り方を見てみましょう！', tutDoneGo: 'レシピ帳を開く', tutEndT: 'チュートリアル完了！', tutEndD: 'ここからは自由に遊んでね。注文をこなして料理を集め、レシピ帳を埋めよう！', tutEndGo: 'ゲーム開始', tutStay: '先にチュートリアルを終えてください', tutLine1: '点滅するピースをドラッグして1列をそろえよう！', tutLine2: '上の注文に合わせなくても大丈夫。列を消すだけでOK', tutCookT: '本物の料理モードを体験しよう！', tutCookD: 'レシピ帳の料理はすべて、手順どおりに本当に作れます。{n}を作ってみよう！', tutCookGo: '料理スタート', popCheer: '{n}日クリア！ポップ大喜び', charT: 'ポップを着せ替え', part_apron: 'エプロン', part_hat: 'ぼうし', part_scarf: 'スカーフ', ci_a1: '空色エプロン', ci_a2: '赤いエプロン', ci_a3: 'チェックのエプロン', ci_a4: '金のエプロン', ci_h1: 'コックぼうし', ci_h2: '赤いベレー帽', ci_h3: '金のコックぼうし', ci_s1: '赤いスカーフ', ci_s2: 'ミントのスカーフ', ci_s3: '黄色い水玉スカーフ', wear: '着る', wearing: '着用中', ci_got: '{n}を手に入れた！', co1T: '① ピースをドラッグして置こう', co1D: '下にある食材ピースを指でドラッグして、冷蔵庫のマスに置きます。1つ置くと新しいピースが出ます。', co2T: '② 1列そろうと消えます', co2D: '縦か横が1列いっぱいになると、その列がはじけます。同じ食材でそろえる必要はありません。列を消すだけでOK！', co3T: '③ 列が消えると料理ができます', co3D: '消えた列に料理の材料がすべて入っていると、その料理が作れます。上の注文と同じ料理なら目標が進み、目標を満たすとその日は終了です。注文と違う料理でもOKです。', co4T: '④ 置く場所がないと終了です', co4D: 'ピースを置く場所が1つもないと、その日は終わりです。行き詰まったときは、コインか広告で1回続けられます。', co5T: 'さあ、始めましょう！', co5D: '指が教えるとおりにピースを置いてみましょう。すぐに1列そろいます！', co6T: '料理が完成！', co6D: '作った料理はレシピ帳に集まり、コインももらえます。レシピ帳では本物の作り方も見られます。上の注文の料理をもっと作ってみましょう！', coachGo: 'スタート', coachOk: '続ける', settings: '設定', gcBoard: 'ランキング', gcAch: '実績', gcOff: 'Game Centerにサインインしていません。設定 > Game Centerを確認してください。', sound: '効果音', music: '音楽', vibe: 'バイブ', sendLog: '不具合ログを送る', logDone: 'ログをコピーしました。メッセージに貼って送ってください。', logFail: 'ログを送れませんでした。', on: 'オン', off: 'オフ', lang: '言語', food: '料理', howto: '遊び方', reset: '最初からやり直す', ver: (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? 'v1.0' : 'デモ v1.0 · iOS / Android向けWebモック'),
      resetQ: '最初からやり直しますか？', resetD: '日数・星・コイン・レシピ帳の記録がすべて消えます。', resetOk: 'やり直す', confirm: 'OK',
      endQ: 'エンドレスで遊びますか？', endD: '{n}日目の料理中です。エンドレスを始めると、その日は最初からになります。', endOk: 'エンドレス開始', buyQ: '{n}コインで買いますか？', buyOk: '買う',
      howT: '遊び方', h1: '下の材料ピースを冷蔵庫の空きマスへドラッグ。', h2: '縦か横の一列がうまると消えます。<b>同じ材料をそろえる必要はありません。</b>どんな材料でも一列うめれば、その材料で料理ができます。', h3: '上の<b>おすすめ料理</b>どおりでなくても列は消えます。消えた列に料理の材料が全部あれば1品完成。全部作れば<b>今日の料理完成！</b>', h4: '置く場所がなくなったら今日の料理はおしまい。ネコに冷蔵庫を空けてもらえば続けられます。', h5: '作った料理は<b>レシピ帳</b>で本物のレシピに。クッキングモードで実際に作ってみよう！',
      hideToday: '今日はもう表示しない', gotIt: 'わかった', lv: '難しさ {n}',
      shop_start: ['はじめてスターターパック', 'コイン1,000＋きれいな冷蔵庫2＋らくらくデー2・1回のみ', '限定'], shop_chef: ['シェフパック', '広告なし＋コイン3,000＋全レシピ＋アイテム各5個', 'いちばんお得'], shop_noads: ['広告を消す', 'バナー・全画面広告がずっと消えます'], shop_pass: ['30日コインパス', 'すぐにコイン1,000＋30日間毎日コイン200'],
      shop_c1: ['コイン 1,200', ''], shop_c2: ['コイン 3,000', '+20%ボーナス', '人気'], shop_c3: ['コイン 7,000', '+40%ボーナス'], shop_c4: ['コイン 22,000', '+60%ボーナス', '大容量'], shop_clean: ['きれいな冷蔵庫 ×3', '残り物・霜なしでスタート'], shop_reg: ['らくらくデー ×3', '作る料理を1品減らす'], shop_set: ['アイテムセット', 'きれいな冷蔵庫5＋らくらくデー5'],
      todayL: '今日の料理', todayS: '作るとコイン2倍・レシピを見る ›', today2x: '今日の料理！コイン2倍', attT: '出席スタンプ', attS: '7日目はコイン500', attNow: '受取', attGot: '出席ボーナス：コイン{n}', attDone: 'また明日ね', day7: '{n}日', sec_special: 'とくべつ商品', sec_coin: 'コイン', sec_item: 'アイテム（コインで購入）', passLeft: 'パス残り{n}日', passGot: 'コインパス：今日のコイン200を受け取りました', g_start: 'スターターパックを受け取りました！', g_pass: 'コインパスが始まりました！',
      price: n => '¥' + ({ 1200: '160', 2500: '320', 3300: '480', 5500: '650', 5900: '800', 9900: '1,500', 12000: '1,800', 33000: '4,800' }[n] || Math.round(n / 8))
    }
  };
  Object.assign(STR, window.STR_EXT || {});
  const PAL = { cabbage: '#B9DF7E', shrimp: '#FF9A7A', basil: '#3F9A54', egg: '#F6C34E', kim: '#EE6A5A', rice: '#5C8FEB', gonion: '#58C46E', tofu: '#E9D5AC', ham: '#EE7A9C', onion: '#A983E8', pork: '#E08870', potato: '#D9A95A', noodle: '#F2D46E', tuna: '#4FC6E6', cheese: '#FFB938', carrot: '#FF9244', mushroom: '#B08A68', tteok: '#EDEAF4', fishcake: '#E5B47A',
    bread: '#E6B06A', bacon: '#E9787A', tomato: '#F05A48', lettuce: '#86D45E', beef: '#B8644A', pasta: '#F4D778', nori: '#4C7A62', miso: '#CC9450', chicken: '#F2AA66' };

  let pref = {}; try { pref = JSON.parse(localStorage.getItem('fp-locale') || '{}'); } catch (e) {}
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']).map(s => String(s));
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const first = langs[0].toLowerCase();
  let autoLang = first.startsWith('ko') ? 'ko' : first.startsWith('ja') ? 'ja' : first.startsWith('zh') && STR.zh ? 'zh' : 'en';
  // 접속 국가 판단 순서: ① 스토어 국가(앱) ② 시간대 ③ 언어 설정의 지역
  const TZ = { 'Asia/Taipei': 'TW', 'Asia/Hong_Kong': 'HK', 'Asia/Macau': 'MO', 'Asia/Seoul': 'KR', 'Asia/Pyongyang': 'KR', 'Asia/Tokyo': 'JP', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US' };
  let region = (window.__STORE_COUNTRY || '').toUpperCase() || TZ[tz] || '';
  if (!region) for (const l of langs) { const m = l.match(/[-_]([A-Za-z]{2})$/); if (m) { region = m[1].toUpperCase(); break; } }
  if (autoLang === 'en' && !first.startsWith('en')) autoLang = region === 'KR' ? 'ko' : region === 'JP' ? 'ja' : 'en';
  const PACK_OF = { KR: 'KR', US: 'US', JP: 'JP', TW: 'TW', HK: 'TW', MO: 'TW' }; // 나라 → 음식 팩
  const BY_LANG = { ko: 'KR', ja: 'JP', zh: 'TW' };
  const has = p => { try { return !!localStorage.getItem('fridge-pop-v4-' + p); } catch (e) { return false; } };
  let autoPack = PACK_OF[region] || BY_LANG[autoLang] || 'US';
  // 예전 버전에서 미국식으로 하던 사람은 기록이 사라져 보이지 않게 그대로 둠 (설정에서 바꿀 수 있음)
  if (!['KR', 'US', 'JP'].includes(autoPack) && !has(autoPack) && has('US')) autoPack = 'US';
  const LANG = pref.lang || autoLang, PACK = pref.pack || autoPack;
  const D = STR[LANG];
  window.T = (k, v) => { let s = D[k] != null ? D[k] : STR.en[k]; if (typeof s === 'string' && v) Object.keys(v).forEach(x => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
  window.LOCALE = { LANG, PACK, region, tz, autoLang, autoPack, PACK_OF, LANGS: { ko: '한국어', en: 'English', ja: '日本語', zh: '繁體中文' }, PACKS_N: { KR: { ko: '한식', en: 'Korean', ja: '韓国料理', zh: '韓式' }, US: { ko: '양식', en: 'American', ja: 'アメリカ料理', zh: '美式' }, JP: { ko: '일식', en: 'Japanese', ja: '和食', zh: '日式' }, TW: { ko: '대만식', en: 'Taiwanese', ja: '台湾料理', zh: '台式' } },
    set(lang, pack) { const p = Object.assign({}, pref); if (lang) p.lang = lang; if (pack) p.pack = pack; try { localStorage.setItem('fp-locale', JSON.stringify(p)); } catch (e) {} location.reload(); } };
  document.documentElement.lang = LANG; document.title = D.title;
  if (LANG === 'ja') document.documentElement.classList.add('ja');
  if (LANG === 'zh') { document.documentElement.lang = 'zh-Hant'; document.documentElement.classList.add('ja', 'zh'); }
  const P = window.PACKS[PACK];
  Object.keys(P.ING).forEach(k => { P.ING[k].bg = PAL[k] || '#CCCCCC'; });
  // 팩의 원래 언어가 아니면 번역본으로 이름·레시피를 바꿔 끼움 (모든 언어 × 모든 음식)
  const NATIVE = { KR: 'ko', US: 'en', JP: 'ja', TW: 'zh' }, TRP = (window.TR && window.TR[PACK]) || {}, TRL = LANG !== NATIVE[PACK] && (TRP[LANG] || TRP.en);
  let ING_ = P.ING, REC_ = P.RECIPES, STG_ = P.STAGES, WHO_ = P.WHO;
  if (TRL) {
    ING_ = {}; Object.keys(P.ING).forEach(k => { ING_[k] = Object.assign({}, P.ING[k], { n: TRL.ING[k] || P.ING[k].n }); });
    STG_ = P.STAGES.map((s, i) => Object.assign({}, s, { n: TRL.STAGES[i] || s.n }));
    WHO_ = TRL.WHO || P.WHO;
    REC_ = P.RECIPES.map(r => { const t = TRL.R[r.id]; if (!t) return r;
      const st = r.real.steps.map((s, i) => Object.assign({}, s, { t: t[6][i] || s.t }));
      return Object.assign({}, r, { n: t[0], real: Object.assign({}, r.real, { serv: t[1], time: t[2], lv: t[3], ing: t[4], sauce: t[5], steps: st, tip: t[7] }) }); });
  }
  window.ING = ING_; window.RECIPES = REC_; window.STAGES = STG_; window.STAGE_DAY = P.STAGE_DAY; window.WHO = WHO_;
  const sh = (id, key, extra) => { const t = D[key] || STR.en[key]; return Object.assign({ id, n: t[0], d: t[1], tag: t[2] }, extra); };
  window.SHOP = [
    sh('start', 'shop_start', { sec: 'special', price: 1200, once: 1, grant: { coins: 1000, clean: 2, regular: 2, starter: 1 } }),
    sh('chef', 'shop_chef', { sec: 'special', price: 9900, grant: { noAds: 1, coins: 3000, allBook: 1, clean: 5, regular: 5 } }),
    sh('pass', 'shop_pass', { sec: 'special', price: 5500, grant: { coins: 1000, pass: 30 } }),
    sh('noads', 'shop_noads', { sec: 'special', price: 3300, grant: { noAds: 1 } }),
    sh('c1', 'shop_c1', { sec: 'coin', price: 2500, grant: { coins: 1200 } }),
    sh('c2', 'shop_c2', { sec: 'coin', price: 5900, grant: { coins: 3000 } }),
    sh('c3', 'shop_c3', { sec: 'coin', price: 12000, grant: { coins: 7000 } }),
    sh('c4', 'shop_c4', { sec: 'coin', price: 33000, grant: { coins: 22000 } }),
    sh('b-clean', 'shop_clean', { sec: 'item', coin: 150, grant: { clean: 3 } }),
    sh('b-reg', 'shop_reg', { sec: 'item', coin: 200, grant: { regular: 3 } }),
    sh('b-set', 'shop_set', { sec: 'item', coin: 550, grant: { clean: 5, regular: 5 } })
  ];
  window.PRICE = D.price;
})();
