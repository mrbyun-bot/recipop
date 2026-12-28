/* Recipop — 나라별 음식 팩을 짧은 형식으로 등록하는 공통 틀
 * addPack(팩 코드, 원래 언어, { ing: {재료: {언어: 이름}}, s1: '재료…', s2: '재료…' }, 요리들)
 * 요리: [id, '필요한 재료', '그릇|바탕색|고명', 인분, 분, 난이도(0·1), '단계번호:초 …', { 언어: '이름#재료=양|…#양념=양|…#단계|…#팁' }]
 * 냉장고 이름·손님 이름·인분·시간 표기는 언어마다 한 번만 적는다(WORLD). */
window.PACKS = window.PACKS || {}; window.TR = window.TR || {};
(function () {
  const W = window.WORLD = {
    ko: { serv: n => n + '인분', time: n => n + '분', lv: ['쉬움', '보통'], st: ['원룸 냉장고', '온 가족 큰 냉장고'], who: ['옆집 대학생', '야근한 언니', '경비 아저씨', '꼬마', '헬스하는 오빠', '자취생', '배고픈 고등학생', '캠핑 다녀온 부부', '할머니', '배달 기사님'] },
    en: { serv: n => (n === 1 ? '1 serving' : n + ' servings'), time: n => n + ' min', lv: ['Easy', 'Medium'], st: ['Studio Apartment Fridge', 'Family Kitchen Fridge'], who: ['College kid next door', 'Night-shift nurse', 'Mail carrier', 'Little one', 'Gym buddy', 'Solo cook', 'Hungry teen', 'Camping couple', 'Grandma', 'Delivery driver'] },
    ja: { serv: n => n + '人分', time: n => n + '分', lv: ['かんたん', 'ふつう'], st: ['ひとり暮らしの冷蔵庫', '家族の大きな冷蔵庫'], who: ['となりの大学生', '残業帰りの会社員', '郵便屋さん', 'ちびっこ', 'ジム仲間', 'ひとり暮らしさん', '腹ペコの高校生', 'キャンプ帰りの夫婦', 'おばあちゃん', '配達ドライバー'] },
    zh: { serv: n => n + '人份', time: n => n + '分鐘', lv: ['簡單', '普通'], st: ['小套房冰箱', '全家的大冰箱'], who: ['隔壁大學生', '加班的姐姐', '管理員伯伯', '小朋友', '健身的哥哥', '租屋族', '肚子餓的高中生', '露營回來的夫妻', '阿嬤', '外送員'] },
    th: { serv: n => n + ' ที่', time: n => n + ' นาที', lv: ['ง่าย', 'ปานกลาง'], st: ['ตู้เย็นห้องเช่า', 'ตู้เย็นใหญ่ของครอบครัว'], who: ['นักศึกษาข้างห้อง', 'พี่สาวเลิกงานดึก', 'ลุงยาม', 'หนูน้อย', 'เพื่อนที่ยิม', 'คนอยู่หอ', 'เด็กมัธยมหิวข้าว', 'คู่รักกลับจากแคมป์', 'คุณยาย', 'พี่ไรเดอร์'] },
    vi: { serv: n => n + ' phần', time: n => n + ' phút', lv: ['Dễ', 'Vừa'], st: ['Tủ lạnh phòng trọ', 'Tủ lạnh lớn gia đình'], who: ['Bạn sinh viên cạnh nhà', 'Chị vừa tăng ca', 'Bác bảo vệ', 'Bé con', 'Bạn tập gym', 'Người ở trọ', 'Học sinh đói bụng', 'Vợ chồng đi cắm trại', 'Bà ngoại', 'Anh giao hàng'] },
    id: { serv: n => n + ' porsi', time: n => n + ' menit', lv: ['Mudah', 'Sedang'], st: ['Kulkas Kamar Kos', 'Kulkas Besar Keluarga'], who: ['Mahasiswa sebelah', 'Kakak pulang lembur', 'Pak satpam', 'Si kecil', 'Teman gym', 'Anak kos', 'Pelajar lapar', 'Pasangan habis kemah', 'Nenek', 'Kurir paket'] },
    es: { serv: n => (n === 1 ? '1 porción' : n + ' porciones'), time: n => n + ' min', lv: ['Fácil', 'Media'], st: ['Refri del depa', 'Refri grande familiar'], who: ['Vecino universitario', 'Enfermera de noche', 'Cartero', 'Peque', 'Amigo del gym', 'Quien vive solo', 'Joven con hambre', 'Pareja campista', 'Abuelita', 'Repartidor'] },
    pt: { serv: n => (n === 1 ? '1 porção' : n + ' porções'), time: n => n + ' min', lv: ['Fácil', 'Médio'], st: ['Geladeira da quitinete', 'Geladeira da família'], who: ['Vizinho universitário', 'Enfermeira do plantão', 'Carteiro', 'Pequenino', 'Amigo da academia', 'Quem mora sozinho', 'Jovem com fome', 'Casal do camping', 'Vovó', 'Entregador'] },
    hi: { serv: n => n + ' लोगों के लिए', time: n => n + ' मिनट', lv: ['आसान', 'मध्यम'], st: ['छोटे कमरे का फ्रिज', 'परिवार का बड़ा फ्रिज'], who: ['पड़ोस का छात्र', 'देर से लौटी दीदी', 'गार्ड अंकल', 'नन्हा बच्चा', 'जिम वाला दोस्त', 'अकेले रहने वाले', 'भूखा छात्र', 'कैंपिंग से लौटा जोड़ा', 'दादी', 'डिलीवरी वाले भैया'] }
  };
  const pairs = s => (s ? s.split('|').map(x => { const i = x.indexOf('='); return i < 0 ? [x.trim(), ''] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }) : []);
  window.addPack = function (code, nat, def, rows) {
    const cut = rows.map(r => { const o = {}; Object.keys(r[7]).forEach(l => { const p = r[7][l].split('#'); o[l] = { n: p[0], ing: pairs(p[1]), sauce: pairs(p[2]), st: p[3].split('|').map(x => x.trim()), tip: p[4] }; }); return o; });
    const s1 = def.s1.split(' '), s2 = s1.concat(def.s2.split(' ')), ING = {};
    s2.forEach(k => { ING[k] = { n: def.ing[k][nat] }; });
    window.PACKS[code] = {
      STAGE_DAY: [1, 11], ING, WHO: W[nat].who,
      STAGES: [{ n: W[nat].st[0], at: 0, ing: s1 }, { n: W[nat].st[1], at: 120, ing: s2 }],
      RECIPES: rows.map((r, i) => { const x = cut[i][nat], a = r[2].split('|'), sec = {};
        if (r[6]) r[6].split(' ').forEach(q => { const z = q.split(':'); sec[z[0]] = +z[1]; });
        return { id: r[0], n: x.n, need: r[1].split(' '), art: { v: a[0], base: a[1], top: a[2].split(' ') },
          real: { serv: W[nat].serv(r[3]), time: W[nat].time(r[4]), lv: W[nat].lv[r[5]], ing: x.ing, sauce: x.sauce, steps: x.st.map((t, j) => (sec[j + 1] ? { t, sec: sec[j + 1] } : { t })), tip: x.tip } }; })
    };
    const TR = window.TR[code] = window.TR[code] || {};
    Object.keys(cut[0]).filter(l => l !== nat).forEach(l => {
      const R = {}, I = {}; s2.forEach(k => { I[k] = def.ing[k][l]; });
      rows.forEach((r, i) => { const x = cut[i][l]; if (x) R[r[0]] = [x.n, W[l].serv(r[3]), W[l].time(r[4]), W[l].lv[r[5]], x.ing, x.sauce, x.st, x.tip]; });
      TR[l] = { ING: I, STAGES: W[l].st, WHO: W[l].who, R };
    });
  };
})();
