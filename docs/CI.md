# Recipop 빌드·출시 설정 (GitHub Actions)

맥북 없이도 GitHub의 클라우드 맥·리눅스 서버가 앱을 만들어 스토어에 올립니다.

비밀 값(키, ID, 비밀번호)은 채팅·문서·코드에 적지 않습니다. 저장소 **Settings → Secrets and variables → Actions → New repository secret**에만 넣습니다.

## 1. iOS (TestFlight)

### 1-1. 비밀 값 — 아일랜드 러너 저장소와 같은 값

비밀 값은 저장소마다 따로 넣어야 합니다.

| 이름 | 내용 |
|---|---|
| ASC_KEY_ID | App Store Connect API 키 ID |
| ASC_ISSUER_ID | 발급자 ID |
| ASC_KEY_P8 | AuthKey_XXXX.p8 파일 내용 전체 |
| TEAM_ID | 개발자 팀 ID (10자리) |

### 1-2. App Store Connect에 앱 만들기 (처음 한 번)

1. https://developer.apple.com/account/resources/identifiers/list
   - `+` → App IDs → App → 설명 "Recipop", 번들 ID `com.mrbyun.recipop` (Explicit)
   - In-App Purchase는 기본으로 켜져 있습니다.
2. https://appstoreconnect.apple.com/apps
   - `+` → 새로운 앱 → iOS, 이름 **Recipop**, 기본 언어 한국어, 번들 ID `com.mrbyun.recipop`, SKU `recipop`
3. 가격 및 사용 가능 여부 → 판매 국가: **대한민국, 미국, 일본**

### 1-3. 실행

Actions → **ios-testflight** → Run workflow 순서로 누릅니다.

- 처음에는 `real_ads`를 끄고 실행합니다. 구글 시험 광고로 TestFlight에서 확인하는 단계입니다.
- 10~30분 뒤 TestFlight에 빌드가 보입니다.

## 2. Android (Google Play)

### 2-1. 업로드 키 만들기 (처음 한 번, GitHub가 자동으로)

키와 비밀번호는 GitHub 안에서 만들어져 Secrets에 바로 저장됩니다. 화면·로그·채팅에는 나오지 않습니다.

1. GitHub 토큰 만들기: https://github.com/settings/personal-access-tokens/new
   - Token name: `recipop-secrets`, Expiration: 7 days
   - Repository access: **Only select repositories** → `recipop`
   - Permissions → Repository permissions → **Secrets: Read and write**
   - **Generate token**을 누르고 나온 토큰을 복사합니다(이 화면을 벗어나면 다시 볼 수 없음).
2. https://github.com/mrbyun-bot/recipop/settings/secrets/actions/new 에서
   - Name: `GH_SECRETS_TOKEN`, Secret: 방금 복사한 토큰 → **Add secret**
3. https://github.com/mrbyun-bot/recipop/actions/workflows/android-keystore.yml → **Run workflow**
   - 성공하면 `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` 4개가 저장됩니다.

Play Console에서 **Play 앱 서명**을 쓰면(기본값), 이 업로드 키를 잃어버려도 Play Console에서 새 업로드 키로 바꿀 수 있습니다.

### 2-2. Play Console에 앱 만들기 (처음 한 번)

1. https://play.google.com/console
   - **앱 만들기**를 누릅니다. 이 버튼이 안 보이면 계정 확인(신원·결제 정보)이 덜 끝난 상태입니다.
   - 앱 이름은 Recipop, 기본 언어는 한국어, 게임, 무료로 정합니다.
2. Actions → **android-play** → Run workflow(`upload` 끔)를 실행합니다. 끝나면 실행 화면 아래 **Artifacts → recipop-aab**를 내려받습니다.
3. Play Console → 테스트 → 내부 테스트 → 새 버전 만들기에 그 .aab를 **손으로 한 번** 올립니다. 첫 업로드는 꼭 손으로 해야 합니다.
4. 이제 인앱 상품을 만들 수 있습니다(수익 창출 → 인앱 상품).

### 2-3. 자동 업로드 (설정 끝남)

비밀 값 없이 동작합니다. GitHub가 실행마다 주는 1회용 신분증으로 Google Cloud 프로젝트 `recipop-ci`의
서비스 계정 `play-upload`를 잠깐 빌려 씁니다. 이 저장소(mrbyun-bot/recipop)에서만 빌릴 수 있고,
Play Console에서는 Recipop의 '테스트 트랙으로 출시' 권한만 있습니다(프로덕션 출시 불가).

Actions → **android-play** → Run workflow → `track`(기본 alpha = 비공개 테스트)을 고르고 실행하면
빌드 후 그 트랙에 **초안**으로 올라갑니다. 심사 전송은 Play Console → 게시 개요에서 직접 누릅니다.

## 3. 광고 (AdMob)

https://apps.admob.com 에서 **앱 2개**(iOS용, Android용)를 등록합니다. 스토어에 올라가기 전이면 "아직 게시 안 됨"으로 등록하면 됩니다.

각 앱에 광고 단위 3개를 만듭니다.

- 배너
- 전면
- 보상형

| 이름 | 내용 |
|---|---|
| ADMOB_IOS_APP_ID | iOS 앱 ID (`~` 들어간 것) |
| ADMOB_IOS_BANNER / ADMOB_IOS_INTERSTITIAL / ADMOB_IOS_REWARDED | iOS 광고 단위 ID 3개 |
| ADMOB_ANDROID_APP_ID | Android 앱 ID |
| ADMOB_ANDROID_BANNER / ADMOB_ANDROID_INTERSTITIAL / ADMOB_ANDROID_REWARDED | Android 광고 단위 ID 3개 |

- 심사·출시용 빌드는 workflow에서 `real_ads`를 켜고 실행합니다.
- app-ads.txt는 이미 https://mrbyun-bot.github.io/app-ads.txt 에 있습니다(같은 AdMob 계정). 그래서 스토어의 **개발자 웹사이트**를 `https://mrbyun-bot.github.io`로 적으면 됩니다.

## 4. 결제 (RevenueCat)

1. https://app.revenuecat.com 에서 프로젝트 "Recipop"를 만들고 App Store 앱과 Play Store 앱을 연결합니다.
2. 두 스토어에 아래 8개 상품을 **같은 ID**로 만들고, RevenueCat Products에도 추가합니다.
3. API keys의 공개 키를 비밀 값으로 넣습니다.
   - `RC_IOS_KEY`: `appl_…`
   - `RC_ANDROID_KEY`: `goog_…`

| 상품 ID | 종류 | 가격(원) |
|---|---|---|
| recipop_starter | 비소모성 | 1,200 |
| recipop_remove_ads | 비소모성 | 3,300 |
| recipop_chef_pack | 비소모성 | 9,900 |
| recipop_coin_pass_30 | 소모성 | 5,500 |
| recipop_coins_1200 | 소모성 | 2,500 |
| recipop_coins_3000 | 소모성 | 5,900 |
| recipop_coins_7000 | 소모성 | 12,000 |
| recipop_coins_22000 | 소모성 | 33,000 |

iOS는 App Store Connect의 **유료 앱 계약·세금·은행 정보**가 끝나야 결제가 됩니다.

## 5. 처리방침·지원 페이지

이 저장소 **Settings → Pages → Source: Deploy from a branch → main / docs**로 켭니다.

켜면 아래 주소가 생깁니다.

- 처리방침: https://mrbyun-bot.github.io/recipop/privacy.html
- 지원: https://mrbyun-bot.github.io/recipop/support.html
