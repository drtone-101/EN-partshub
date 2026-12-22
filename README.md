# EN PartsHub — WAG Parts Inventory

ระบบคลังอะไหล่ + วิเคราะห์ต้นทุนซ่อมของแผนก EN (แบรนด์ WAG) · Phase 1 prototype

- **ไฟล์เดียว:** `index.html` (HTML/CSS/JS) เปิดในเบราว์เซอร์ได้เลย ไม่มี backend
- **ข้อมูล:** เก็บใน `localStorage` ของเบราว์เซอร์ + ข้อมูลตัวอย่าง (mock) — ไม่แชร์ข้ามเครื่อง ควร Export JSON เป็นประจำ
- **การเชื่อมนกเหลือง:** จำลองเท่านั้น ไม่มีการดึงข้อมูลจริง ไม่มี network call (ยกเว้นโหลดฟอนต์ Prompt)
- **ผู้ใช้ตัวอย่าง** (รหัสผ่าน `1234`): `anucha` (EN), `somchai` (ช่าง), `napa` (บัญชี)

## Run
Open `index.html` in a browser. To reload sample data: ⚙️ Settings → Export / Import → reset to sample data.

## Tests
```
node tools/run-tests.js index.html
```
or open `index.html?test` in a browser.

## Docs
- PRD: `docs/PRD-wag-parts-inventory.md`
- Changes: `CHANGELOG.md`
- Screenshots: `docs/screenshots/`

Phase 2 (hosting, shared database, real login) is not set up yet; backend decisions go through the team owners.
