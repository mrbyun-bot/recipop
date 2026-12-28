#!/bin/bash
# 시나리오별로 앱 안의 웹 파일(public)을 바꿔 끼우며 점검한다. $1=앱 $2=새 웹 $3=옛 웹(1.0.6)
APP="$1"; NEW="$2"; OLD="$3"; ID=com.mrbyun.recipop; mkdir -p /tmp/shots
STATUS='window.addEventListener("native-ready",function(){window.__rdy=Math.round(performance.now())});window.addEventListener("error",function(e){window.__e2eErr=(window.__e2eErr||"")+" ERR:"+e.message});window.addEventListener("unhandledrejection",function(e){window.__e2eErr=(window.__e2eErr||"")+" REJ:"+(e.reason&&e.reason.message||e.reason)});document.addEventListener("DOMContentLoaded",function(){var d=document.createElement("div");d.style.cssText="position:fixed;left:4px;top:0;z-index:99999;font-size:7px;color:#ff0;pointer-events:none";document.body.appendChild(d);setInterval(function(){var L=window.LOCALE||{},s={};try{s=JSON.parse(localStorage.getItem("fridge-pop-v4-"+L.PACK))||{}}catch(e){}var r=s.run||{};d.textContent="e2e: "+[L.LANG,L.PACK,"nav="+navigator.language,"day="+s.day,"coins="+s.coins,"placed="+r.placed,document.getElementById("app").className,"ready="+(window.__rdy||"아직"),"modal="+[].map.call(document.querySelectorAll(".modal.on"),function(m){return m.id}).join(","),"boot="+(window.__bootErr||"ok"),"fail="+!!document.getElementById("bootfail"),"price="+JSON.stringify(window.Platform&&Platform._prices),window.__e2eErr||""].join(" ")},500)});'
web() { rm -rf /tmp/sim.app; cp -R "$APP" /tmp/sim.app; P=/tmp/sim.app/public; rm -rf "$P"; cp -R "$1" "$P"; { echo "window.APP_SECRETS={ADS_TEST:true,BUILD_INFO:'시뮬레이터',REVENUECAT_IOS:'$RC_IOS_KEY'};"; echo "$2"; echo "$STATUS"; } > "$P/config.secret.js"; codesign -f -s - --preserve-metadata=entitlements /tmp/sim.app 2>/dev/null; xcrun simctl install $UDID /tmp/sim.app; }  # 덮어 설치 = 진짜 업데이트와 같음
fresh() { xcrun simctl uninstall $UDID $ID 2>/dev/null; }
seed() { echo "if(!localStorage.getItem('e2e')){localStorage.setItem('e2e','1');localStorage.setItem('fp-sc-done','1');var n=new Date();localStorage.setItem('fridge-pop-v4-$1',JSON.stringify(Object.assign({day:9,coins:777,tutDone:1,tutV:1,itemSeen:1,made:{},stars:{1:3,2:2},hideIntro:n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate()},$2)));}"; }
t() { for v in "$@"; do export "TEST_RUNNER_$v"; done; xcodebuild test-without-building -xctestrun "$XCTR" -destination "id=$UDID" 2>&1 | grep -E "E2E|SHOTFAIL|error:|TEST .*(SUCC|FAIL)|passed|failed" | cut -c1-600; }
echo "== 1. 처음 설치(한국)"; fresh; web "$NEW" ""; t SCN=${DEV}ko_new MODE=fresh LG=ko LC=ko_KR "PLAY=튜토리얼 시작"
echo "== 2. 1.0.6에서 업데이트(한국)"; fresh; web "$OLD" "$(seed KR '{}')"; t SCN=${DEV}ko_old MODE=seed LG=ko LC=ko_KR; web "$NEW" ""; t SCN=${DEV}ko_upd MODE=full LG=ko LC=ko_KR "PLAY=9일차" "GO=요리 시작"
echo "== 3. 깨진 저장 값"; fresh; web "$NEW" "$(seed KR '{coins:null,made:null}')"; t SCN=${DEV}ko_broken MODE=seed LG=ko LC=ko_KR
[ -n "$DEV" ] && exit 0
[ "$ONLY" = ko ] && exit 0
one() { echo "== $1"; fresh; web "$NEW" "$(seed $2 '{}')"; t "SCN=$1" MODE=lang "LG=$3" "LC=$4" "PLAY=$5" "GO=$6"; }
one th TH th-TH th_TH "เล่นวันที่ 9" "เริ่มทำอาหาร"
one vi VN vi-VN vi_VN "Chơi ngày 9" "Bắt đầu nấu"
one id ID id-ID id_ID "Main Hari 9" "Mulai Masak"
one es MX es-MX es_MX "Jugar día 9" "A cocinar"
one pt BR pt-BR pt_BR "Jogar dia 9" "Começar"
one hi IN hi-IN hi_IN "दिन 9 खेलें" "पकाना शुरू"
one zh TW zh-Hant-TW zh_TW "第9天開始" "開始料理"
one gb GB en-GB en_GB "Play Day 9" "Open Shop"
