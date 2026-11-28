'use strict';

const official = 'https://techpro.tp.edu.tw/static/information/';

const companions = {
  penguin: { name: '企鵝', role: '任務領航員', message: '準備好了嗎？選一站出發吧！' },
  giraffe: { name: '長頸鹿', role: '查證觀察員', message: '路上有線索，記得停下來觀察！' },
};

const worlds = {
  v4: {
    id: 'v4', label: '第四版', title: '漁村群島', image: 'island',
    intro: '從港口出發，練習看懂網路資訊、保護個資，成為友善的數位公民。',
    zones: [
      { name: '漁村港口', topic: '媒體識讀與著作權', symbol: '⚓', levels: ['v4-media', 'v4-copy'] },
      { name: '科技島', topic: '虛擬體驗與人工智慧', symbol: '🔭', levels: ['v4-ar', 'v4-aiot'] },
      { name: '守密島', topic: '個資保護與數位身分', symbol: '🔐', levels: ['v4-data', 'v4-id'] },
      { name: '友善灣', topic: '網路霸凌與健康習慣', symbol: '☀', levels: ['v4-bully', 'v4-play'] },
      { name: '燈塔宮殿', topic: '全版總複習', symbol: '🏰', levels: ['v4-final'] },
    ],
  },
  v5: {
    id: 'v5', label: '第五版', title: '未來城市', image: 'city',
    intro: '走進 AI 實驗室、數位街區和太空站，學會在新科技中做出安全的選擇。',
    zones: [
      { name: 'AI 實驗室', topic: '生成式 AI 與使用規範', symbol: '🤖', levels: ['v5-ai1', 'v5-ai2'] },
      { name: '安全街區', topic: '網路風險與防詐', symbol: '🛡', levels: ['v5-net1', 'v5-net2'] },
      { name: '虛擬展館', topic: '數位身分與虛擬資產', symbol: '🌐', levels: ['v5-vr1', 'v5-vr2'] },
      { name: '創作工坊', topic: '著作權與肖像尊重', symbol: '🎨', levels: ['v5-copy'] },
      { name: '太空站', topic: '元宇宙延伸任務', symbol: '🪐', levels: ['v5-meta1', 'v5-meta2'] },
      { name: '城市控制塔', topic: '全版總複習', symbol: '🏙', levels: ['v5-final'] },
    ],
  },
};

const lesson = (number, title, objective, file, video, pdf = file) => {
  const fourth = video.startsWith('v4');
  const folder = fourth ? ['資訊素養-第四版-國小'] : video === 'v5es1' || video === 'v5es2' ? ['第1期-元宇宙教材'] : [];
  return {
    number, title, objective, file,
    video: official + video,
    pdf: 'https://techpro.tp.edu.tw/techpro-server/repository/static/' + [...folder, pdf].map(encodeURIComponent).join('/'),
  };
};

const missions = {
  'v4-media': lesson('1-1', '網紅世界停看聽', '查證網路影片與貼文，練習尊重創作者。', '1-1網紅世界停看聽.pdf', 'v4es1'),
  'v4-copy': lesson('1-2', '網路世界易侵權', '使用網路圖片、音樂與文字前，先確認授權。', '1-2 網路世界易侵權.pdf', 'v4es2'),
  'v4-ar': lesson('2-1', '虛擬體驗新時代', '分辨 AR 和 VR，知道使用沉浸設備的注意事項。', '2-1虛擬體驗新時代.pdf', 'v4es3'),
  'v4-aiot': lesson('2-2', 'AIoT 新世代', '認識人工智慧、物聯網及它們的日常應用。', '2-2AIoT新世代.pdf', 'v4es4'),
  'v4-data': lesson('3-1', '個資安全你我他', '辨認個人資料，練習保護自己與親友的資訊。', '3-1個資安全你我他.pdf', 'v4es5'),
  'v4-id': lesson('3-2', '數位身分大祕寶', '保護帳號和數位身分，尊重別人的資料。', '3-2數位身分大祕寶.pdf', 'v4es6'),
  'v4-bully': lesson('4-1', '網路人際零霸凌', '在群組裡友善互動，知道遇到霸凌時如何求助。', '4-1網路人際零霸凌.pdf', 'v4es7'),
  'v4-play': lesson('4-2', '網路手遊勿沉迷', '觀察遊戲習慣，安排休息並為自己訂出合理規則。', '4-2網路手遊勿沈迷.pdf', 'v4es8', '4-2網路手遊勿沉迷.pdf'),
  'v4-final': { title: '燈塔宮殿總複習', objective: '把查證、授權、個資保護和健康習慣用在新情境。', final: true },
  'v5-ai1': lesson('01', 'AI 未來新世界・上集', '看看生成式 AI 如何創作，練習查證有圖有聲的內容。', '02AI未來新世界-國小組-上集.pdf', 'v5es3-0119'),
  'v5-ai2': lesson('02', 'AI 未來新世界・下集', '判斷比賽中的 AI 使用規則，練習誠實揭露。', '03AI未來新世界-國小組-下集.pdf', 'v5es4-0119'),
  'v5-net1': lesson('03', '網路犯罪大挑戰・上集', '辨識利用信任的誘騙，保護私密影像。', '04網路世界大挑戰-國小組-上集.pdf', 'v5es5-0119'),
  'v5-net2': lesson('04', '網路犯罪大挑戰・下集', '防範網路詐騙，留意分享和寄送資料時的風險。', '05網路世界大挑戰-國小組-下集.pdf', 'v5es6-0119'),
  'v5-vr1': lesson('05', '虛擬世界任遨遊・上集', '了解數位足跡、帳號與虛擬資產如何受到保護。', '07虛擬世界任遨遊-國小版-上集(1108修).pdf', 'v5es7-0119'),
  'v5-vr2': lesson('06', '虛擬世界任遨遊・下集', '認識區塊鏈和數位分身，判斷可以公開哪些資料。', '06虛擬世界任遨遊-國小版-下集(1108修).pdf', 'v5es8-0119'),
  'v5-copy': lesson('07', '數位智財創用趣', '在創作貼圖時確認素材授權，尊重他人的肖像。', '08數位智財創用趣-國小版.pdf', 'v5es9-0119'),
  'v5-meta1': { ...lesson('延伸 1', '新興科技元宇宙', '分辨虛擬與實體體驗，認識 VR、AR 和 MR 的生活應用。', '元宇宙電子教材-國小篇-新興科技元宇宙.pdf', 'v5es1'), extra: true },
  'v5-meta2': { ...lesson('延伸 2', '數位世界新秩序', '在虛擬空間尊重同伴、保護隱私並負責任地互動。', '元宇宙電子教材-國小篇-數位世界新秩序.pdf', 'v5es2'), extra: true },
  'v5-final': { title: '城市控制塔總複習', objective: '結合 AI 使用規則、防詐、數位資產保護和創作倫理。', final: true },
};
