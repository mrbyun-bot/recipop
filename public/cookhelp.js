/* Recipop — 요리 초보 도우미
 * 단계 문장에서 조리법(썰기·볶기·끓이기…)을 찾아
 * 불 세기, 하는 방법, 다 됐다는 신호, 주의할 점, 필요한 도구, 요리 용어 풀이를 붙인다. */
(function () {
  const K = {}; // 조리법 사전
  function def(key, o) { K[key] = o; }

  /* kw: 언어별 찾는 말(정규식), heat: 기본 불 세기, tools: 도구 키 */
  def('soak', { kw: { ko: /불려|불리|담가|담그/, en: /\bsoak/i, ja: /浸|つけておく|水に.*さら|水に.*つけ/ }, tools: ['bowl'],
    ko: { how: ['재료가 푹 잠기게 물을 넉넉히 부어요.', '시간이 지나면 손가락으로 눌러 보세요. 말랑하면 충분해요.'], done: '손으로 눌렀을 때 말랑하면 다 됐어요.' },
    en: { how: ['Use plenty of water so everything is fully covered.', 'Press a piece with your finger — soft means it is ready.'], done: 'It feels soft when you press it.' },
    ja: { how: ['材料がしっかり浸かるくらい、水はたっぷり。', '指で押してみて、やわらかければOK。'], done: '指で押してやわらかければOK。' } });
  def('rinse', { kw: { ko: /씻|헹구|헹궈/, en: /\b(rinse|wash)/i, ja: /洗/ }, tools: ['sieve'],
    ko: { how: ['흐르는 찬물에 살살 흔들어 씻어요.', '체에 받쳐 물기를 털어 두면 다음 단계가 편해요.'] },
    en: { how: ['Rinse gently under cold running water.', 'Shake it dry in a sieve so the next step is easier.'] },
    ja: { how: ['流水でやさしくふり洗いします。', 'ざるにあげて水気をきっておくと次が楽です。'] } });
  def('mince', { kw: { ko: /다지|다져|잘게/, en: /\b(mince|finely chop|chop .*finely|finely)/i, ja: /みじん|細かく/ }, tools: ['knife'],
    ko: { how: ['먼저 얇게 썰고, 가로로 돌려 가늘게 썬 다음 잘게 톡톡 썰어요.', '칼 끝을 도마에 댄 채 손잡이만 위아래로 움직이면 쉬워요.'], done: '쌀알만 한 크기면 충분해요.', warn: 'knife' },
    en: { how: ['Slice thinly, turn and cut into thin strips, then chop across into tiny bits.', 'Keep the knife tip on the board and rock the handle up and down.'], done: 'Pieces about the size of a grain of rice are perfect.', warn: 'knife' },
    ja: { how: ['薄切り→細切り→端から細かく刻む、の順で。', '包丁の先をまな板につけたまま、柄を上下に動かすと楽です。'], done: '米粒くらいの大きさになればOK。', warn: 'knife' } });
  def('cut', { kw: { ko: /썰|자르|잘라|채 ?썰|깍둑|찢/, en: /(?<!the )\bcut\b(?! side| vegetable|let)|(?<!(each|one|second|a) )\bslice\b(?! of)|\bdice\b|\bchop\b|\btear\b|\bhalve|\bquarter\b|\bcube (the|and)\b|^cube/i, ja: /(?<!水気を(軽く)?)切(?!った|り口)|ちぎ|刻む|刻んで/ }, tools: ['knife'],
    ko: { how: ['도마 밑에 젖은 행주를 깔면 미끄러지지 않아요.', '재료를 잡는 손은 손끝을 안으로 말아 \'고양이 손\'으로 잡아요.', '크기를 비슷하게 맞춰야 골고루 익어요.'], done: '조각 크기가 비슷하면 OK.', warn: 'knife' },
    en: { how: ['Put a damp towel under the cutting board so it does not slide.', 'Hold the food with your fingertips curled in, like a cat\'s paw.', 'Keep the pieces about the same size so they cook evenly.'], done: 'All the pieces look about the same size.', warn: 'knife' },
    ja: { how: ['まな板の下にぬれ布巾をしくと滑りません。', '材料を押さえる手は指先を丸めて「ねこの手」に。', '大きさをそろえると火の通りが均一になります。'], done: '大きさがそろっていればOK。', warn: 'knife' } });
  def('mix', { kw: { ko: /섞|버무|풀어|풀고|저어|개어|비벼|으깨/, en: /\b(mix|whisk|beat\b|stir together|stir in|combine|toss|dissolve|fluff|mash|fold (in|everything))/i, ja: /混ぜ|溶き|溶く|和え|あえ|からめ|ほぐ|つぶ/ }, tools: ['bowl', 'spoon'],
    ko: { how: ['큰 그릇에 담아야 흘리지 않아요.', '계란은 젓가락을 바닥에 대고 좌우로 빠르게 저으면 잘 풀려요.'], done: '색이 한 가지로 고르게 보이면 다 섞인 거예요.' },
    en: { how: ['Use a big bowl so nothing spills.', 'For eggs, keep the fork on the bottom and whisk side to side quickly.'], done: 'It looks one even color all the way through.' },
    ja: { how: ['大きめのボウルを使うとこぼれません。', '卵は菜箸をボウルの底につけて左右に素早く動かすと切れます。'], done: '全体が同じ色になれば混ざっています。' } });
  def('coat', { kw: { ko: /묻혀|묻히|옷을 입|굴려|적셔/, en: /\b(coat|dust|dredge|dip (it|each)\b|for a few seconds)/i, ja: /まぶ|くぐらせ|衣を|粉をつけ|パン粉をつけ|ひたす/ }, tools: ['bowl'],
    ko: { how: ['접시에 가루나 계란물을 펼쳐 두고 재료를 앞뒤로 톡톡 굴려요.', '가루는 톡톡 털어서 얇게 묻혀야 떡지지 않아요.'], done: '겉이 얇고 고르게 덮였으면 OK.' },
    en: { how: ['Spread the flour or egg on a plate and turn the food over in it.', 'Tap off the extra so the coating stays thin and even.'], done: 'A thin, even layer covers every side.' },
    ja: { how: ['粉や卵液をお皿に広げ、材料を両面ころがします。', '余分な粉ははたいて、薄くまぶすのがコツ。'], done: '全体に薄く均一についていればOK。' } });
  def('salt', { kw: { ko: /절여|절이/, en: /sprinkle with salt and let|rub with salt|salt lightly and squeeze/i, ja: /塩もみ|塩をふってしばらく/ }, tools: ['bowl'],
    ko: { how: ['소금을 고루 뿌리고 10분쯤 두면 채소에서 물이 나와요.', '물이 나오면 두 손으로 꼭 짜서 버려요.'], done: '숨이 죽어 말랑해지고 물이 생기면 OK.' },
    en: { how: ['Sprinkle salt evenly and wait about 10 minutes — water will come out.', 'Squeeze it firmly with both hands and pour the water away.'], done: 'It has gone soft and released water.' },
    ja: { how: ['塩を全体にふって10分ほどおくと、水が出てきます。', '出てきた水は両手でぎゅっとしぼって捨てます。'], done: 'しんなりして水が出ればOK。' } });
  def('grate', { kw: { ko: /강판|(?<!번)갈아요|(?<!번)갈아 /, en: /\bgrate/i, ja: /すりおろ|おろし金/ }, tools: ['grater', 'bowl'],
    ko: { how: ['강판을 그릇 위에 놓고 갈면 흘리지 않아요.', '재료가 작아지면 손을 다칠 수 있으니 거기서 멈춰요.'], done: '덩어리 없이 고르게 갈리면 OK.', warn: 'grate' },
    en: { how: ['Grate over a bowl so nothing is lost.', 'Stop when the piece gets small — knuckles are easy to scrape.'], done: 'Evenly grated with no big chunks.', warn: 'grate' },
    ja: { how: ['ボウルの上ですりおろすとこぼれません。', '小さくなったら手を傷つけやすいので、そこでやめます。'], done: '大きなかたまりがなければOK。', warn: 'grate' } });
  def('marinate', { kw: { ko: /재워|재우|밑간|양념에 (버무|무쳐)/, en: /\b(marinate|marinade|rub with the seasoning)/i, ja: /漬け|下味|もみこ/ }, tools: ['bowl'],
    ko: { how: ['양념이 고루 묻도록 손(위생장갑)으로 주물러 줘요.', '랩을 씌워 두는 동안 다른 재료를 손질하면 시간이 절약돼요.'], done: '고기 겉에 양념이 고루 배어 색이 진해지면 OK.' },
    en: { how: ['Massage the sauce in with your hands (gloves help) so it coats everything.', 'Cover it and prep the other ingredients while it sits.'], done: 'The surface looks evenly coated and darker.' },
    ja: { how: ['手（使い捨て手袋）でもみこむと味が均一にしみます。', 'ラップをして置いている間に、ほかの材料を準備しましょう。'], done: '表面に味がなじんで色が濃くなればOK。' } });
  def('drain', { kw: { ko: /물기|건져|체에 (밭|받|담|걸)|소쿠리|키친타월|기름을 (빼|꼭|따라)/, en: /\b(drain|pat dry|squeeze|strain)/i, ja: /水気|ざるにあげ|油をきり|水けをき|しぼ|湯をきっ/ }, tools: ['sieve', 'paper'],
    ko: { how: ['체에 밭쳐 물기를 털고, 키친타월로 꾹꾹 눌러 닦아요.', '물기가 남으면 맛이 싱거워지고 기름이 튀어요.'], done: '겉을 만졌을 때 물이 묻어나지 않으면 OK.' },
    en: { how: ['Tip it into a sieve, then press dry with paper towels.', 'Leftover water dilutes the flavor and makes oil spit.'], done: 'Your finger comes away dry when you touch it.' },
    ja: { how: ['ざるにあげてから、キッチンペーパーで押さえて水気をとります。', '水気が残ると味がぼやけ、油もはねます。'], done: 'さわっても水がつかなければOK。' } });
  def('boilcook', { kw: { ko: /삶(?!은)/, en: /\b(boil .* until (just |very )?tender|parboil|hard-boil|cook the (spaghetti|pasta|macaroni|noodles)|in salted water|boil the (potatoes|noodles|eggs|macaroni))/i, ja: /(?<!しょう)ゆで(?!卵|たまご|汁|た[^ら])|塩ゆで/ }, heat: 'high', tools: ['pot', 'sieve'],
    ko: { how: ['재료가 푹 잠길 만큼 물을 넉넉히 붓고 끓여요.', '면은 물이 팔팔 끓을 때 넣고, 처음 1분은 저어 줘야 서로 붙지 않아요.', '건질 때는 체에 한 번에 쏟아 물기를 털어요.'], done: '젓가락으로 찔러 쑥 들어가면 다 익었어요. 면은 한 가닥 먹어 봐서 심이 없으면 OK.', warn: 'hot' },
    en: { how: ['Use plenty of water so everything is fully covered.', 'Add pasta only once the water is at a rolling boil, and stir for the first minute so it does not stick.', 'Pour it into a colander in one go and shake it dry.'], done: 'A fork slides in easily. For pasta, bite a piece — no hard center means done.', warn: 'hot' },
    ja: { how: ['材料がしっかり浸かるくらい、水はたっぷり。', 'めんはぐらぐら沸いてから入れ、最初の1分は混ぜるとくっつきません。', 'ざるに一気にあけて、水気をきります。'], done: '箸がすっと通ればOK。めんは1本食べて芯がなければOK。', warn: 'hot' } });
  def('blanch', { kw: { ko: /데쳐|데치|끓는 (소금)?물에/, en: /\b(blanch|boiling water|parboil)/i, ja: /湯通し|下ゆで|熱湯/ }, heat: 'high', tools: ['pot', 'sieve'],
    ko: { how: ['물을 먼저 팔팔 끓인 다음 재료를 넣어요.', '건질 때는 체나 국자로 한 번에 건져 찬물에 헹구면 색이 예뻐요.'], done: '색이 선명해지고 살짝 숨이 죽으면 바로 건져요.', warn: 'hot' },
    en: { how: ['Get the water to a full rolling boil before adding anything.', 'Scoop it out all at once and rinse in cold water to keep the color bright.'], done: 'Pull it out as soon as the color brightens and it softens a little.', warn: 'hot' },
    ja: { how: ['お湯をしっかり沸かしてから材料を入れます。', 'ざるかお玉で一度にとり出し、冷水にとると色がきれい。'], done: '色が鮮やかになり、少ししんなりしたらすぐ上げます。', warn: 'hot' } });
  def('simmer', { kw: { ko: /졸여|졸이|졸인|졸아|조려|뭉근|약불(에서|로) 끓|약하게 줄|한소끔|자작|걸쭉/, en: /\b(simmer|reduce|braise|thicken)/i, ja: /煮詰|煮から|煮込|煮る|煮て|ひと煮立ち|とろみ/ }, heat: 'midlow', tools: ['pot', 'spoon'],
    ko: { how: ['보글보글 작은 거품이 올라오는 정도로 불을 줄여요.', '바닥이 눌어붙지 않게 가끔 숟가락으로 바닥을 긁어 줘요.', '국물을 재료 위에 끼얹어 주면 맛이 고루 배요.'], done: '국물이 처음보다 확 줄고 윤기가 돌면 다 됐어요.', warn: 'burn' },
    en: { how: ['Turn the heat down until only small bubbles rise.', 'Scrape the bottom now and then so nothing sticks.', 'Spoon the liquid over the top so the flavor soaks in evenly.'], done: 'The liquid has clearly reduced and looks glossy.', warn: 'burn' },
    ja: { how: ['小さな泡がふつふつ出るくらいまで火を弱めます。', 'ときどき底をこそげて、こげつきを防ぎます。', '煮汁を上からかけると味が均一にしみます。'], done: '煮汁がぐっと減って、つやが出たらOK。', warn: 'burn' } });
  def('boil', { kw: { ko: /끓여|끓이|끓인|끓으면|끓어(?!오르기 직전)|끓고|팔팔|더 익혀|넣고 익혀/, en: /\b(boil|salted water)/i, ja: /沸か|沸騰(?!直前)|煮立(?!たせる直前|たせない)/ }, heat: 'high', tools: ['pot'],
    ko: { how: ['냄비는 2/3까지만 채워야 넘치지 않아요.', '뚜껑을 덮으면 물이 훨씬 빨리 끓어요.'], done: '바닥에서 큰 거품이 쉬지 않고 올라오면 끓는 거예요.', warn: 'hot' },
    en: { how: ['Fill the pot no more than two-thirds so it does not boil over.', 'A lid on the pot makes the water boil much faster.'], done: 'Big bubbles keep rising from the bottom without stopping.', warn: 'hot' },
    ja: { how: ['鍋は2/3までにすると吹きこぼれません。', 'ふたをすると早く沸きます。'], done: '底から大きな泡が絶えず上がってきたら沸騰です。', warn: 'hot' } });
  def('deepfry', { kw: { ko: /튀겨|튀기/, en: /\b(deep-fry|deep fry|fry at \d|fry again at)/i, ja: /(?<!さつま)揚げ/ }, heat: 'mid', tools: ['pot', 'tongs', 'paper'],
    ko: { how: ['기름에 반죽을 조금 떨어뜨려 바로 떠오르면 온도가 딱 좋아요.', '한 번에 많이 넣으면 기름 온도가 떨어져 눅눅해져요.', '건진 뒤 키친타월 위에 올려 기름을 빼요.'], done: '겉이 황금색이고 기포가 잦아들면 건져요.', warn: 'deepfry' },
    en: { how: ['Drop in a little batter — if it floats right back up, the oil is ready.', 'Fry in small batches so the oil stays hot and crisp.', 'Rest the pieces on paper towels to drain.'], done: 'Golden outside and the bubbles calm down — lift it out.', warn: 'deepfry' },
    ja: { how: ['衣を少し落として、すぐ浮いてくれば適温です。', '一度にたくさん入れると温度が下がり、べちゃっとします。', '揚げたらキッチンペーパーの上で油をきります。'], done: 'きつね色になり、泡が小さくなったら引き上げます。', warn: 'deepfry' } });
  def('panfry', { kw: { ko: /구워|굽|구운 (뒤|다음)|부쳐|부치|지져|지지고|노릇|프라이를 (만들|해)|뒤집|팬에 기름을 (얇게 )?바르|팬에 기름을 두르|반죽을|팬에 .*(부어|펼쳐|올리|올려)|기름에 .*익혀/, en: /\b(fry|sear|brown|grill|pan-fry|skillet|melt butter|until (crisp|golden)|\d+ minutes? per side|flip|skin-side down|until (just )?set\b|oil a (pan|tamagoyaki)|spread the batter|in a pan over|spread out .* and cook|in oil until)/i, ja: /(?<!目玉|卵|薄)焼(?!いた(?!ら)|きを?(のせ|作))|こんがり|目玉焼きを作|油を(薄く|多めに)?ひき|油をなじませ|裏返|バターを溶かし|フライパンに.*のせる/ }, heat: 'mid', tools: ['pan', 'turner'],
    ko: { how: ['팬에 기름을 두르고 1분쯤 달궈요. 손바닥을 팬 위에 대 보면 따뜻한 기운이 느껴져요.', '재료는 띄엄띄엄 놓아요. 겹치면 잘 안 익어요.', '자주 뒤집지 말고, 한 면이 다 익으면 한 번만 뒤집어요.'], done: '뒤집개로 살짝 들었을 때 바닥이 노릇하면 뒤집을 때예요.', warn: 'oil' },
    en: { how: ['Heat the oiled pan for about a minute — you should feel warmth with your palm above it.', 'Leave space between pieces; crowded food steams instead of browning.', 'Flip only once, when the first side is done.'], done: 'Lift an edge with the spatula — golden underneath means flip.', warn: 'oil' },
    ja: { how: ['油をひいて1分ほど温めます。手をかざして熱を感じればOK。', '材料は間をあけて並べます。重なると焼けません。', '何度も返さず、片面が焼けたら一度だけ返します。'], done: 'へらで少し持ち上げて、裏がこんがりしていたら返しどき。', warn: 'oil' } });
  def('stirfry', { kw: { ko: /볶(?!음)/, en: /\b(stir-fry|stir fry|saut[eé]|until fragrant|cook for \d|cook \d+ min|until .{0,24}(soft|clear|translucent|wilted|crumbly)|softens\b|cook together|cook 1 more minute)/i, ja: /炒め|炒る/ }, heat: 'midhigh', tools: ['pan', 'spatula'],
    ko: { how: ['팬을 먼저 달군 다음 기름, 재료 순서로 넣어요.', '주걱으로 바닥을 긁듯이 계속 뒤섞어 줘요.', '단단한 재료(감자·당근)를 먼저, 잘 익는 재료(파·버섯)는 나중에 넣어요.'], done: '재료 색이 진해지고 고소한 냄새가 올라오면 OK.', warn: 'oil' },
    en: { how: ['Heat the pan first, then add oil, then the food.', 'Keep everything moving with a spatula, scraping the bottom.', 'Hard vegetables (potato, carrot) go in first; quick ones (green onion, mushroom) last.'], done: 'Colors deepen and it smells nutty and toasty.', warn: 'oil' },
    ja: { how: ['フライパンを先に温めてから、油→材料の順に入れます。', 'へらで底をこそげるように混ぜ続けます。', 'かたい野菜（じゃがいも・にんじん）を先に、火が通りやすい物は後から。'], done: '色が濃くなり、香ばしいにおいがしたらOK。', warn: 'oil' } });
  def('toast', { kw: { ko: /토스터|빵을 (굽|구워)|빵은 구워/, en: /\btoast (the|both|bread|in|it|briefly)/i, ja: /トースト(する|して|し、)|パンを焼|バンズを焼/ }, tools: ['toaster'],
    ko: { how: ['토스터가 없으면 기름 없는 팬에 약불로 앞뒤를 구워도 돼요.'], done: '겉이 노릇하고 눌렀을 때 바삭하면 OK.' },
    en: { how: ['No toaster? A dry pan over low heat works — toast both sides.'], done: 'Golden and crisp when you press it.' },
    ja: { how: ['トースターがなければ、油なしのフライパンで弱火で両面焼いてもOK。'], done: 'きつね色で、押すとカリッとしていればOK。' } });
  def('warm', { kw: { ko: /데우|데워|데운|끓어오르기 직전/, en: /\bwarm (the|up)\b|, warm it\b|just before it boils|heat (the|up) (stock|broth|soup|milk)/i, ja: /温め|沸騰直前|煮立たせない|直前で火を止/ }, heat: 'mid', tools: ['pot'],
    ko: { how: ['끓을 때까지 기다리지 말고 따뜻해지면 충분해요.', '된장·미소를 넣은 뒤에는 팔팔 끓이지 않아야 향이 살아요.'], done: '가장자리에 작은 거품이 생기기 시작하면 OK.' },
    en: { how: ['No need to boil — warm is enough.', 'Once miso or milk is in, keep it below a boil so it stays smooth.'], done: 'Tiny bubbles just start to appear at the edge.' },
    ja: { how: ['沸騰させず、温まれば十分です。', 'みそを入れたら、ぐらぐら煮立たせないと香りが残ります。'], done: 'ふちに小さな泡が出はじめたらOK。' } });
  def('scramble', { kw: { ko: /스크램블|천천히 저어|가장자리를 가운데로/, en: /\b(scrambl|softly set|pull the edges|stir slowly)/i, ja: /いり卵|スクランブル|半熟で火を止|ゆっくり混ぜ|中央へ/ }, heat: 'low', tools: ['pan', 'spatula'],
    ko: { how: ['약한 불에서 주걱으로 크게 천천히 저어요.', '덩어리가 생기기 시작하면 바닥을 쓸 듯이 모아 줘요.'], done: '아직 살짝 촉촉해 보일 때 불을 꺼요. 남은 열로 마저 익어요.' },
    en: { how: ['Keep the heat low and stir slowly in big sweeps.', 'As curds form, push them gently from the edges to the middle.'], done: 'Turn off the heat while it still looks a little wet — it finishes on the plate.' },
    ja: { how: ['弱火で、へらで大きくゆっくり混ぜます。', '固まりはじめたら、底からすくうように寄せます。'], done: 'まだ少しとろっとしているうちに火を止めます。余熱で火が通ります。' } });
  def('steam', { kw: { ko: /쪄요|쪄서|찜기|찜통|뚜껑을 덮/, en: /\bsteam|\bcover (and|until|to|for)\b|, cover\b|with a lid|under a drop lid/i, ja: /蒸|ふたを/ }, heat: 'low', tools: ['pot', 'lid'],
    ko: { how: ['뚜껑을 덮어 김이 빠져나가지 않게 해요.', '중간에 뚜껑을 자주 열지 않아야 고르게 익어요.'], done: '젓가락으로 찔러 쑥 들어가거나 가운데까지 굳으면 OK.', warn: 'steam' },
    en: { how: ['Keep the lid on so the steam stays in.', 'Try not to peek too often — it cooks more evenly.'], done: 'A chopstick slides in easily, or the center is set.', warn: 'steam' },
    ja: { how: ['ふたをして蒸気を逃がさないようにします。', '途中で何度もふたを開けないほうが均一に火が通ります。'], done: '箸がすっと通る、または中心まで固まればOK。', warn: 'steam' } });
  def('bake', { kw: { ko: /오븐|에어프라이어/, en: /\b(bake|oven|roast|broil|air fryer)/i, ja: /オーブン|トースター/ }, tools: ['oven', 'mitt'],
    ko: { how: ['오븐은 미리 켜서 온도를 맞춰 두어요(예열).', '꺼낼 때는 꼭 오븐 장갑을 껴요.'], done: '겉이 노릇하고 가운데를 꼬치로 찔러 묻어나는 게 없으면 OK.', warn: 'oven' },
    en: { how: ['Turn the oven on early so it is fully preheated.', 'Always use oven mitts to take it out.'], done: 'Golden on top, and a skewer in the middle comes out clean.', warn: 'oven' },
    ja: { how: ['オーブンは先に温めておきます（予熱）。', '取り出すときは必ずミトンを。'], done: '表面がこんがりし、竹串を刺して何もつかなければOK。', warn: 'oven' } });
  def('micro', { kw: { ko: /전자레인지/, en: /\bmicrowave/i, ja: /レンジ/ }, tools: ['micro'],
    ko: { how: ['전자레인지용 그릇에 담고 랩은 살짝 틈을 두고 씌워요.', '금속 그릇·호일은 넣으면 안 돼요.'], done: '가운데까지 뜨거우면 OK. 덜 데워졌으면 30초씩 더 돌려요.', warn: 'steam' },
    en: { how: ['Use a microwave-safe dish and cover loosely, leaving a gap.', 'Never put metal or foil inside.'], done: 'Hot all the way through. If not, add 30 seconds at a time.', warn: 'steam' },
    ja: { how: ['耐熱容器に入れ、ラップはふんわりすき間をあけて。', '金属の器やアルミホイルは入れないで。'], done: '中心まで熱ければOK。足りなければ30秒ずつ追加。', warn: 'steam' } });
  def('season', { kw: { ko: /간을|간해|간하|간 맞|넣어 맛/, en: /\bseason\b(?!ing)|\bto taste\b/i, ja: /味をととの|味を調|味見/ }, tools: ['spoon'],
    ko: { how: ['양념은 한 번에 다 넣지 말고 절반만 넣고 맛을 봐요.', '싱거우면 조금씩 더하면 되지만, 짜면 되돌리기 어려워요.'], done: '맛을 봤을 때 \'조금 싱겁다\' 싶을 때가 딱 좋아요. 먹으면서 간이 세게 느껴지거든요.' },
    en: { how: ['Add half the seasoning first and taste.', 'You can always add more, but you cannot take salt back out.'], done: 'Stop when it tastes just slightly under-seasoned — it will taste stronger as you eat.' },
    ja: { how: ['調味料は一度に全部入れず、半分入れて味見を。', '薄ければ足せますが、濃くなると戻せません。'], done: '「少し薄いかな」くらいでちょうどいい。食べると濃く感じます。' } });
  def('shape', { kw: { ko: /뭉쳐|빚|모양을|펴서|펴요|쥐어|쥐|손에 물/, en: /\b(shape|form|press .* flat|wet your hands|into a triangle|triangles)/i, ja: /にぎ|丸め|形を|形づく|パティ|くぼみ|手を水で/ },
    ko: { how: ['손에 물을 살짝 묻히면 재료가 손에 달라붙지 않아요.', '너무 세게 누르지 말고 모양만 잡는다는 느낌으로 해요.'], done: '모양이 흐트러지지 않고 잘 붙어 있으면 OK.' },
    en: { how: ['Wet your hands a little so nothing sticks.', 'Press just enough to hold the shape — not too hard.'], done: 'It holds together and keeps its shape.' },
    ja: { how: ['手を水で軽くぬらすと、くっつきません。', '強くにぎりすぎず、形をととのえる程度に。'], done: '形がくずれず、まとまっていればOK。' } });
  def('roll', { kw: { ko: /말아|말기|감싸|돌돌/, en: /\b(roll (it|up|tightly|with a|from)|keep rolling|wrap (it|the|in|with)|fold, |fold and)/i, ja: /巻(?!きす)|包/ }, tools: ['turner'],
    ko: { how: ['아래가 반쯤 익었을 때 말아야 잘 붙어요.', '뒤집개와 젓가락을 같이 쓰면 훨씬 쉬워요.'], done: '모양이 풀리지 않고 겉이 매끈하면 OK.' },
    en: { how: ['Roll while the bottom is half set so it sticks to itself.', 'Use a spatula and chopsticks together — it is much easier.'], done: 'It holds its shape and looks smooth.' },
    ja: { how: ['下が半熟のうちに巻くとくっつきます。', 'へらと菜箸を両方使うと楽です。'], done: '形がくずれず、表面がなめらかならOK。' } });
  def('cool', { kw: { ko: /식혀|식힌|한 김/, en: /\b(let (it )?cool|cool (a little|slightly|and)|, cool\b|chill\b|rest briefly|rest before)/i, ja: /冷ま|粗熱/ },
    ko: { how: ['바로 자르면 모양이 흐트러져요. 잠깐 기다려요.'], done: '손으로 만져도 뜨겁지 않으면 OK.' },
    en: { how: ['Cutting it hot makes it fall apart, so wait a moment.'], done: 'It is no longer hot to the touch.' },
    ja: { how: ['熱いうちに切ると形がくずれます。少し待ちましょう。'], done: 'さわって熱くなければOK。' } });
  def('plate', { kw: { ko: /담아|담고|올려|얹|뿌려|곁들|완성|마무리|먹어요|불을 끄|떨어뜨려|둘러/, en: /\b(serve|top|sprinkle|garnish|spoon .* over|drizzle|place|turn off the heat|move to a plate|eat|finish with|put .* on|arrange|stack|build|spoon onto|pour over|slide onto)\b/i, ja: /盛|のせ|かけ|ふり|添え|仕上|火を止|散らす|注ぎ|ふる/ },
    ko: { how: ['그릇을 미리 꺼내 두면 따뜻할 때 바로 담을 수 있어요.', '참깨·파 같은 고명은 맨 마지막에 올려야 보기 좋아요.'] },
    en: { how: ['Have the plate ready so you can serve while it is hot.', 'Add garnishes like sesame or green onion last so they look fresh.'] },
    ja: { how: ['器を先に出しておくと、熱いうちに盛れます。', 'ごまやねぎなどは最後にのせると見た目がきれい。'] } });

  const ORDER = ['soak', 'rinse', 'mince', 'cut', 'grate', 'salt', 'drain', 'coat', 'marinate', 'mix', 'boilcook', 'blanch', 'deepfry', 'scramble', 'stirfry', 'panfry', 'toast', 'warm', 'boil', 'simmer', 'steam', 'bake', 'micro', 'shape', 'roll', 'season', 'cool', 'plate'];
  const COOKING = { toast: 1, boilcook: 1, warm: 1, scramble: 1, blanch: 1, deepfry: 1, stirfry: 1, panfry: 1, boil: 1, simmer: 1, steam: 1, bake: 1, micro: 1, roll: 1 };

  const WARN = {
    knife: { ko: '칼질할 때는 칼날 쪽으로 손가락이 가지 않게 천천히 해요.', en: 'Go slowly and keep your fingers away from the blade.', ja: '刃の先に指がいかないよう、ゆっくり切りましょう。' },
    oil: { ko: '물기 있는 재료가 들어가면 기름이 튀어요. 팬에서 한 걸음 물러서서 넣어요.', en: 'Wet food makes oil spit — step back a little as you add it.', ja: '水気があると油がはねます。少し離れて入れましょう。' },
    hot: { ko: '끓는 물은 손잡이를 안쪽으로 돌려 두고, 김에 데지 않게 조심해요.', en: 'Turn the pot handle inward and watch out for steam burns.', ja: '鍋の取っ手は内側に向け、湯気でやけどしないように。' },
    burn: { ko: '국물이 줄어들수록 금방 탈 수 있어요. 자리를 비우지 마세요.', en: 'As the liquid reduces it can burn fast — stay by the stove.', ja: '煮汁が減ると急にこげます。火のそばを離れないで。' },
    deepfry: { ko: '튀김 기름은 아주 뜨거워요. 물이 한 방울도 들어가지 않게 하고, 불을 켠 채 자리를 뜨지 마세요.', en: 'Frying oil is very hot. Keep every drop of water away and never leave it unattended.', ja: '揚げ油はとても熱いです。水を入れないよう注意し、火をつけたまま離れないで。' },
    steam: { ko: '뚜껑이나 랩을 열 때 뜨거운 김이 확 나와요. 얼굴 반대쪽으로 열어요.', en: 'Hot steam rushes out when you open the lid or wrap — open it away from your face.', ja: 'ふたやラップを開けると熱い蒸気が出ます。顔から離して開けて。' },
    grate: { ko: '강판에 손이 긁히기 쉬워요. 끝까지 갈지 말고 작아지면 멈춰요.', en: 'Graters scrape knuckles easily — stop before the piece gets too small.', ja: 'おろし金で指をけずりやすいので、小さくなったら止めましょう。' },
    oven: { ko: '오븐 안과 그릇은 아주 뜨거워요. 맨손으로 만지지 마세요.', en: 'The oven and dish are very hot — never touch them bare-handed.', ja: 'オーブンの中と器はとても熱いです。素手でさわらないで。' }
  };

  const TOOLS = {
    knife: { ko: '칼·도마', en: 'Knife & board', ja: '包丁・まな板' }, bowl: { ko: '큰 그릇', en: 'Mixing bowl', ja: 'ボウル' },
    spoon: { ko: '계량스푼', en: 'Measuring spoons', ja: '計量スプーン' }, pot: { ko: '냄비', en: 'Pot', ja: '鍋' },
    pan: { ko: '프라이팬', en: 'Frying pan', ja: 'フライパン' }, spatula: { ko: '나무 주걱', en: 'Wooden spatula', ja: '木べら' },
    turner: { ko: '뒤집개', en: 'Turner', ja: 'フライ返し' }, sieve: { ko: '체(소쿠리)', en: 'Sieve', ja: 'ざる' },
    paper: { ko: '키친타월', en: 'Paper towels', ja: 'キッチンペーパー' }, tongs: { ko: '집게', en: 'Tongs', ja: 'トング' },
    lid: { ko: '뚜껑', en: 'Lid', ja: 'ふた' }, oven: { ko: '오븐', en: 'Oven', ja: 'オーブン' }, mitt: { ko: '오븐 장갑', en: 'Oven mitts', ja: 'ミトン' },
    micro: { ko: '전자레인지', en: 'Microwave', ja: '電子レンジ' }, toaster: { ko: '토스터', en: 'Toaster', ja: 'トースター' }, grater: { ko: '강판', en: 'Grater', ja: 'おろし金' }
  };

  const HEAT = {
    low: { n: 1, ko: '약불', en: 'Low heat', ja: '弱火', d: { ko: '불꽃이 냄비 바닥에 닿지 않을 만큼 작게', en: 'A small flame that does not touch the pan', ja: '炎が鍋底に当たらないくらい' } },
    midlow: { n: 1.5, ko: '중약불', en: 'Medium-low', ja: '中弱火', d: { ko: '약불과 중불 사이', en: 'Between low and medium', ja: '弱火と中火の間' } },
    mid: { n: 2, ko: '중불', en: 'Medium heat', ja: '中火', d: { ko: '불꽃 끝이 냄비 바닥에 살짝 닿을 정도', en: 'Flame tips just touch the bottom of the pan', ja: '炎の先が鍋底に軽く当たるくらい' } },
    midhigh: { n: 2.5, ko: '중강불', en: 'Medium-high', ja: '中強火', d: { ko: '중불보다 조금 세게', en: 'A bit stronger than medium', ja: '中火より少し強め' } },
    high: { n: 3, ko: '센불', en: 'High heat', ja: '強火', d: { ko: '불꽃이 냄비 바닥 전체에 닿을 만큼 세게', en: 'Flames cover the whole bottom of the pan', ja: '炎が鍋底全体に当たるくらい' } }
  };
  const HEATKW = [
    ['midlow', { ko: /중약불|중간 약불/, en: /medium[- ]low/i, ja: /中弱火/ }],
    ['midhigh', { ko: /중강불|중센불/, en: /medium[- ]high/i, ja: /中強火/ }],
    ['low', { ko: /약불|약한 불|약하게 줄|불을 줄/, en: /\blow heat|\blow\b/i, ja: /弱火/ }],
    ['high', { ko: /센 ?불|강불|센불/, en: /high heat|\bhigh\b/i, ja: /強火/ }],
    ['mid', { ko: /중불|중간 불/, en: /medium heat|\bmedium\b/i, ja: /中火/ }]
  ];

  /* 요리 용어 풀이 */
  const GLOSS = {
    ko: [
      [/데쳐|데치/, '데치기', '끓는 물에 재료를 잠깐 넣었다가 바로 건지는 거예요. 색이 선명해지고 숨이 살짝 죽어요.'],
      [/졸여|졸이|조려/, '졸이기', '국물이 줄어들 때까지 약하게 끓여 맛을 진하게 만드는 거예요.'],
      [/재워|재우/, '재우기', '양념에 버무려 잠시 두어 맛이 속까지 배게 하는 거예요.'],
      [/밑간/, '밑간', '요리하기 전에 소금·후추 등으로 미리 살짝 간을 해 두는 거예요.'],
      [/한소끔/, '한소끔', '한 번 부르르 끓어오를 정도로만 끓이는 거예요.'],
      [/숨이 죽/, '숨이 죽다', '채소가 열이나 소금 때문에 부드러워지고 숨이 빠져 축 늘어지는 상태예요.'],
      [/옷을 입/, '옷을 입히다', '재료 겉에 가루나 계란물을 얇게 묻히는 거예요.'],
      [/어슷/, '어슷썰기', '재료를 비스듬하게 기울여 써는 방법이에요. 파를 이렇게 많이 썰어요.'],
      [/채 ?썰|채썰/, '채썰기', '얇게 썬 것을 겹쳐 놓고 다시 가늘고 길게 써는 방법이에요.'],
      [/깍둑/, '깍둑썰기', '주사위처럼 네모나게 써는 방법이에요.'],
      [/송송/, '송송 썰기', '파 같은 재료를 동그랗게 얇게 써는 방법이에요.'],
      [/다져|다지/, '다지기', '아주 잘게 써는 거예요. 쌀알 크기 정도면 돼요.'],
      [/노릇/, '노릇하다', '겉이 연한 갈색으로 맛있게 구워진 색이에요.'],
      [/팔팔/, '팔팔 끓이다', '큰 거품이 쉬지 않고 올라오도록 세게 끓이는 거예요.'],
      [/한 김/, '한 김 식히다', '뜨거운 김이 한 번 빠질 정도로 잠깐 식히는 거예요.'],
      [/국간장/, '국간장', '국에 쓰는 색이 연하고 짠 간장이에요. 없으면 진간장을 조금만 써요.'],
      [/물엿|올리고당/, '물엿·올리고당', '끈적한 단맛 양념이에요. 윤기가 나요. 없으면 설탕을 조금 써요.'],
      [/전분물/, '전분물', '전분과 물을 섞은 것이에요. 넣으면 국물이 걸쭉해져요.'],
      [/쌀뜨물/, '쌀뜨물', '쌀을 씻을 때 나오는 뿌연 두 번째 물이에요. 국물이 구수해져요.'],
      [/육수/, '육수', '멸치·다시마·고기 등을 끓여 맛을 낸 국물이에요. 시판 육수나 코인 육수도 괜찮아요.'],
      [/속뚜껑/, '속뚜껑', '냄비 안 재료 위에 바로 얹는 작은 뚜껑이에요. 없으면 종이 포일을 냄비 크기로 잘라 덮어도 돼요.'],
      [/맛술|미림/, '맛술', '요리용 술이에요. 잡내를 없애고 단맛을 내요. 없으면 빼도 돼요.']
    ],
    en: [
      [/blanch/i, 'Blanch', 'Dip food into boiling water for a short time, then lift it out right away.'],
      [/simmer/i, 'Simmer', 'Cook gently so only small bubbles rise — not a hard boil.'],
      [/reduce/i, 'Reduce', 'Cook a liquid uncovered until some of it evaporates and the flavor gets stronger.'],
      [/marinate/i, 'Marinate', 'Coat food in a sauce and let it sit so the flavor soaks in.'],
      [/saut[eé]/i, 'Sauté', 'Cook quickly in a little oil over fairly high heat, stirring often.'],
      [/sear/i, 'Sear', 'Brown the surface over high heat without moving it around.'],
      [/mince/i, 'Mince', 'Chop into very tiny pieces, about the size of a grain of rice.'],
      [/dice/i, 'Dice', 'Cut into small even cubes, like dice.'],
      [/julienne|matchstick/i, 'Julienne', 'Cut into long thin strips like matchsticks.'],
      [/fold/i, 'Fold', 'Mix gently by lifting from the bottom and turning over, so the mixture stays airy.'],
      [/whisk/i, 'Whisk', 'Beat quickly with a whisk or fork to blend and add air.'],
      [/al dente/i, 'Al dente', 'Pasta cooked until tender but still slightly firm in the middle.'],
      [/zest/i, 'Zest', 'The thin colored outer skin of citrus, finely grated.'],
      [/deglaze/i, 'Deglaze', 'Add liquid to a hot pan and scrape up the browned bits for flavor.'],
      [/golden/i, 'Golden brown', 'A light, toasty brown color — cooked and tasty, not burnt.'],
      [/broth|stock/i, 'Stock / broth', 'A flavored liquid made by simmering bones or vegetables. Store-bought is fine.'],
      [/slurry/i, 'Slurry', 'Starch stirred into cold water. Adding it thickens a sauce.']
    ],
    ja: [
      [/下ゆで|湯通し/, '下ゆで・湯通し', 'さっとゆでて、すぐにとり出すこと。'],
      [/ひと煮立ち/, 'ひと煮立ち', '一度ぐらっと沸いたら、それでOKという意味です。'],
      [/煮詰/, '煮詰める', '汁けが少なくなるまで煮て、味を濃くすること。'],
      [/下味/, '下味', '調理の前に、塩などで軽く味をつけておくこと。'],
      [/みじん切り/, 'みじん切り', '米粒くらいに細かく刻むこと。'],
      [/小口切り/, '小口切り', 'ねぎなどを端から薄い輪切りにすること。'],
      [/千切り|細切り/, '千切り', '薄切りを重ね、さらに細長く切ること。'],
      [/乱切り/, '乱切り', '回しながら斜めに切って、形を不ぞろいにすること。'],
      [/斜め切り/, '斜め切り', '包丁を斜めに入れて切ること。'],
      [/粗熱/, '粗熱をとる', '手でさわれるくらいまで冷ますこと。'],
      [/水気をき|水けをき/, '水気をきる', 'ざるやペーパーで水分をとること。'],
      [/鍋肌/, '鍋肌', '鍋やフライパンの内側のふちのこと。そこに調味料を回すと香ばしくなります。'],
      [/落としぶた|落し蓋/, '落としぶた', '材料に直接のせる小さなふた。少ない煮汁でも味がしみます。'],
      [/あく/, 'あく', '煮たときに浮く泡。お玉ですくってとります。'],
      [/こんがり/, 'こんがり', 'きつね色においしそうに焼けた状態です。'],
      [/だし/, 'だし', '昆布やかつお節などでとったスープ。顆粒だしでもOK。'],
      [/みりん/, 'みりん', '甘みとつやを出す調味料。なければ砂糖少々で。']
    ]
  };

  /* 분량 말을 초보용으로 풀기 */
  const MEAS = {
    ko: [[/약간|조금|한 ?꼬집/, '엄지와 검지로 한 꼬집'], [/적당량|기호에 따라|취향/, '맛을 보며 원하는 만큼'], [/넉넉히/, '팬 바닥이 다 덮일 만큼'], [/작은술/, '찻숟가락 1번 ≈ 5ml'], [/큰술/, '밥숟가락 수북이 ≈ 15ml'], [/컵/, '1컵 = 종이컵 가득 ≈ 200ml'], [/모\b|1모/, '두부 1모 ≈ 300g']],
    en: [[/a little|a pinch|pinch/i, 'What you can pick up between thumb and finger'], [/to taste/i, 'Add a bit, taste, adjust'], [/plenty/i, 'Enough to cover the bottom of the pan'], [/tsp/i, '1 tsp ≈ 5 ml'], [/tbsp/i, '1 tbsp ≈ 15 ml (3 tsp)'], [/cup/i, '1 cup ≈ 240 ml']],
    ja: [[/少々|ひとつまみ/, '親指と人さし指でひとつまみ'], [/適量|お好み/, '味見しながら好みの量'], [/多め/, 'フライパンの底が全部おおわれるくらい'], [/小さじ/, '小さじ1 = 5ml'], [/大さじ/, '大さじ1 = 15ml'], [/カップ/, '1カップ = 200ml']]
  };
  const MBOX = {
    ko: '<b>계량 도우미</b><br>1큰술 = 밥숟가락 수북이 (15ml)<br>1작은술 = 찻숟가락 1번 (5ml)<br>1컵 = 종이컵 가득 (200ml)<br>약간 = 엄지와 검지로 한 꼬집',
    en: '<b>Measuring help</b><br>1 tbsp = 15 ml = 3 tsp<br>1 tsp = 5 ml<br>1 cup ≈ 240 ml<br>A pinch = what fits between thumb and finger',
    ja: '<b>計量のめやす</b><br>大さじ1 = 15ml<br>小さじ1 = 5ml<br>1カップ = 200ml<br>少々 = 親指と人さし指でひとつまみ'
  };
  const UI = {
    ko: { tools: '도구', ingCk: '재료 · 챙기면 눌러서 체크', how: '이렇게 하세요', done: '다 됐다는 신호', warn: '조심하세요', ready: '먼저 준비해요', tapWord: '밑줄 친 말을 누르면 뜻이 나와요' },
    en: { tools: 'Tools', ingCk: 'Ingredients · tap to check off', how: 'How to do it', done: 'How you know it is done', warn: 'Be careful', ready: 'Get ready first', tapWord: 'Tap underlined words to see what they mean' },
    ja: { tools: '道具', ingCk: '材料 · そろったらタップ', how: 'やりかた', done: 'できあがりのサイン', warn: '気をつけて', ready: 'まずは準備', tapWord: '下線の言葉をタップすると意味が出ます' }
  };

  /* 추가 언어(window.COOK_EXT)를 기존 사전에 합침. 빠진 조리법은 그 언어에서 찾지 않음 */
  const EXT = window.COOK_EXT || {};
  Object.keys(EXT).forEach(l => {
    const x = EXT[l], src = K;
    Object.keys(src).forEach(k => { const t = x.K[k]; src[k].kw[l] = t ? t.kw : /(?!)/; src[k][l] = t ? { how: t.how, done: t.done, warn: t.warn } : { how: [] }; if (t && t.heat) (src[k].heatL = src[k].heatL || {})[l] = t.heat; });
    Object.keys(HEAT).forEach(k => { HEAT[k][l] = x.heat[k][0]; HEAT[k].d[l] = x.heat[k][1]; });
    HEATKW.forEach(([k, m]) => { m[l] = x.heatkw[k]; });
    GLOSS[l] = x.gloss; MEAS[l] = x.meas; MBOX[l] = x.mbox; UI[l] = x.ui;
    Object.keys(WARN).forEach(k => { WARN[k][l] = x.warn[k] || WARN[k].en; });
    Object.keys(TOOLS).forEach(k => { TOOLS[k][l] = x.tools[k] || TOOLS[k].en; });
  });
  function lang(L) { return L === 'en' || L === 'ja' || EXT[L] ? L : 'ko'; }
  function detect(text, L, ctx) {
    const l = lang(L), out = [];
    ORDER.forEach(k => { const re = K[k].kw[l]; if (re && re.test(text)) out.push(k); });
    // 끓이기·졸이기가 함께 잡히면 졸이기만, 다지기·썰기는 다지기만
    const has = k => out.includes(k), rm = k => { const i = out.indexOf(k); if (i >= 0) out.splice(i, 1); };
    if (has('mince')) rm('cut'); if (has('simmer')) rm('boil'); if (has('blanch')) rm('boil'); if (has('deepfry')) rm('panfry');
    if (has('stirfry') && has('panfry') && l === 'en') rm('panfry'); if (has('toast')) rm('panfry');
    if (has('coat') && /(소스|양념|sauce|marinade|たれ|ソース).{0,12}(묻혀|coat|からめ)|\bcoat .{0,20}(marinade|sauce)/i.test(text)) { rm('coat'); if (!has('mix')) out.push('mix'); }
    if (has('stirfry')) rm('panfry'); if (has('scramble')) { rm('panfry'); rm('stirfry'); rm('mix'); }
    if (has('boilcook')) { rm('blanch'); rm('boil'); } if (has('coat')) rm('soak'); if (has('deepfry')) rm('panfry'); if (has('salt')) rm('drain'); if (has('warm')) rm('boil'); if (has('shape')) rm('coat'); if (has('grate')) rm('shape');
    if (ctx && ctx.oven && has('panfry')) { rm('panfry'); if (!has('bake')) out.push('bake'); }
    return out;
  }
  function heatOf(text, L, techs) {
    const l = lang(L);
    for (const [k, m] of HEATKW) if (m[l].test(text)) return k;
    for (const t of techs) if (K[t].heat) return (K[t].heatL && K[t].heatL[l]) || K[t].heat;
    return null;
  }
  function step(text, L, ctx) {
    const l = lang(L), techs = detect(text, L, ctx), how = [];
    techs.slice(0, 2).forEach((t, i) => K[t][l].how.slice(0, techs.length > 1 ? 2 : 3).forEach(s => how.push(s)));
    const main = techs.filter(t => COOKING[t]).pop() || techs.filter(t => K[t][l].done).pop();
    const wk = techs.map(t => K[t][l].warn).find(Boolean);
    return { techs, heat: heatOf(text, L, techs), how: how.slice(0, 3), done: main ? K[main][l].done : null, warn: wk ? WARN[wk][l] : null };
  }
  function tools(texts, ingAll, L) {
    const l = lang(L), set = [];
    texts.forEach(t => detect(t, L).forEach(k => (K[k].tools || []).forEach(x => { if (!set.includes(x)) set.push(x); })));
    const meas = /큰술|작은술|tbsp|tsp|大さじ|小さじ|大匙|小匙/i;
    if (ingAll.some(a => meas.test(a[1] || '')) && !set.includes('spoon')) set.push('spoon');
    return set.map(k => TOOLS[k][l]);
  }
  function measHint(amt, L) { const l = lang(L); for (const [re, s] of MEAS[l]) if (re.test(amt || '')) return s; return ''; }
  function clean(n) { return String(n).replace(/^[^:：]*[:：]\s*/, '').replace(/\(.*?\)|（.*?）/g, '').split(/[·&,、・]| and | or /)[0].trim(); }
  function uses(text, ingAll) {
    const out = [];
    const low = text.toLowerCase();
    ingAll.forEach(a => { const n = clean(a[0]).toLowerCase(); if (!n || !a[1]) return;
      let i = low.indexOf(n), ok = false;
      while (i >= 0 && !ok) { const nx = low.charAt(i + n.length), pv = low.charAt(i - 1);
        ok = n.length >= 2 ? !/[a-z]/.test(pv) : /^[\s을를이에과와은도,.]?$/.test(nx) && !/[가-힣]/.test(pv);
        if (n.length >= 2 && /[가-힣]/.test(n) && /[기]/.test(nx) && n.length <= 1) ok = false;
        i = low.indexOf(n, i + 1); }
      if (ok && !out.some(o => o[0].toLowerCase() === n)) out.push([clean(a[0]), a[1]]); });
    const res = out.filter(o => !out.some(q => q !== o && q[0].length > o[0].length && q[0].toLowerCase().includes(o[0].toLowerCase())));
    return res.slice(0, 4);
  }
  function gloss(html, L) {
    const l = lang(L), seen = {};
    GLOSS[l].forEach(([re, w, d], i) => {
      if (seen[w]) return;
      const g = new RegExp(re.source, re.flags.includes('i') ? 'i' : '');
      const m = html.match(g); if (!m) return; seen[w] = 1;
      html = html.replace(g, '<u class="gw" data-gw="' + i + '">' + m[0] + '</u>');
    });
    return html;
  }
  function glossDef(i, L) { const g = GLOSS[lang(L)][i]; return g ? { w: g[1], d: g[2] } : null; }
  window.COOKHELP = { step, tools, measHint, uses, gloss, glossDef, HEAT, UI, MBOX, lang };
})();
