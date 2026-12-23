# แมวลุงเหินเวหา (Chonky Hero)

เกมแมวฮีโร่บิน 3D เล่นในเบราว์เซอร์ได้เลย ทั้งมือถือและคอมพิวเตอร์

เล่นที่ https://afternoonbuggao.github.io/Chonky-Hero/

## วิธีเล่น

- ลากนิ้วซ้ายขวาเพื่อเลี้ยว (คอม: ปุ่มลูกศรซ้ายขวา)
- กดค้างลูกศรบนจอเพื่อบินขึ้นหรือลง (คอม: ปุ่มลูกศรขึ้นลง)
- กดค้าง "พุ่ง" เพื่อเร่งความเร็ว (คอม: Space)
- กด "เมี้ยว!" เพื่อระเบิดหุ่นยนต์ดูดฝุ่น (คอม: M)

ตัวเกมมี 2 ภาษา กดสลับไทย / English ได้ที่มุมซ้ายบนของหน้าแรก

## English

A 3D flying cat game that runs in the browser. Drag to turn, hold the arrows to climb or dive, hold Boost to speed up, and hit Meow! to blast robot vacuums. Switch language at the top left of the title screen.

## ไฟล์

ไม่มีขั้นตอน build เปิด `index.html` ผ่านเว็บเซิร์ฟเวอร์ได้เลย ภาพสามมิติใช้ [three.js](https://threejs.org) (MIT)
ข้อความทั้งสองภาษาอยู่ใน `lang.js`
`tools/cat.py` สร้างโมเดลแมว (`catmesh.js`) และ `tools/sky.py` สร้างท้องฟ้า (`sky.js`)
