/* Every word the player sees, in Thai and English. */
'use strict';
const TEXT = {
  th: {
    t1: 'แมวลุง', t2: 'เหินเวหา', intro: 'เจ้าของออกจากบ้านแล้ว ได้เวลาลุงออกบินช่วยลูกแมวทั่วเมือง', go: 'ออกบิน', again: 'บินอีกรอบ', score: 'คะแนน', kittens: 'ลูกแมว', meow: 'เมี้ยว!', boost: 'พุ่ง', up: 'บินขึ้น', down: 'บินลง',
    home1: 'เจ้าของกลับมาแล้ว!', home2: 'แกล้งหลับด่วน', saved: 'ลูกแมวที่ช่วย', fish: 'ขนมปลา', maxCombo: 'คอมโบสูงสุด', best: n => 'สถิติสูงสุด ' + n, newBest: 'สถิติใหม่!', combo: (n, m) => 'คอมโบ ' + n + (m > 1 ? ' คูณ ' + m : ''), m: ' ม.',
    startA: 'เจ้าของจะกลับบ้านใน 60 วิ!', startB: 'ช่วยลูกแมวให้ได้มากที่สุด', secs: n => (n > 0 ? '+' : '') + n + ' วิ', more: 'เก็บขนมเพิ่มก่อน', ouch: 'โอ๊ย!', water: 'เฉียดน้ำ +50', wall: 'เฉียดตึก +80', robot: 'พังไปหนึ่ง +400', sucked: 'โดนดูดขน! -4 วิ',
    rescue: k => 'ช่วยน้อง' + k + 'แล้ว!', hold: 'เกาะหลังลุงไว้แน่นๆ', kit: ['ส้มจี๊ด', 'ปุยฝ้าย', 'ถ่านหุงข้าว', 'ขนมปัง'], tips: ['ลากนิ้วซ้ายขวาเพื่อเลี้ยว', 'กดค้างลูกศรเพื่อบินขึ้นหรือลง', 'กดค้างปุ่มพุ่ง เพื่อเร่งความเร็ว', 'เจอหุ่นดูดฝุ่น กดเมี้ยวพลังเสียง', ''],
    rank: ['ลุงเพิ่งหัดลอย', 'ลุงลมบนพัดมา', 'ลุงเทอร์โบ', 'ลุงเจ็ตไอพ่น', 'ลุงตำนานน่านฟ้า', 'ลุงทะลุจักรวาล'], load: 'ลุงกำลังผูกผ้าคลุม', noGl: 'เครื่องนี้เปิดกราฟิก 3D ไม่ได้ ลองเปิดด้วย Safari หรือ Chrome รุ่นใหม่', fail: 'โหลดไม่สำเร็จ ลองรีเฟรชอีกครั้ง', mute: 'ปิดเสียง', unmute: 'เปิดเสียง', scene: 'ฉากเกมแมวลุงบิน'
  },
  en: {
    t1: 'Chonky', t2: 'Hero', intro: 'The human just left. Time for Uncle Cat to fly out and save every kitten in town.', go: 'Take off', again: 'Fly again', score: 'Score', kittens: 'Kittens', meow: 'Meow!', boost: 'Boost', up: 'Fly up', down: 'Fly down',
    home1: 'The human is home!', home2: 'Quick, play asleep', saved: 'Kittens saved', fish: 'Fish treats', maxCombo: 'Best combo', best: n => 'Best score ' + n, newBest: 'New best!', combo: (n, m) => 'Combo ' + n + (m > 1 ? ' x' + m : ''), m: ' m',
    startA: 'Human home in 60 sec!', startB: 'Save as many kittens as you can', secs: n => (n > 0 ? '+' : '') + n + ' sec', more: 'Eat more treats first', ouch: 'Ouch!', water: 'Water skim +50', wall: 'Close call +80', robot: 'Robot down +400', sucked: 'Fur vacuumed! -4 sec',
    rescue: k => k + ' is safe!', hold: 'Hold on tight, little one', kit: ['Tangerine', 'Cotton', 'Charcoal', 'Biscuit'], tips: ['Drag left or right to turn', 'Hold the arrows to fly up or down', 'Hold Boost to go faster', 'Robot vacuum ahead? Hit Meow!', ''],
    rank: ['Barely Airborne', 'Breezy Uncle', 'Turbo Uncle', 'Jet-Powered Chonk', 'Legend of the Skies', 'Beyond the Universe'], load: 'Tying on the cape', noGl: 'This device cannot show 3D graphics. Try a recent Safari or Chrome.', fail: 'Loading failed. Please refresh the page.', mute: 'Mute', unmute: 'Unmute', scene: 'Chonky Hero flying game'
  }
};
let LANG = 'en', tx = TEXT.en;
function setLang(l, save) {
  LANG = TEXT[l] ? l : 'en'; tx = TEXT[LANG]; document.documentElement.lang = LANG; if (save) try { localStorage.setItem('uncle-cat-lang', LANG); } catch (e) { }
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = tx[e.dataset.t]; for (const e of document.querySelectorAll('[data-a]')) e.setAttribute('aria-label', tx[e.dataset.a]);
  for (const b of document.querySelectorAll('#lang button')) b.setAttribute('aria-pressed', b.dataset.l === LANG);
}
{ let l; try { l = localStorage.getItem('uncle-cat-lang'); } catch (e) { } setLang(l || ((navigator.languages || [navigator.language || '']).some(x => /^th/i.test(x)) ? 'th' : 'en')); }
