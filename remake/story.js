'use strict';
/* 第一章「異界的旅人」・第一段 */
const newGame = () => ({ v: 1, name: '小晨', map: 'home', x: 1, y: 4, d: 'r', lv: 1, ex: 0, pt: 0, hp: 50, mp: 16, gold: 100, bag: { potion: 0, ether: 0 }, eq: {}, sk: { cut: { lv: 1, p: '' } }, fl: {}, got: {}, run: false, mute: false });
const save = () => { if (G && G.fl.woke) store.set(G); };
function* black(...L) { const f = fade.a; blackT = true; fade.a = 1; for (const s of L) { const B = { L: wrap(s, W - 40, 12), go: false, t: 0 }; blk = B; while (!B.go) { B.t++; yield; } } blk = null; blackT = false; fade.a = f; }
let blk = null, blackT = false;
function* fight(list, o = {}) { const mu = Music.n; Music.play(null); SE.enc(); for (let i = 0; i < 3; i++) { fade.c = '#fff'; fade.a = .6; yield* wait(3); fade.a = 0; yield* wait(3); } for (let i = 0; i <= 18; i++) { bars = i / 18; yield; } const b = new Battle(list, o), old = scene; scene = b; Music.play('battle'); for (let i = 18; i >= 0; i--) { bars = i / 18; yield; } const r = yield* b.flow(); yield* fadeTo(1, 12, '#000'); scene = old; if (r === 'lose' && !o.safe) { G.hp = mxH(); G.mp = mxM(); field.go('home', 2, 4, 'r'); Music.play('town'); yield* fadeTo(0, 16); yield* talk('瑪莎', '你醒啦？你倒在路上，守衛把你背回來了。', '沒事就好。東西都還在，再試一次吧。'); save(); } else { if (r === 'lose') { G.hp = mxH(); G.mp = mxM(); } Music.play(mu); yield* fadeTo(0, 12); save(); } return r; }
function* rest(s) { yield* fadeTo(1, 14, '#000'); G.hp = mxH(); G.mp = mxM(); SE.heal(); yield* wait(40); yield* fadeTo(0, 14); if (s) yield* say(s); save(); }
/* 戰鬥教學 */
function* tutor(b) { const e = b.m[0]; e.it = { n: '撞擊', lanes: [1], p: 1, fx: 'bump' }; yield* talk('學徒', '看泡泡姆頭上！紅色那格就是牠要打的路。', '腳下變紅的地方會受傷。點旁邊的格子就能移動，一回合移一路。', '不過，攻擊只打得到自己前面那一路。要躲開，還是硬拚，就看你了！'); }
const Talk = {
  *mom() { if (!G.fl.elder) return yield* talk('瑪莎', '村長家在鎮上的東北邊，咖啡色屋頂那間喔。'); if (!G.fl.momA) { G.fl.momA = 1; yield* talk('瑪莎', '……回不去了嗎。', '那就把這裡當成你的家吧。我會一直等你回來吃晚飯的。'); } else yield* talk('瑪莎', G.fl.golem ? '全鎮都在說你打倒魔像的事呢！先休息一下吧。' : '歡迎回來！先休息一下吧。'); yield* rest(G.name + '的體力完全恢復了！'); },
  *elder() {
    if (G.fl.golem && !G.fl.end) { G.fl.end = 1; yield* talk('村長', '你打倒了磨石魔像……！', '魔像會動起來，是因為魔王的瘴氣。古岩遺跡裡，一定有什麼東西醒了。', '先好好休息。等你準備好，我們再談遺跡的事。'); G.pt += 2; SE.get(); yield* say('得到了 2 點技能點！'); yield* say('第一章・第一段　完\n接下來的古岩遺跡還沒做好，可以繼續在晨霧道路練功。'); save(); return; }
    if (G.fl.end) return yield* talk('村長', '願曙光指引你的道路。'); if (G.fl.elder) return yield* talk('村長', '晨霧道路的盡頭，有一尊磨石魔像擋住了路。', '牠蓄力之後會三路一起打。那時別想躲，要防禦！');
    yield* talk('村長', '喔？你就是瑪莎撿回來的那個孩子啊。', '……從另一個世界來的？', '孩子，有件事我必須老實告訴你。', '五百年前，「黯滅之王」札爾格斯率領魔物，差點讓這個世界沉入黑暗。', '那時，古岩遺跡的「異界之門」打開了，一位異世界的少年走了出來。', '他就是初代「曙光勇者」。他封印了魔王，自己卻再也沒有回去。', '門只會朝這個世界打開。……從來沒有人回去過。');
    yield* black('……回不去了。', '爸媽、朋友、每天放學走的那條路……', '可是，哭也沒有用。', '既然來到了這裡——\n就在這個世界，好好地活下去。');
    yield* talk('村長', '……你的眼神變了呢。', '最近魔物越來越凶暴。門會在這時候打開，恐怕是魔王的封印正在減弱。', '這把練習木劍和冒險者證，就交給你了。'); G.eq.wood = 1; G.bag.potion += 3; G.fl.elder = 1; SE.get(); yield* say('得到了練習木劍、冒險者證和傷藥 ×3！');
    yield* talk('學徒', '村長爺爺！我養了一隻練習用的泡泡姆！'); if ((yield* ask('要和泡泡姆練習一場嗎？', ['好', '不用了'], '學徒')) === 0) { const r = yield* fight([['slime', 1]], { safe: 1, norun: 1, tip: tutor }); yield* talk('學徒', r === 'win' ? '好厲害！這就是異界人之力！' : '泡、泡泡姆，下手輕一點啦！'); G.hp = mxH(); G.mp = mxM(); } yield* talk('村長', '從今天起，你就是萌芽鎮的冒險者了。', '去吧，' + G.name + '。願曙光指引你的道路。'); save(); },
  *girl() { yield* talk('小芽', G.fl.golem ? '魔像被你打倒了？！好厲害！' : G.fl.elder ? '你就是從異世界來的人？路上小心喔！' : '前面就是晨霧道路，外面有魔物喔！沒有冒險者證的人不能出鎮。'); },
  *kid() { yield* talk('小麥', G.fl.wolf ? '你打倒了那隻大狼？我也想看！' : '晨霧道路的小樹圈裡，有一隻好大的狼守著寶箱喔！'); },
  *smith() { yield* talk('鐵匠', '要買裝備嗎？道具店那邊也有賣我打的鐵劍。'); },
  *guard() { yield* talk('守衛', '這附近的樹樁怪會用樹根橫掃三路，躲不掉的。', '遇到這種招就防禦，傷害會少很多。'); },
  *inn() { if ((yield* ask('歡迎光臨。住一晚 10 G，要休息嗎？', ['好', '不用了'], '旅店老闆娘')) === 0) { if (G.gold < 10) return yield* talk('旅店老闆娘', '錢好像不太夠呢。'); G.gold -= 10; yield* rest('睡得好飽！HP 和 MP 全部恢復了！'); } },
  *clerk() { while (true) { const L = [['傷藥　30 G', 30, () => G.bag.potion++], ['魔力水　50 G', 50, () => G.bag.ether++]]; if (!G.eq.sword) L.push(['鐵劍（攻擊 +5）　180 G', 180, () => G.eq.sword = 1]); if (!G.eq.armor) L.push(['皮甲（防禦 +3）　150 G', 150, () => G.eq.armor = 1]); const r = yield* ask('你有 ' + G.gold + ' G。要買什麼？', L.map(l => l[0]).concat('離開'), '店員'); if (r === L.length) { yield* talk('店員', '謝謝光臨！'); save(); return; } if (G.gold < L[r][1]) { SE.no(); yield* talk('店員', '錢不夠喔。'); continue; } G.gold -= L[r][1]; L[r][2](); SE.get(); yield* say('買到了' + L[r][0].split('　')[0].split('（')[0] + '！'); } },
};
// 選主角：男生、女生
class Choose { constructor() { this.t = 0; this.pk = null; } update() { this.t++; } menuKey() { } draw() { R(0, 0, W, H, '#1b2240'); for (let i = 0; i < 9; i++) R(0, H * .3 + i * 14, W, 7, i % 2 ? '#222c54' : '#26325c'); txt('選擇你的主角', W / 2, H * .17, { al: 'center', z: 16, c: '#fff4c8' }); ['boy', 'girl'].forEach((w, i) => { const x = W * (i ? .73 : .27), y = H * .62, on = this.pk === w; oval(x, y, 30, 8, on ? '#6ee7d2' : '#141a34'); doll(POSE.at(on ? 'nf' : 'w' + 'fsb'[(this.t / 80 | 0) % 3], this.t * .8), look({ who: w, eq: {} }), x, y + 1, { k: 1.5 }); button(x - 34, y + 22, 68, 30, i ? '女生' : '男生', () => { SE.ok(); this.pk = w; }, { z: 13 }); hot.push({ x: x - 40, y: y - 100, w: 80, h: 110, fn: () => { SE.ok(); this.pk = w; } }); }); } }
function* choose() { const old = scene, c = scene = new Choose(); yield* fadeTo(0, 14); while (!c.pk) yield; G.who = c.pk; yield* wait(24); yield* fadeTo(1, 14, '#000'); scene = old; }
function* opening() { fade.c = '#000'; fade.a = 1; yield* choose(); yield* black('…………', '……喂……', '……你還好嗎？'); Music.play('town'); yield* fadeTo(0, 30); yield* talk('？？？', '啊，你醒了！太好了……', '你倒在村外的草原上，一動也不動，我就把你背回來了。'); const n = ['小晨', '阿勇', '凱', '光']; G.name = n[yield* ask('我叫瑪莎。你呢？你叫什麼名字？', n, '瑪莎')]; yield* talk('瑪莎', G.name + '……好特別的名字呢。', '……日本？沒聽過呢。這裡是艾爾迪亞王國的萌芽鎮喔。', '你說你是從「另一個世界」來的？這種事，村長也許知道些什麼。', '村長家在鎮上的東北邊，咖啡色屋頂的那間。'); G.fl.woke = 1; save(); }
/* 遇敵 */
const ENC = { s1: [['slime', 1]], s2: [['slime', 1], ['slime', 1]], b1: [['bee', 1]], sb: [['slime', 2], ['bee', 2]], b2: [['bee', 2], ['bee', 2]], t1: [['stump', 2]], s3: [['slime', 2], ['slime', 2], ['slime', 2], ['bee', 2]], tb: [['stump', 3], ['bee', 3], ['bee', 3]], st: [['slime', 3], ['stump', 3], ['slime', 3]], sb2: [['stump', 4], ['stump', 4], ['bee', 4], ['slime', 4]], w1: [['wolf', 1]] };
