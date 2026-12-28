/* 앱(Capacitor) 안에서만 동작: 글씨체를 앱에 넣고, 결제·광고·진동·알림 플러그인을 연결합니다. */
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { AdMob } from '@capacitor-community/admob';
import { Purchases } from '@revenuecat/purchases-capacitor';
import { SplashScreen } from '@capacitor/splash-screen';
import { App } from '@capacitor/app';
import './fonts.js';

/* 결제·광고 서버가 늦거나 응답이 없어도 게임은 열리게, 기다리는 시간에 한도를 둠 */
const lim = (p, ms, what) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('늦음: ' + what)), ms))]);

(async () => {
  if (!Capacitor.isNativePlatform()) return;           // 브라우저에서는 데모 그대로
  if (!window.APP_CONFIG.REVENUECAT_IOS && !window.APP_CONFIG.REVENUECAT_ANDROID) console.warn("RevenueCat 키 없음: 결제는 꺼진 빌드");
  document.documentElement.classList.add('is-native');
  const ios = Capacitor.getPlatform() === 'ios', C = window.APP_CONFIG;
  C.ADS = ios ? C.ADS_IOS : C.ADS_ANDROID;
  window.NativePlugins = { Haptics, LocalNotifications, KeepAwake, AdMob, Purchases };
  if (ios) window.NativePlugins.GameCenter = registerPlugin('GameCenter');   // Game Center: iOS 전용(직접 만든 연결 코드)

  const rcKey = ios ? C.REVENUECAT_IOS : C.REVENUECAT_ANDROID;
  if (rcKey) { try { await lim(Purchases.configure({ apiKey: rcKey }), 3000, '결제 준비'); } catch (e) { console.warn('RevenueCat', e); } }
  else window.NativePlugins.Purchases = null;   // 키가 없으면 결제 버튼은 아무 일도 안 함

  // 스토어 국가로 언어·음식 자동 선택 (처음 한 번만, 사용자가 직접 고른 적이 없을 때)
  try {
    const sf = Purchases.getStorefront ? await lim(Purchases.getStorefront(), 3000, '스토어 나라') : null;
    const cc = sf && (sf.countryCode || (sf.storefront && sf.storefront.countryCode));
    if (cc) {
      const iso = cc.length === 3 ? ({ KOR: 'KR', USA: 'US', JPN: 'JP', TWN: 'TW', HKG: 'HK', MAC: 'MO', CAN: 'CA', THA: 'TH', LAO: 'LA', KHM: 'KH', MMR: 'MM', VNM: 'VN', IDN: 'ID', MYS: 'MY', SGP: 'SG', BRN: 'BN', MEX: 'MX', GTM: 'GT', HND: 'HN', SLV: 'SV', NIC: 'NI', CRI: 'CR', PAN: 'PA', COL: 'CO', VEN: 'VE', ECU: 'EC', PER: 'PE', BOL: 'BO', PRY: 'PY', CHL: 'CL', ARG: 'AR', URY: 'UY', DOM: 'DO', BRA: 'BR', AGO: 'AO', MOZ: 'MZ', IND: 'IN', NPL: 'NP', LKA: 'LK', PAK: 'PK', GBR: 'GB', IRL: 'IE', AUS: 'AU', NZL: 'NZ', ZAF: 'ZA' }[cc] || '') : cc;
      window.__STORE_COUNTRY = iso;
      const pref = JSON.parse(localStorage.getItem('fp-locale') || '{}');
      // 이미 여러 날 진행한 사람은 음식을 바꾸지 않음(기록이 사라져 보이지 않게)
      let far = false; try { far = (JSON.parse(localStorage.getItem('fridge-pop-v4-' + window.LOCALE.PACK)) || {}).day > 1; } catch (e) {}
      if (!far && !localStorage.getItem('fp-sc-done') && !pref.lang && !pref.pack && window.LOCALE && window.LOCALE.PACK_OF[iso] && window.LOCALE.PACK !== window.LOCALE.PACK_OF[iso]) {
        localStorage.setItem('fp-sc-done', '1'); window.LOCALE.set(null, window.LOCALE.PACK_OF[iso]); return;
      }
      localStorage.setItem('fp-sc-done', '1');
    }
  } catch (e) {}

  try {
    if (ios) { const st = await lim(AdMob.trackingAuthorizationStatus(), 3000, '추적 상태'); if (st.status === 'notDetermined') await lim(AdMob.requestTrackingAuthorization(), 30000, '추적 동의'); }
    await lim(AdMob.initialize({ initializeForTesting: !!C.ADS_TEST }), 5000, '광고 준비');
    // 유럽 등 동의가 필요한 지역이면 동의 창
    const ci = await lim(AdMob.requestConsentInfo(), 5000, '광고 동의');
    if (ci.isConsentFormAvailable && ci.status === 'REQUIRED') await AdMob.showConsentForm();
  } catch (e) { console.warn('AdMob', e); }

  if (!ios) {
    // 안드로이드 뒤로 가기: 게임이 처리하고, 메인에서 누르면 앱을 내림
    App.addListener('backButton', () => window.dispatchEvent(new Event('native-back')));
    window.addEventListener('native-exit', () => { App.minimizeApp ? App.minimizeApp() : App.exitApp(); });
  }
  if (window.Platform.loadPrices) window.Platform.loadPrices();   // 상점에 그 나라의 진짜 가격 표시
  try { await SplashScreen.hide(); } catch (e) {}
  window.dispatchEvent(new Event('native-ready'));
})();
