# PRD: WAG Parts Inventory (ระบบคลังอะไหล่และต้นทุนซ่อม WAG)

> Version 1.0 · 2026-12-21 · Owner: EN (วิศวกรรม) · Brand: Lodon Wash & Go (WAG) · Deployment Phase 1
> Slug: `wag-parts-inventory`

---

## 1. Overview (ภาพรวม)
ระบบจัดการคลังอะไหล่และวิเคราะห์ต้นทุนการซ่อมของแผนก EN สำหรับสาขา **WAG** ช่างเลือกอะไหล่และกดขอเบิก → EN อนุมัติทุกครั้งก่อนจ่ายของและตัดสต็อก → บัญชี (AC) ดูต้นทุนการเบิกรายครั้ง รายงาน และรายสาขาได้ มี Dashboard สรุปการเบิกเดือนนี้เทียบเดือนก่อน อะไหล่ที่ถูกเบิกมากสุด อะไหล่เหลือน้อย และแจ้งจุดสั่งซื้อตาม Min/Max

v1 เป็น **prototype ไฟล์ HTML เดียว รันในเครื่อง (Deployment Phase 1)** ใช้ข้อมูลตัวอย่าง เพื่อให้ทีมเห็นภาพและปรับแก้ก่อนขึ้นระบบจริง

## 2. Problem Statement (ปัญหา)
- **Current situation:** ช่างเบิกอะไหล่ผ่าน LINE หรือบอกปากเปล่า ไม่มีบันทึกเป็นระบบ (CQ-01)
- **Pain points:**
  1. บัญชีไม่รู้ต้นทุนอะไหล่ที่ใช้ซ่อมแต่ละงาน และแต่ละสาขา
  2. อะไหล่ขาดตอนต้องซ่อม เพราะไม่มีจุดเตือนสั่งซื้อ (Min/Max)
- **Why it matters:** เครื่อง WAG เป็นสาขาไร้คน (unmanned) ถ้าอะไหล่ขาดตอนซ่อม เครื่องหยุดนานขึ้น = เสียรายได้ และบัญชีปิดต้นทุนซ่อมรายสาขาไม่ได้ ทำให้ไม่รู้ว่าสาขาไหน "กินต้นทุน" มาก

## 3. Users & Roles
| Role code | Thai | Device | ทำอะไรได้ |
|---|---|---|---|
| `EN` | วิศวะ (admin) | Desktop | ดูทุกอย่าง, อนุมัติ/ปฏิเสธ/ลดจำนวน, รับอะไหล่เข้าคลัง, ตั้งราคา Min/Max, จัดการข้อมูลอะไหล่/สาขา/ผู้ใช้, ตั้งสิทธิ์ช่างรายคน |
| `TECH` | ทีมช่าง | Mobile (หน้างาน) | ดูรายการอะไหล่และจำนวนคงเหลือ, ขอเบิก, ดู/ยกเลิกคำขอของตัวเอง, ดูราคาเฉพาะเมื่อ EN ติ๊กสิทธิ์ให้ |
| `AC` | บัญชี | Desktop | ดูรายการเบิกทั้งหมด, ต้นทุนต่อครั้ง, หน้าสาขาและยอดรวม, Dashboard (read-only) |

- ไม่มี role "หัวหน้าช่าง" แยก: ใช้ `TECH` ที่ EN ติ๊กสิทธิ์เพิ่มรายคน (CQ-05)

## 4. Jobs to Be Done
1. When ช่างต้องซ่อม/PM/ติดตั้งที่สาขา WAG, I want to เลือกอะไหล่จากมือถือแล้วกดขอเบิกพร้อมระบุสาขาและเลข Ticket, so I can ได้ของโดยมีหลักฐานและไม่ต้องทักไลน์
2. When มีคำขอเบิกเข้ามา, EN wants to อนุมัติ ลดจำนวน หรือปฏิเสธพร้อมเหตุผล, so I can คุมสต็อกและการใช้อะไหล่
3. When ปิดเดือน, บัญชี wants to ดูต้นทุนอะไหล่รายครั้งและรวมรายสาขา, so I can ปิดต้นทุนซ่อมได้ภายใน 3 วัน
4. When อะไหล่ใกล้หมด, EN wants to เห็นรายการที่ถึงจุดสั่ง (Min) และจำนวนที่ควรสั่ง (ถึง Max), so I can สั่งก่อนของขาดตอนซ่อม

## 5. Goals / Non-goals / Success Criteria
**User success**
- ช่างขอเบิก 1 ใบ (2-3 รายการ) บนมือถือได้ภายใน 1 นาที `[ASSUMPTION]`
- EN เห็นคำขอที่รออนุมัติทั้งหมดในหน้าเดียว

**Product success (CQ-04)** — วัดผลเมื่อขึ้นระบบที่ใช้ข้อมูลร่วมกันจริง (ดู §18 R-1)
| Metric | Before | Target |
|---|---|---|
| ความแม่นยำสต็อก (ระบบ vs นับจริง) | ไม่มีข้อมูล | ≥ 95% |
| อะไหล่ขาดตอนต้องซ่อม | ไม่มีข้อมูล (เกิดขึ้นจริง) | 0 ครั้ง/เดือน |
| บัญชีสรุปต้นทุนซ่อมรายสาขา | ทำไม่ได้ | ภายใน 3 วันหลังสิ้นเดือน |

**Technical success:** v1 เปิดได้จากไฟล์เดียว, ข้อมูลคงอยู่หลังรีเฟรช, export/import JSON & CSV ได้

**Non-goals:** ดู §6 Out of Scope

## 6. Scope
**In Scope v1 (Must = P0, CQ-06)**
1. **Parts & Requests:** รายการอะไหล่ + ช่างขอเบิก + EN อนุมัติ/ปฏิเสธ/ลดจำนวนและตัดสต็อก + EN รับเข้าคลังพร้อมราคาและตั้ง Min/Max
2. **Branches:** รายชื่อสาขา WAG → หน้าสาขาแสดงประวัติการเบิก ต้นทุนต่อครั้ง และยอดรวม
3. **Dashboard:** เดือนนี้ vs เดือนก่อน, Top อะไหล่ที่ถูกเบิก, อะไหล่เหลือน้อย, รายการถึงจุดสั่งซื้อ (Min/Max)

**Should (P1):** Export CSV/Excel สำหรับบัญชี · EN ตั้งสิทธิ์การมองเห็นรายช่าง (เช่น เห็นราคา) · ช่างคืนอะไหล่ที่ไม่ได้ใช้
**Later (P2):** ดึง Ticket จากนกเหลือง · ขยายไป QW

**Out of Scope v1 (confirmed by user)**
- a) แจ้งเตือนผ่าน LINE / อีเมล
- b) ออกใบสั่งซื้อ (PO) ส่ง supplier อัตโนมัติ
- c) QW และ JetX Moto
- d) เชื่อมนกเหลือง / DRT One Platform
- e) ระบบ login ด้วยรหัสผ่านจริง (v1 ใช้ role switcher)

## 7. User Stories & Acceptance Criteria
**US-01 ช่างขอเบิก (P0)**
- Given ช่างอยู่หน้า "รายการอะไหล่", When เลือกอะไหล่ ใส่จำนวน แล้วกด "ขอเบิก", Then ต้องเลือกสาขา, ประเภทงาน (ซ่อม/PM/ติดตั้ง) และเลข Ticket ก่อนส่ง
- Given ส่งคำขอแล้ว, Then สร้างใบคำขอสถานะ `PENDING` มีเลขใบ (เช่น `REQ-2612-0001`) และ **สต็อกยังไม่ลด**
- Given ช่างไม่มีสิทธิ์เห็นราคา, Then หน้าจอช่างไม่แสดงราคาต้นทุนใดๆ
- Given จำนวนที่ขอ > คงเหลือ, Then แสดงคำเตือน แต่ยังส่งได้

**US-02 EN อนุมัติ (P0)**
- Given คำขอ `PENDING`, When EN กดอนุมัติ, Then สถานะเป็น `APPROVED`, สต็อกลดตาม `qty_approved`, บันทึก `unit_cost_snapshot` และผู้อนุมัติ/เวลา
- When EN ลดจำนวนบางรายการ, Then `qty_approved` < `qty_requested` และแสดงว่าถูกลดจำนวน
- When EN ปฏิเสธ, Then ต้องกรอกเหตุผล (ห้ามว่าง) และสต็อกไม่เปลี่ยน
- Given คงเหลือไม่พอ, Then ระบบไม่ให้อนุมัติเกินคงเหลือ

**US-03 EN รับเข้าคลัง & ตั้งค่า (P0)**
- When EN บันทึกรับเข้า (อะไหล่, จำนวน, ราคาต่อหน่วย, เลขเอกสารอ้างอิง), Then คงเหลือเพิ่มและราคาต้นทุนของอะไหล่อัปเดตเป็นราคาล่าสุด
- EN เพิ่ม/แก้อะไหล่ (ชื่อ, หมวด, หน่วย, Min, Max) และสาขาได้; Max ต้อง ≥ Min

**US-04 หน้าสาขา (P0)**
- Given AC หรือ EN เปิดรายชื่อสาขา, Then เห็นยอดรวมต้นทุนต่อสาขาและจำนวนครั้งที่เบิก
- When กดเข้าสาขา, Then เห็นประวัติใบเบิกที่ `APPROVED` (วันที่, Ticket, ประเภทงาน, รายการ, ต้นทุนต่อครั้ง) และสรุปยอดรวมทั้งหมด + เดือนนี้
- กรองตามช่วงเดือนได้ `[ASSUMPTION]`

**US-05 Dashboard (P0)**
- แสดงจำนวนชิ้นและมูลค่าที่เบิก เดือนนี้ vs เดือนก่อน (พร้อม % เปลี่ยน)
- Top 5 อะไหล่ที่ถูกเบิกมากสุด (เดือนนี้ / เดือนก่อน)
- รายการ "เหลือน้อย / ถึงจุดสั่ง" (คงเหลือ ≤ Min) พร้อม "ควรสั่ง" = Max − คงเหลือ
- จำนวนคำขอรอนุมัติ (สำหรับ EN)
- ช่างไม่เห็นตัวเลขมูลค่าเงิน ยกเว้นมีสิทธิ์

## 8. Functional Requirements
| ID | Requirement | Priority | Source |
|---|---|---|---|
| FR-01 | Role switcher (EN / TECH / AC) + เลือกชื่อผู้ใช้ | P0 | CQ-02, [ASSUMPTION] แทน login |
| FR-02 | Parts list: ค้นหา/กรองหมวด, แสดงคงเหลือและสถานะ (ปกติ/เหลือน้อย/หมด) | P0 | CQ-03 |
| FR-03 | ตะกร้าขอเบิก + ฟอร์มสาขา/ประเภทงาน/Ticket/หมายเหตุ | P0 | CQ-03 |
| FR-04 | รายการคำขอ: EN อนุมัติ/ลดจำนวน/ปฏิเสธพร้อมเหตุผล; ช่างดูและยกเลิกของตัวเองที่ยัง PENDING | P0 | CQ-05 |
| FR-05 | รับเข้าคลัง (stock-in) + อัปเดตราคาล่าสุด | P0 | CQ-05 |
| FR-06 | ตั้งค่า: อะไหล่ (Min/Max/ราคา), สาขา, ผู้ใช้ | P0 | CQ-01, CQ-05 |
| FR-07 | Branch list + Branch detail (ประวัติ, ต้นทุนต่อครั้ง, ยอดรวม) | P0 | CQ-03 |
| FR-08 | Dashboard (เดือนนี้ vs เดือนก่อน, Top, เหลือน้อย, ถึงจุดสั่ง) | P0 | CQ-03 |
| FR-09 | Stock movement log (IN/OUT/ADJUST) ทุกการเปลี่ยนคงเหลือ | P0 | Integration-ready, CQ-04 |
| FR-10 | Export/Import JSON (backup ทั้งระบบ) + CSV ของรายการเบิก | P0 (JSON) / P1 (CSV ให้บัญชี) | Integration-ready |
| FR-11 | สลับภาษา TH / EN | P0 | CQ-07 |
| FR-12 | EN ตั้งสิทธิ์รายช่าง (`can_view_cost`) | P1 | CQ-05, CQ-06 |
| FR-13 | ช่างคืนอะไหล่ที่ไม่ได้ใช้ (EN ยืนยันรับคืน → สต็อกเพิ่ม) | P1 | CQ-06 |
| FR-14 | ปรับยอดสต็อกหลังนับจริง (ADJUST พร้อมเหตุผล) | P1 [ASSUMPTION] | CQ-04 |
| FR-15 | ดึงเลข Ticket จากนกเหลือง | P2 | CQ-03 |
| FR-16 | รองรับ QW (คลัง/สาขาแยกแบรนด์) | P2 | CQ-01 |

หมายเหตุ: Must 3 ข้อของ §6 ครอบคลุม FR-01 ถึง FR-11 ซึ่งเป็นส่วนประกอบของ 3 features นั้น

## 9. Core User Flows
**Happy path**
1. ช่าง (มือถือ) → รายการอะไหล่ → ค้นหา → กด + ใส่จำนวน → ตะกร้า → เลือกสาขา / ประเภทงาน / Ticket → ส่ง → เห็นใบ `PENDING`
2. EN (คอม) → Dashboard เห็น "รออนุมัติ 3" → หน้าคำขอ → เปิดใบ → อนุมัติ (หรือลดจำนวน) → สต็อกลด, ต้นทุนถูกบันทึก
3. บัญชี → สาขา → เลือกสาขา → เห็นประวัติและยอดรวม → (P1) Export CSV

**Alternative paths**
- EN ปฏิเสธ → ใส่เหตุผล → ช่างเห็นสถานะ `REJECTED` + เหตุผล
- ช่างยกเลิกคำขอของตัวเองก่อนอนุมัติ → `CANCELLED`
- คงเหลือไม่พอ → EN ลดจำนวนเท่าที่มี หรือปฏิเสธ แล้วไปรับเข้าคลังก่อน
- EN รับเข้าคลัง → รายการหลุดจาก "ถึงจุดสั่ง" ถ้าคงเหลือ > Min
- สลับ role บนเครื่องเดียวเพื่อสาธิต flow ครบ (ข้อจำกัด Phase 1)

## 10. Business Rules
- **BR-01** IF role = `TECH` THEN เห็นชื่ออะไหล่, หมวด, หน่วย, คงเหลือ และคำขอของตัวเองเท่านั้น; ไม่เห็นราคา/มูลค่า เว้นแต่ `can_view_cost = true`
- **BR-02** IF role = `AC` THEN อ่านได้อย่างเดียว: รายการเบิกทุกใบ, ต้นทุน, หน้าสาขา, Dashboard; สร้าง/อนุมัติ/แก้ไม่ได้
- **BR-03** IF role = `EN` THEN ทำได้ทุกอย่างรวมถึงตั้งค่า
- **BR-04** IF ช่างส่งคำขอ AND ขาด สาขา หรือ ประเภทงาน หรือ เลข Ticket THEN ส่งไม่ได้
- **BR-05** IF ส่งคำขอ THEN `status = PENDING` AND สต็อกไม่เปลี่ยน
- **BR-06** IF EN อนุมัติ THEN สำหรับทุกรายการ `0 < qty_approved ≤ qty_requested` AND `qty_approved ≤ qty_on_hand`; ตัดสต็อกทันที; สร้าง movement `OUT`; `status = APPROVED`
- **BR-07** IF EN ลดจำนวนทุกรายการเหลือ 0 THEN ต้องใช้ "ปฏิเสธ" แทน
- **BR-08** IF EN ปฏิเสธ THEN `reject_reason` ต้องไม่ว่าง; `status = REJECTED`; สต็อกไม่เปลี่ยน
- **BR-09** IF `status ≠ PENDING` THEN แก้ไข/ยกเลิกใบไม่ได้ (เปลี่ยนสถานะย้อนกลับไม่ได้)
- **BR-10** IF ช่างยกเลิกใบของตัวเอง AND `status = PENDING` THEN `status = CANCELLED`
- **BR-11** ต้นทุนรายการ = `qty_approved × unit_cost_snapshot` โดย `unit_cost_snapshot` = `part.unit_cost` ณ เวลาที่อนุมัติ (ราคาล่าสุดที่ EN ตั้ง, CQ-05 5.4A); การเปลี่ยนราคาภายหลังไม่กระทบใบเก่า
- **BR-12** IF EN รับเข้าคลัง THEN `qty_on_hand += qty`; `part.unit_cost = unit_cost ของการรับเข้าครั้งนั้น`; สร้าง movement `IN` `[ASSUMPTION: รับเข้าอัปเดตราคาอัตโนมัติ]`
- **BR-13** IF `qty_on_hand ≤ min_qty` THEN สถานะอะไหล่ = "ถึงจุดสั่ง" และแสดงบน Dashboard; `suggested_order_qty = max_qty − qty_on_hand`
- **BR-14** IF `qty_on_hand = 0` THEN สถานะ = "หมด"
- **BR-15** IF ตั้งค่า Min/Max THEN `max_qty ≥ min_qty ≥ 0`
- **BR-16** IF `qty_requested > qty_on_hand` THEN เตือนช่าง แต่ส่งได้
- **BR-17** สถิติรายเดือน (Dashboard, หน้าสาขา) นับจาก `decided_at` ของใบ `APPROVED` ตามเวลา Asia/Bangkok
- **BR-18** IF อะไหล่ถูกปิดใช้งาน (`is_active = false`) THEN ช่างไม่เห็นในรายการ แต่ประวัติเดิมยังอยู่; ลบอะไหล่ที่มีประวัติไม่ได้
- **BR-19** ยอดสต็อกห้ามติดลบในทุกกรณี

## 11. Data Model
Enums (กำหนดไว้ที่เดียว):
- `role`: `EN` | `TECH` | `AC`
- `job_type`: `REPAIR` | `PM` | `INSTALL`
- `request_status`: `PENDING` | `APPROVED` | `REJECTED` | `CANCELLED`
- `movement_type`: `IN` | `OUT` | `ADJUST` | `RETURN`

| Entity | Key fields | Notes |
|---|---|---|
| `part` | `part_id`, `sku`, `name_th`, `name_en`, `category`, `unit`, `unit_cost`, `qty_on_hand`, `min_qty`, `max_qty`, `is_active`, `updated_at` | `unit_cost` เห็นเฉพาะ EN/AC/ช่างที่มีสิทธิ์ |
| `branch` | `branch_id`, `branch_code`, `name`, `province`, `brand` (= `WAG`), `site_model` (`BAY`/`INLINE`/`IN_OUT`), `is_active` | `brand` เผื่อขยาย QW |
| `user` | `user_id`, `name`, `role`, `can_view_cost`, `is_active` | ไม่เก็บเบอร์โทร |
| `withdrawal_request` | `request_id`, `request_no`, `branch_id`, `job_type`, `ticket_no`, `note`, `requested_by`, `requested_at`, `status`, `decided_by`, `decided_at`, `reject_reason`, `total_cost` | `total_cost` คำนวณตอนอนุมัติ |
| `request_item` | `item_id`, `request_id`, `part_id`, `qty_requested`, `qty_approved`, `unit_cost_snapshot`, `line_cost` | |
| `stock_in` | `stock_in_id`, `part_id`, `qty`, `unit_cost`, `ref_doc`, `received_by`, `received_at`, `note` | |
| `stock_movement` | `movement_id`, `part_id`, `type`, `qty`, `ref_type`, `ref_id`, `created_by`, `created_at`, `reason` | ledger สำหรับตรวจสอบความแม่นยำสต็อก |

Relations: `branch 1–N withdrawal_request 1–N request_item N–1 part`; `part 1–N stock_in`, `part 1–N stock_movement`; `user 1–N withdrawal_request` (requested_by / decided_by)

Permissions: ดู BR-01 ถึง BR-03

## 12. Integrations
- v1 **ไม่มี live integration** (static HTML, Phase 1)
- Export/Import: JSON (ทั้งระบบ, ใช้ backup/restore) และ CSV (รายการเบิก + รายการอะไหล่)
- **Overlap:** นกเหลือง/DRT One Platform มีแผนทำ "คลังอะไหล่" สำหรับ WAG และ QW อยู่แล้ว ระบบนี้ควรเป็น prototype ที่ใช้ยืนยัน requirement และ data model ก่อนส่งต่อไปเข้า DRT One แทนการสร้างระบบคู่ขนาน

**Future integration**
| System | Purpose | Data | Trigger | Failure behavior |
|---|---|---|---|---|
| นกเหลือง (LINE OA) | ดึงเลข Ticket + สาขา + ประเภทงาน มาผูกกับใบเบิก | Ticket → ใบเบิก | ช่างเปิดใบเบิกจาก Ticket | ให้พิมพ์เลข Ticket เองได้ |
| DRT One Platform | ย้ายเป็นระบบจริงที่ข้อมูลใช้ร่วมกัน | ทุก entity ใน §11 | Migration ครั้งเดียว + ใช้งานต่อ | Import จาก JSON export |

## 13. Non-Functional Requirements
- **NFR-01 Devices:** หน้าช่าง (รายการอะไหล่, ตะกร้า, คำขอของฉัน) ต้องใช้ดีบนมือถือจอ 360px ขึ้นไป; หน้า EN/AC ออกแบบสำหรับ desktop และยังเปิดบนมือถือได้ (CQ-02)
- **NFR-02 Language:** สลับ TH/EN ได้ทันที, ค่าเริ่มต้นภาษาไทย, ข้อความทั้งหมดอยู่ใน dictionary เดียว (CQ-07)
- **NFR-03 Personal data:** เก็บเฉพาะชื่อช่างและชื่อ EN; ไม่เก็บเบอร์โทร ข้อมูลลูกค้า หรือทะเบียนรถ (CQ-07)
- **NFR-04 Access:** การซ่อนข้อมูลตาม role ใน v1 เป็นแค่ระดับหน้าจอ ไม่ใช่ความปลอดภัยจริง (ไม่มี login) `[ASSUMPTION]`
- **NFR-05 Persistence:** ข้อมูลเก็บใน localStorage ของเบราว์เซอร์; ล้างเบราว์เซอร์ = ข้อมูลหาย → มีปุ่ม Export JSON เด่นชัด `[ASSUMPTION]`
- **NFR-06 Audit trail:** ทุกการเปลี่ยนคงเหลือมี `stock_movement` พร้อมผู้ทำและเวลา
- **NFR-07 Performance:** รองรับอะไหล่ ~500 รายการ, สาขา ~100, ใบเบิก ~5,000 ใบ โดยไม่หน่วง `[ASSUMPTION]`
- **NFR-08 Format:** เงินแสดงเป็น THB มีคอมมา 2 ตำแหน่ง, วันที่แบบไทย (พ.ศ. เมื่อภาษาไทย) `[ASSUMPTION]`
- **NFR-09 Accessibility:** ปุ่มบนมือถือสูง ≥ 44px, ตัวอักษรบนพื้นเหลืองใช้สีดำเท่านั้น

## 14. Tech Constraints & Stack
- **Deployment Phase 1 — Localhost / static HTML** (ผู้ใช้เลือก): ไฟล์ `index.html` ไฟล์เดียว (HTML/CSS/JS) เปิดในเบราว์เซอร์ได้เลย ไม่ push ไม่ deploy
- ผู้ใช้วางแผนไป Phase 2 (Vercel + GitHub) หลังปรับแก้ v1 เสร็จ → ต้องยืนยันบัญชี GitHub ก่อน push
- ข้อมูลข้ามเครื่องจริง (ช่างมือถือ ↔ EN คอม) ต้องใช้ backend = Phase 3 ซึ่ง **ต้องให้พี/เนยอนุมัติ** หรือย้ายเข้า DRT One
- **Integration-ready defaults:**
  - data access อยู่ใน module เดียว (`store`) แยกจาก UI เพื่อสลับเป็น API ภายหลัง
  - ชื่อ entity/field เป็น English `snake_case`, ID คงที่, enum กำหนดที่เดียว (§11)
  - role ตรงกับชื่อแผนก (`EN`, `AC`) และ `TECH`
  - Export/Import JSON + CSV
  - สี/ฟอนต์เป็น CSS variables
  - §11 คือ contract; การเปลี่ยนต้องบันทึกใน `CHANGELOG.md`
  - ไม่มี secret, ไม่มี external call (ยกเว้นโหลดฟอนต์ Prompt ได้ หรือ fallback system font)
- Mock data: อะไหล่ ~25 รายการ, สาขา WAG ตัวอย่าง ~12 สาขา, ใบเบิกย้อนหลัง 2 เดือน เพื่อให้ Dashboard มีข้อมูลเทียบ (ชื่อสาขาเป็นตัวอย่าง ไม่ใช่ข้อมูลจริง)

## 15. UI Notes
**Screens / tabs**
1. Dashboard
2. รายการอะไหล่ (Parts) — ช่างเลือก + ขอเบิก; EN เห็นปุ่มแก้/รับเข้า
3. คำขอเบิก (Requests) — EN: แท็บรออนุมัติ/ทั้งหมด; ช่าง: คำขอของฉัน; AC: ทั้งหมด read-only
4. สาขา (Branches) → รายละเอียดสาขา
5. ตั้งค่า (Settings, EN only) — อะไหล่, สาขา, ผู้ใช้/สิทธิ์, รับเข้าคลัง, Export/Import
- Header: wordmark, role switcher, ภาษา TH/EN
- Mobile (TECH): bottom nav (อะไหล่ · ตะกร้า · คำขอของฉัน)

**Key states:** ตะกร้าว่าง, ไม่มีคำขอรออนุมัติ, สาขายังไม่เคยเบิก, ค้นหาไม่พบ, คงเหลือไม่พอ (เตือน), ฟอร์มขาดข้อมูล (error ใต้ช่อง), import ไฟล์ผิดรูปแบบ

**Brand & CI — Lodon Wash & Go (WAG)**
| Token | Hex | ใช้กับ |
|---|---|---|
| `--wag-yellow` | `#FFC800` | header, primary button, highlight |
| `--wag-orange` | `#F58220` | accent, badge "ถึงจุดสั่ง", ตัวเลขสำคัญ |
| `--wag-black` | `#000000` | ตัวอักษรบนพื้นเหลือง, text หลัก |
| `--wag-white` | `#FFFFFF` | พื้นหลังการ์ด |
| `--danger` | `#DC2626` `[ASSUMPTION]` | หมด/ปฏิเสธ |
| `--success` | `#16A34A` `[ASSUMPTION]` | อนุมัติ |
- Fonts: Lodon Font Family (custom, ไม่มีไฟล์) → ใช้ **Prompt** แทน `[ASSUMPTION]`
- Tone: Fast · Clean · Convenient · Friendly — ใช้ภาษาสั้น ตรง
- Logo: ยังไม่มีไฟล์ → ใช้ text wordmark "Lodon Wash & Go · Parts" ชั่วคราว (Open Question)
- Look: header สีเหลือง + ตัวอักษรดำ, จุดเด่นสีส้ม

## 16. States & Edge Cases
1. **คำขอหลายใบแย่งอะไหล่ตัวเดียวกัน** — รวม PENDING เกินคงเหลือ; อนุมัติใบแรกแล้วใบหลังต้องถูกจำกัดตามคงเหลือปัจจุบัน (BR-06)
2. **ราคาเปลี่ยนระหว่างรอนุมัติ** — ใช้ราคา ณ เวลาอนุมัติ (BR-11)
3. **อะไหล่ถูกปิดใช้งานขณะมีใบ PENDING** — EN ยังอนุมัติ/ปฏิเสธใบนั้นได้
4. **ใบเบิกข้ามเดือน** (ขอ 31 ธ.ค. อนุมัติ 2 ม.ค.) — นับในเดือนที่อนุมัติ (BR-17)
5. **ข้อมูลหายเพราะล้างเบราว์เซอร์** — เตือนให้ Export JSON เป็นประจำ
6. **เลข Ticket ซ้ำหลายใบ** — อนุญาต (งานเดียวเบิกหลายครั้ง) และรวมต้นทุนต่อ Ticket ได้ `[ASSUMPTION]`
7. **ข้อมูลไม่ข้ามเครื่องใน Phase 1** — ช่างบนมือถือกับ EN บนคอมไม่เห็นข้อมูลกัน (ดู R-1)

## 17. Build Plan
**One pass, UI-first:** สร้าง `index.html` ที่มีทั้ง 5 แท็บพร้อม mock data → ใส่ logic ตาม BR → role switcher + TH/EN → Export/Import → เปิดในเบราว์เซอร์ให้ผู้ใช้ดูทันที

**แนะนำต่อหลังเห็นตัวอย่าง (ให้ผู้ใช้เลือก)**
1. Export CSV/Excel สำหรับบัญชี (P1)
2. EN ตั้งสิทธิ์การมองเห็นรายช่าง (P1)
3. ช่างคืนอะไหล่ที่ไม่ได้ใช้ + ปรับยอดหลังนับสต็อก (P1)
4. ขึ้น Phase 2 (Vercel + GitHub) เพื่อให้ทีมเปิดดูบนมือถือได้

## 18. Risks, Assumptions & Open Questions
**Risks**
- **R-1 (สูงสุด)** Phase 1 เก็บข้อมูลในเบราว์เซอร์ของแต่ละเครื่อง → flow ช่าง → EN → บัญชี ใช้จริงข้ามเครื่องไม่ได้ และวัด KPI ใน §5 ไม่ได้ ใช้ได้เป็นตัวอย่าง/สาธิตเท่านั้น ใช้งานจริงต้อง Phase 3 (พี/เนยอนุมัติ) หรือเข้า DRT One
- **R-2** ซ้ำซ้อนกับแผนคลังอะไหล่ใน DRT One → ควรคุยกับเจ้าของ DRT One ก่อนลงแรงต่อเกิน v1
- **R-3** การซ่อนราคาเป็นแค่ UI (ไม่มี login) ช่างสลับ role เองได้ใน prototype

**Assumptions** (veto ได้): role switcher แทน login · รับเข้าอัปเดตราคาอัตโนมัติ (BR-12) · Ticket ซ้ำได้ · นับสถิติตามวันอนุมัติ · Prompt แทน Lodon font · สี danger/success · ข้อมูล mock · ขนาดข้อมูลใน NFR-07

**Open Questions**
1. ⚠️ บัญชีใช้วิธีคิดต้นทุนแบบไหนในระบบบัญชีจริง (ราคาล่าสุด vs Moving Average vs FIFO)? — กระทบ BR-11/BR-12 และตัวเลขที่บัญชีจะใช้ปิดงบ
2. ⚠️ ทาง DRT One วางแผนคลังอะไหล่ไว้แค่ไหน ใครเป็นเจ้าของ? — กระทบว่าระบบนี้จะไปต่อเองหรือส่งต่อ
3. ⚠️ ไฟล์โลโก้ WAG — กระทบ header/favicon
4. ⚠️ รายชื่ออะไหล่และสาขาจริง (ใช้ตอนเลิกใช้ mock) — กระทบ Import

## 19. Future Considerations
- Export CSV/Excel, สิทธิ์รายช่าง, คืนอะไหล่, ปรับยอดสต็อก (P1)
- ดึง Ticket จากนกเหลือง; ขยายไป QW (P2)
- Backend + login จริง (Phase 3 ต้องพี/เนยอนุมัติ) หรือย้ายเข้า DRT One
- แจ้งเตือน LINE เมื่อถึงจุดสั่ง/มีคำขอใหม่, ออก PO อัตโนมัติ (ตอนนี้ Out of Scope)
- ต้นทุนซ่อมต่อเครื่อง/ต่อ Ticket, ค่าแรง

## 20. Instructions for Claude Code
- อ่าน PRD นี้ทั้งหมดก่อนเริ่ม และถือเป็น source of truth; ถ้าจะทำต่างจาก PRD หรือจะตัดสิน `[ASSUMPTION]`/Open Question ให้ถามก่อน ห้ามเดา
- **Deployment Phase 1:** สร้างไฟล์ `index.html` ไฟล์เดียว รันในเครื่อง ห้าม push/deploy และห้ามเชื่อมหรือสร้าง backend/database/บริการภายนอกเอง ถ้าเห็นว่าจำเป็นต้องมีข้อมูลข้ามเครื่อง ให้แจ้งผู้ใช้ว่าต้องให้พี/เนยตัดสิน
- สร้าง v1 ครบทั้ง P0 ใน pass เดียว เริ่มจาก UI ที่คลิกได้พร้อม mock data แล้วค่อยใส่ logic
- เปิดไฟล์ให้ผู้ใช้ดูทันทีเมื่อเสร็จ ก่อนอธิบายด้วยข้อความ
- หลังผู้ใช้เห็นตัวอย่าง เสนอ 2-4 อย่างถัดไปจาก §17/§19 แล้วให้ผู้ใช้เลือก ห้ามสร้างต่อเอง
- ใช้ brand tokens ใน §15 ตามนี้เป๊ะ และทำตาม Integration-ready defaults ใน §14; โค้ดต้องตรงกับ Data Model §11
- เขียนโค้ดให้ทดสอบได้ตาม acceptance criteria §7 และ BR §10
- เก็บ `CHANGELOG.md` สั้นๆ
- คุยกับผู้ใช้เป็นภาษาไทย; โค้ด, comment, ชื่อตัวแปร และ commit message เป็นภาษาอังกฤษ
