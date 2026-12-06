/* Recipop 앱 설정
 * 진짜 광고 ID·결제 키는 여기에 적지 않습니다. GitHub Actions 가 빌드할 때 Secrets 로 config.secret.js 를 만들어 덮어씁니다.
 * 여기 값은 구글 공식 테스트 ID(누구나 쓰는 공개 값)입니다. */
window.APP_CONFIG = {
  /* true 동안은 구글 테스트 광고만 나옵니다. 스토어에 올리기 직전에 false 로 */
  ADS_TEST: true,
  /* AdMob 광고 단위 ID (AdMob 콘솔 → 앱 → 광고 단위). 지금 값은 구글 공식 테스트 ID */
  ADS_IOS: {
    banner: 'ca-app-pub-3940256099942544/2435281174',
    interstitial: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313'
  },
  ADS_ANDROID: {
    banner: 'ca-app-pub-3940256099942544/9214589741',
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917'
  },
  /* RevenueCat 공개 API 키 (RevenueCat 대시보드 → Project → API keys) */
  REVENUECAT_IOS: '',
  REVENUECAT_ANDROID: '',
  /* 게임 상품 id → 스토어 상품 ID (App Store Connect·Google Play Console 에 똑같이 만들기) */
  PRODUCTS: {
    start: 'recipop_starter',        // 비소모성 (한 번만)
    noads: 'recipop_remove_ads',     // 비소모성
    chef: 'recipop_chef_pack',       // 비소모성
    pass: 'recipop_coin_pass_30',    // 소모성 (다시 사면 30일 연장)
    c1: 'recipop_coins_1200',        // 소모성
    c2: 'recipop_coins_3000',        // 소모성
    c3: 'recipop_coins_7000',        // 소모성
    c4: 'recipop_coins_22000'        // 소모성
  }
};

/* 빌드 때 만들어지는 비밀 설정이 있으면 덮어쓰기 */
if (window.APP_SECRETS) Object.keys(window.APP_SECRETS).forEach(k => { window.APP_CONFIG[k] = window.APP_SECRETS[k]; });
