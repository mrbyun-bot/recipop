# Recipop 앱 — 아이폰·안드로이드 출시 안내

> **추천 방법:** 맥북 없이 GitHub Actions로 빌드·업로드합니다. 설정은 [docs/CI.md](docs/CI.md)를 보세요.
> 아래는 맥북에서 직접 빌드할 때의 안내입니다.

게임 화면은 웹 기술(HTML/JS)로 만들었습니다. **Capacitor**가 이 웹 게임을 진짜 앱으로 감쌉니다.

앱 안에서는 진짜 기능이 동작합니다.

- 결제: RevenueCat → App Store·Google Play
- 광고: AdMob 배너·전면·보상형
- 그 밖에: 진동, 요리 타이머 알림, 화면 켜짐 유지

브라우저에서 열면 지금처럼 데모로 동작합니다.

- 앱 이름: **Recipop**
- 번들 ID(패키지 이름): **com.mrbyun.recipop**
  - 바꾸려면 첫 업로드 전에 `capacitor.config.json`의 `appId`를 고치세요. 스토어에 올린 뒤에는 바꿀 수 없습니다.

---

## 0. 준비물 (집 맥북)

| 도구 | 용도 |
|---|---|
| Node.js 24 이상 | https://nodejs.org 에서 LTS 설치 |
| Xcode (App Store) | 아이폰 빌드. 설치 후 한 번 실행해서 추가 구성요소 설치 |
| CocoaPods | 터미널에서 `sudo gem install cocoapods` (또는 `brew install cocoapods`) |
| Android Studio | 안드로이드 빌드 |

## 1. 처음 한 번만

터미널에서 이 폴더로 이동한 뒤 실행합니다.

```bash
npm install
npm run build
npx cap add ios
npx cap add android
npm run assets        # resources/ 의 아이콘·스플래시로 모든 크기 자동 생성
npx cap sync
```

## 2. 광고(AdMob) 앱 ID 넣기 — 필수, 빠지면 앱이 바로 꺼집니다

AdMob 콘솔에서 **앱 2개**(iOS용, Android용)를 등록하면 각각 **앱 ID**(`ca-app-pub-…~…`)가 나옵니다.

**iOS** — Xcode에서 `ios/App/App/Info.plist`를 열고 아래를 추가합니다.

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-여기에_iOS_앱ID</string>
<key>NSUserTrackingUsageDescription</key>
<string>맞춤 광고를 보여 드리고 게임을 무료로 운영하기 위해 사용해요.</string>
<key>SKAdNetworkItems</key>
<array><dict><key>SKAdNetworkIdentifier</key><string>cstr6suwn9.skadnetwork</string></dict></array>
```

**Android** — `android/app/src/main/AndroidManifest.xml`의 `<application>` 안에 넣습니다.

```xml
<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-여기에_안드로이드_앱ID"/>
```

> 테스트할 때는 구글 테스트 앱 ID를 넣어도 됩니다.
> - iOS: `ca-app-pub-3940256099942544~1458002511`
> - Android: `ca-app-pub-3940256099942544~3347511713`

광고 단위 ID와 RevenueCat 키는 코드에 적지 않고 `public/config.secret.js`(저장소에 안 올라감)에 넣습니다. 형식은 `window.APP_SECRETS={ADS_TEST:false,ADS_IOS:{banner:'…',interstitial:'…',rewarded:'…'},REVENUECAT_IOS:'appl_…'};` 입니다. GitHub Actions 빌드는 Secrets로 이 파일을 자동으로 만듭니다.

**출시 직전에** 진짜 광고 단위 ID로 바꾸고 `ADS_TEST: false`로 바꾸세요.

## 3. 인앱 결제 상품 만들기

App Store Connect와 Google Play Console 양쪽에 **같은 ID로** 만듭니다.

| 상품 ID | 종류 | 가격(원) | 내용 |
|---|---|---|---|
| recipop_starter | 비소모성 | 1,200 | 스타터팩 (코인 1,000 + 아이템) |
| recipop_remove_ads | 비소모성 | 3,300 | 광고 제거 |
| recipop_chef_pack | 비소모성 | 9,900 | 광고 제거 + 코인 3,000 + 전체 레시피 + 아이템 |
| recipop_coin_pass_30 | 소모성 | 5,500 | 코인 1,000 + 30일간 매일 200 |
| recipop_coins_1200 | 소모성 | 2,500 | 코인 1,200 |
| recipop_coins_3000 | 소모성 | 5,900 | 코인 3,000 |
| recipop_coins_7000 | 소모성 | 12,000 | 코인 7,000 |
| recipop_coins_22000 | 소모성 | 33,000 | 코인 22,000 |

- **iOS:** App Store Connect → 내 앱 → Recipop → 수익화 → 앱 내 구입. 유료 앱 계약과 은행·세금 정보가 먼저 완료돼 있어야 결제가 됩니다.
- **Android:** Play Console → 앱 → 수익 창출 → 인앱 상품. Android는 앱을 내부 테스트 트랙에 한 번 올려야 상품을 만들 수 있습니다.

## 4. RevenueCat 연결 (결제 관리 — 무료로 시작 가능)

1. https://app.revenuecat.com 에서 가입하고 프로젝트 "Recipop"를 만듭니다.
2. App Store 앱과 Play Store 앱을 추가합니다.
   - iOS: App Store Connect의 In-App Purchase Key가 필요합니다.
   - Android: 서비스 계정 JSON이 필요합니다. RevenueCat 화면 안내를 따라 하면 됩니다.
3. Products에 위 8개 상품 ID를 추가합니다.
4. API keys의 **공개 키**를 GitHub Secrets(`RC_IOS_KEY`, `RC_ANDROID_KEY`)에 넣습니다. 맥북에서 직접 빌드할 때는 `public/config.secret.js`에 넣습니다.
   - iOS 키(`appl_…`)는 `REVENUECAT_IOS`에 넣습니다.
   - Android 키(`goog_…`)는 `REVENUECAT_ANDROID`에 넣습니다.

## 5. 실행해 보기

코드를 고칠 때마다 아래 명령을 실행합니다.

```bash
npm run ios        # 빌드 → Xcode 열기 → 휴대폰 연결 후 ▶ 실행
npm run android    # 빌드 → Android Studio 열기 → ▶ 실행
```

Xcode 설정은 이렇게 합니다.

- Signing & Capabilities → Team을 본인 개발자 팀으로 고릅니다.
- `+ Capability`로 **In-App Purchase**를 추가합니다.
- 알림을 쓰려면 **Push Notifications**는 필요 없습니다. 지역 알림이라 그대로 두면 됩니다.

결제 테스트는 이렇게 합니다.

- **iOS:** 설정 → App Store → 샌드박스 계정으로 로그인합니다.
- **Android:** Play Console → 설정 → 라이선스 테스트에 본인 구글 계정을 추가합니다.

## 6. 스토어에 올리기

- **iOS:** Xcode → Product → Archive → Distribute App → App Store Connect → TestFlight로 먼저 테스트 → 심사 제출.
- **Android:** Android Studio → Build → Generate Signed Bundle (.aab) → Play Console 내부 테스트 → 프로덕션.
  - 업로드 키 파일(.jks)과 비밀번호는 잃어버리면 업데이트를 못 하니 꼭 백업하세요.

## 폴더 구조

| 위치 | 내용 |
|---|---|
| `public/` | 게임 그대로 (style.css, game.js, 레시피 데이터, 번역) |
| `public/config.js` | **광고 ID·결제 키·상품 ID — 출시 전 여기만 고치면 됨** |
| `public/platform.js` | 브라우저=데모 / 앱=진짜 결제·광고·진동·알림 |
| `src/native.js` | 앱에서 플러그인 연결, 스토어 국가로 언어·음식 자동 선택, 광고 동의 창 |
| `src/fonts.js` | 글씨체를 앱 안에 포함 (인터넷 없이도 둥근 글씨체) |
| `resources/` | 앱 아이콘(1024)·스플래시 원본 → `npm run assets`로 모든 크기 생성 |

## 출시 전 체크리스트

- [ ] GitHub Secrets에 진짜 광고 ID·RevenueCat 키를 넣고 `real_ads`를 켜서 빌드
- [ ] Info.plist / AndroidManifest에 진짜 AdMob 앱 ID
- [ ] 8개 상품을 두 스토어에 등록하고 RevenueCat에 연결
- [ ] 개인정보 처리방침 URL (광고·결제를 쓰므로 필수)
- [ ] 스토어 스크린샷·소개 문구 (한국어·영어·일본어)
- [ ] App Store 앱 개인정보 항목: 광고 식별자, 구매 내역
- [ ] Play Console 데이터 보안 양식, 콘텐츠 등급 설문, 광고 포함 표시
- [ ] 실제 휴대폰 2대 이상에서 결제·광고·진동·타이머 알림 확인
