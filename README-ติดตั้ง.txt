GGN Docs - Inspection Time Report (Integration Package)

แพ็กเกจนี้ประกอบด้วยไฟล์ใหม่ 2 ไฟล์ และไฟล์เดิมที่แก้ไขจุดเชื่อมต่อ 3 ไฟล์

ไฟล์ใหม่:
- gs/inspection-time-report.gs
- js/inspection-time-report.js

ไฟล์เดิมที่แก้ไข:
- gs/code.gs : เพิ่ม POST action getInspectionTimeReport
- index.html : เพิ่มเมนู Admin และโหลด JS module ใหม่
- js/navigation.js : ควบคุมสิทธิ์เมนูและเปิดหน้า report

วิธีนำไปใช้:
1. สำรองโปรเจกต์ GGN Docs ปัจจุบันก่อน
2. นำไฟล์ทั้ง 5 ไฟล์ในโฟลเดอร์นี้ไปแทนที่/เพิ่มในโปรเจกต์เดิมตาม path ที่ระบุ
3. ตรวจสอบว่า Apps Script project มีไฟล์ gs/inspection-time-report.gs เพิ่มแล้ว
4. Deploy Apps Script เป็นเวอร์ชันใหม่หลังทดสอบ

หมายเหตุ:
- รายงานอ่านข้อมูลจาก Inspections และ LocationMaster เท่านั้น ไม่สร้าง Sheet ใหม่
- Backend ตรวจสิทธิ์ Admin จาก Users ผ่าน getInspectionUserByEmail()
- Frontend เรียก API ผ่าน postGGNAPI()
- ไฟล์ gs/code.gs และ js/navigation.js มีการแก้ไขเฉพาะจุดเชื่อมต่อรายงานใหม่นี้
- ชุดนี้ยังไม่รวมการทดสอบกับ Spreadsheet จริงหรือการ Deploy จริง
