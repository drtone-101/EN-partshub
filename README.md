# EN PartsHub — WAG Parts Inventory

ระบบคลังอะไหล่ + วิเคราะห์ต้นทุนซ่อมของแผนก EN (แบรนด์ WAG)

## Online (Phase 2): Vercel + Neon
- หน้าเว็บ: `public/index.html` · API: `api/` (Vercel Functions) · ฐานข้อมูล: Neon Postgres
- ทุกการบันทึกถูกรันซ้ำที่เซิร์ฟเวอร์ด้วยกฎชุดเดียวกับหน้าเว็บ (`lib/core.js`) และตรวจสิทธิ์ที่เซิร์ฟเวอร์
- Environment variables (ตั้งใน Vercel): `DATABASE_URL`, `SESSION_SECRET` (32+ ตัวอักษร), `SEED_PASSWORD` (รหัสเริ่มต้นของผู้ใช้ตัวอย่าง)
- การเชื่อมนกเหลือง: ยังเป็นแบบจำลอง ไม่ดึงข้อมูลจริง

## Local (Phase 1)
เปิด `public/index.html` ตรง ๆ ในเบราว์เซอร์ (หรือเติม `?local`) = เก็บข้อมูลใน localStorage + ข้อมูลตัวอย่าง (รหัส `1234`)

รันแบบมี API ในเครื่อง (ฐานข้อมูลในหน่วยความจำ): `node tools/dev-server.js` แล้วเปิด http://localhost:3000 (รหัส `dev-password`)

## Tests
```
npm install
npm test
```

## Docs
PRD: `docs/PRD-wag-parts-inventory.md` · Changes: `CHANGELOG.md` · Screenshots: `docs/screenshots/`
