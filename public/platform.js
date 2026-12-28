/* 플랫폼 연결층 — 브라우저에서는 데모, 앱(Capacitor) 안에서는 진짜 결제·광고·진동·알림
 * 앱에서는 src/native.js 가 플러그인을 window.NativePlugins 에 넣고 'native-ready' 이벤트를 보냅니다.
 * 결제: RevenueCat(@revenuecat/purchases-capacitor) → App Store / Google Play
 * 광고: @capacitor-community/admob (배너·전면·보상형)
 * 진동: @capacitor/haptics   알림: @capacitor/local-notifications   화면 유지: @capacitor-community/keep-awake */
(function () {
  const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const P = () => window.NativePlugins || {};
  const CFG = () => window.APP_CONFIG || {};
  const waiters = [];
  let nativeReady = false;
  window.addEventListener('native-ready', () => { nativeReady = true; waiters.splice(0).forEach(f => { try { f(); } catch (e) {} }); });

  window.Platform = {
    get name() { return isNative() ? 'native' : 'web-demo'; },
    ui: null, // game.js가 데모 화면 함수(showStore, showAd)를 연결
    ready(fn) { if (!isNative() || nativeReady) fn(); else waiters.push(fn); },

    /* ---------- 결제 ---------- */
    async purchase(product) {                       // → Promise<boolean>
      if (!isNative()) return this.ui.showStore(product);
      const pid = (CFG().PRODUCTS || {})[product.id]; const Purchases = P().Purchases;
      if (!pid || !Purchases) return false;
      try {
        const { products } = await Purchases.getProducts({ productIdentifiers: [pid], type: 'NON_SUBSCRIPTION' });
        if (!products || !products.length) return false;
        await Purchases.purchaseStoreProduct({ product: products[0] });
        return true;
      } catch (e) { return false; }                 // 사용자가 취소해도 false
    },
    /* 스토어에 등록된 진짜 가격(그 나라 돈)을 읽어 둠 */
    _prices: null,
    price(it) { return (this._prices && it && this._prices[it.id]) || ''; },
    async loadPrices() {                            // → Promise<boolean> (새로 읽었는지)
      const map = CFG().PRODUCTS || {}; if (this._prices || !isNative() || !P().Purchases) return false;
      try {
        const { products } = await P().Purchases.getProducts({ productIdentifiers: Object.values(map), type: 'NON_SUBSCRIPTION' });
        const o = {}; Object.keys(map).forEach(k => { const x = (products || []).find(q => q.identifier === map[k]); if (x && x.priceString) o[k] = x.priceString; });
        if (!Object.keys(o).length) return false; this._prices = o; return true;
      } catch (e) { return false; }
    },
    async restorePurchases() {                       // → Promise<string[]> (게임 상품 id 목록)
      if (!isNative() || !P().Purchases) return [];
      try {
        const { customerInfo } = await P().Purchases.restorePurchases();
        const bought = (customerInfo.nonSubscriptionTransactions || []).map(t => t.productIdentifier);
        const map = CFG().PRODUCTS || {};
        return Object.keys(map).filter(k => bought.includes(map[k]));
      } catch (e) { return []; }
    },

    /* ---------- 광고 ---------- */
    async showBanner() {
      if (!isNative() || !P().AdMob) return;
      const de = document.documentElement;
      try {
        de.classList.add('native-banner');
        if (!this._adL) { this._adL = true; P().AdMob.addListener('bannerAdSizeChanged', s => { if (s && s.height) de.style.setProperty('--adh', Math.ceil(s.height) + 'px'); }); }
        await P().AdMob.showBanner({ adId: CFG().ADS.banner, adSize: 'BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: !!CFG().ADS_TEST });
      } catch (e) {}
    },
    async hideBanner() {
      document.documentElement.classList.remove('native-banner');
      if (!isNative() || !P().AdMob) return;
      try { await P().AdMob.removeBanner(); } catch (e) {}
    },
    async showInterstitial() {                       // → Promise<void>
      if (!isNative()) return this.ui.showAd('interstitial');
      const A = P().AdMob; if (!A) return;
      try { await A.prepareInterstitial({ adId: CFG().ADS.interstitial, isTesting: !!CFG().ADS_TEST }); await A.showInterstitial(); } catch (e) {}
    },
    async showRewarded() {                           // → Promise<boolean> (끝까지 봤는지)
      if (!isNative()) return this.ui.showAd('rewarded');
      const A = P().AdMob; if (!A) return false;
      try { await A.prepareRewardVideoAd({ adId: CFG().ADS.rewarded, isTesting: !!CFG().ADS_TEST }); const r = await A.showRewardVideoAd(); return !!r; } catch (e) { return false; }
    },

    /* ---------- 진동(손맛) ---------- */
    vibeOff: false,                                 // 설정에서 진동을 끄면 true
    haptic(p) {
      if (this.vibeOff) return;
      if (isNative() && P().Haptics) { const H = P().Haptics; const ms = Array.isArray(p) ? p[0] : p; try { H.impact({ style: ms >= 50 ? 'HEAVY' : ms >= 20 ? 'MEDIUM' : 'LIGHT' }); } catch (e) {} return; }
      try { navigator.vibrate && navigator.vibrate(p); } catch (e) {}
    },
    /* 줄 터질 때: 줄 수·콤보가 클수록 세고 길게 */
    clearHaptic(lines, combo) {
      if (this.vibeOff) return;
      if (isNative() && P().Haptics) {
        const H = P().Haptics, seq = [];
        seq.push(() => H.impact({ style: 'HEAVY' }));
        seq.push(() => H.impact({ style: lines >= 2 ? 'HEAVY' : 'MEDIUM' }));
        for (let i = 1; i < Math.min(lines, 4); i++) seq.push(() => H.impact({ style: 'HEAVY' }));
        if (lines >= 2 || combo >= 3) seq.push(() => H.notification({ type: 'SUCCESS' }));
        if (lines >= 3) seq.push(() => H.vibrate({ duration: 250 }));
        for (let i = 0; i < Math.min(Math.max(combo - 2, 0), 4); i++) seq.push(() => H.impact({ style: 'MEDIUM' }));
        seq.forEach((f, i) => setTimeout(() => { try { f(); } catch (e) {} }, i * 55));
        return;
      }
      const base = lines >= 4 ? [70, 30, 70, 30, 70, 30, 140] : lines === 3 ? [60, 30, 60, 30, 110] : lines === 2 ? [45, 30, 80] : [35];
      const extra = []; for (let i = 0; i < Math.min(Math.max(combo - 2, 0), 4); i++) extra.push(25, 18);
      this.haptic(extra.length ? base.concat([40], extra) : base);
    },

    /* ---------- Game Center (iOS 앱에서만, 그 밖에는 아무 일도 안 함) ---------- */
    gcOn() { return isNative() && !!P().GameCenter; },
    GC_BOARD: 'recipop.best',
    async gcSignIn() { if (!this.gcOn()) return false; try { const r = await P().GameCenter.signIn(); this._gcIn = !!(r && r.ok); return this._gcIn; } catch (e) { return false; } },
    async gcSubmit(score) { if (!this.gcOn() || !score) return; try { await P().GameCenter.submitScore({ leaderboardID: this.GC_BOARD, score: Math.floor(score) }); } catch (e) {} },
    async gcUnlock(key) { if (!this.gcOn()) return; try { await P().GameCenter.unlockAchievement({ achievementID: 'recipop.' + key }); } catch (e) {} },
    async gcShowBoard() { if (!this.gcOn()) return false; try { const r = await P().GameCenter.showLeaderboard({ leaderboardID: this.GC_BOARD }); return !!(r && r.ok); } catch (e) { return false; } },
    async gcShowAch() { if (!this.gcOn()) return false; try { const r = await P().GameCenter.showAchievements(); return !!(r && r.ok); } catch (e) { return false; } },

    /* ---------- 요리 타이머 알림 (화면이 꺼져도 울림) ---------- */
    async scheduleTimer(sec, dishName) {
      if (!isNative() || !P().LocalNotifications || !sec) return;
      const L = P().LocalNotifications;
      try {
        const perm = await L.checkPermissions(); if (perm.display !== 'granted') await L.requestPermissions();
        await L.schedule({ notifications: [{ id: 7001, title: dishName, body: (window.T ? window.T('timeUp') : 'Time!'), schedule: { at: new Date(Date.now() + sec * 1000), allowWhileIdle: true }, sound: undefined }] });
      } catch (e) {}
    },
    async cancelTimer() {
      if (!isNative() || !P().LocalNotifications) return;
      try { await P().LocalNotifications.cancel({ notifications: [{ id: 7001 }] }); } catch (e) {}
    },

    /* ---------- 화면 켜짐 유지 (요리 모드) ---------- */
    async keepAwake(on) {
      if (isNative() && P().KeepAwake) { try { on ? await P().KeepAwake.keepAwake() : await P().KeepAwake.allowSleep(); } catch (e) {} return; }
      try {
        if (on && navigator.wakeLock) this._lock = await navigator.wakeLock.request('screen');
        else if (this._lock) { this._lock.release(); this._lock = null; }
      } catch (e) {}
    },

    /* 스토어 국가 (앱에서는 native.js가 window.__STORE_COUNTRY 를 채움) */
    storeCountry() { return (window.__STORE_COUNTRY || '').toUpperCase(); }
  };
})();
