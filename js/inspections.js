/**
 * ======================================================
 * GGN Docs
 * Inspection System
 * ======================================================
 *
 * File: inspections.js
 * Version: v2.6.4
 * Updated: 2026-12-08
 *
 * v2.6.4
 * - แสดง Zone ของ User ตั้งแต่เปิดฟอร์ม สำหรับ User ที่มี Zone ประจำ
 * - Admin ที่มี Zone = All ยังคงแสดง Zone ตามจุดตรวจที่เลือก
 * - คงการใช้ Zone จาก LocationMaster เป็นข้อมูลหลักเมื่อเลือกจุดตรวจ
 *
 * v2.6.3
 * - แสดง Zone ตามจุดตรวจที่เลือกจาก LocationMaster ไม่ยึด Zone เดิมของ User
 * - อัปเดต Zone อัตโนมัติเมื่อเปลี่ยนจุดตรวจ
 * - ให้ Zone ของจุดตรวจที่เลือกมีความสำคัญก่อน Zone เดิมขณะบันทึก Edit
 * - คงโครงสร้างข้อมูลเดิมและรองรับ Legacy Inspection
 *
 * v2.6.5
 * - แก้ Zone ค้างเป็นค่าเดิมจาก Session User หลังเปลี่ยน Zone ใน Users
 * - อ่าน Zone จาก LocationMaster ที่ API กรองมาให้ผู้ใช้แทน user.zone ที่อาจเป็น Cache เก่า
 * - หากมี LocationMaster เพียง Zone เดียว ให้แสดง Zone นั้นทันที
 * - เมื่อเปลี่ยนจุดตรวจ ให้อัปเดต Zone จากจุดตรวจที่เลือกทันที
 * - คง Zone เดิมเฉพาะ Legacy Edit ที่ไม่มีข้อมูล LocationMaster
 *
 * v2.6.2
 * - เพิ่ม Save Lock ตั้งแต่เริ่ม saveInspection ก่อนขั้นตอน async/แปลงรูป
 * - ปิดปุ่มบันทึกทันที ป้องกันคำขอบันทึกซ้อนจากการคลิกซ้ำ
 * - ป้องกัน setupInspections ผูก Event ปุ่มบันทึกซ้ำ
 * - คงโครงสร้างข้อมูลเดิมและการส่ง Telegram ผ่าน Backend เพียงเส้นทางเดิม
 *
 * v2.6.1
 * - แจ้งผลการส่ง Telegram แยกจากผลการบันทึกข้อมูล
 * - ป้องกันการพิมพ์ Base64 รูปภาพลง Console Log
 * - ปรับคำอธิบายโครงสร้างคอลัมน์ inspectionReport เป็น S
 *
 * v2.6.0
 * - แยกหมายเหตุและแนวทางแก้ไขสำหรับเอกสาร ISO ออกจากรายงานการตรวจ Telegram
 * - เพิ่มการอ่าน/บันทึก/โหลด/ล้างช่อง inspectionReport แยกจาก remark และ solution
 * - ย้ายรูปภาพเป็นระดับรายงาน (#inspection-photos) สูงสุด 10 รูป
 * - เตรียมรูปเป็น payload สำหรับ Telegram เท่านั้น ไม่เก็บรูปใน Sheet หรือ Drive
 * - คง API save/update และโครงสร้างเดิม A:R พร้อม inspectionReport ในคอลัมน์ S
 *
 * Version History
 *
 * v2.4.1
 * - แก้ validateInspectionForm() ให้รองรับ location และ locationName
 * - รองรับ Edit Inspection รุ่นใหม่ที่มี location
 * - รองรับ Legacy Inspection ที่ใช้ locationName
 * - ปรับการตรวจสอบ Edit ให้สอดคล้องกับ populateInspectionForm()
 * - คงการรองรับ Inspection ที่ไม่มี pointId
 * - คง Promise Lock สำหรับป้องกัน Initialize ซ้ำ
 * - คง Memory Cache สำหรับ Inspection Settings / LocationMaster
 *
 * v2.4.0
 * - ป้องกัน initialize ซ้อนกัน
 * - ไม่ mark page ready ถ้าข้อมูลไม่ครบ
 * - Retry ได้เมื่อ Location / Settings โหลดไม่สำเร็จ
 * - ใช้ Memory Cache เมื่อข้อมูลโหลดสำเร็จแล้ว
 *
 * v2.1.0
 * - เพิ่มการทำงานให้สอดคล้องกับ Inspection Permission
 * - ใช้ Session User เป็น Current User
 * - loadInspections() ใช้ apiGetInspections()
 * - ส่ง Email ผู้ใช้งานผ่าน api.js เพื่อให้ Backend ตรวจสอบสิทธิ์
 * - Inspector ของ Inspection ใหม่มาจาก User ที่ Login
 * - pointId และ Zone ของ Inspection ใหม่มาจาก LocationMaster
 * - Admin ที่มี Zone = All จะไม่ถูกบันทึก Zone เป็น All
 * - Admin สามารถเลือก Location ได้ทุก Zone
 * - User เห็นเฉพาะ Location ใน Zone ของตนเอง
 * - คงการ Edit Inspection เดิม
 * - คงการรองรับ Inspection เก่าที่ไม่มี pointId
 * - คงโครงสร้าง Inspections เดิม A:R
 * - ไม่กระทบ FM-OP-11 Version 1
 *
 * v2.0.0
 * - เปลี่ยนระบบ Inspection เป็น User → Zone → LocationMaster
 * - Zone มาจาก Google Account / Users
 * - Inspector มาจาก User ที่ Login
 * - Location มาจาก LocationMaster
 * - เพิ่มการรองรับ pointId
 * - Admin Zone = All สามารถเห็น Location ทุก Zone
 * - User ทั่วไปเห็นเฉพาะ Location ใน Zone ของตนเอง
 * - Backend เป็นผู้ตรวจสอบสิทธิ์และ Location ซ้ำอีกครั้ง
 * - รองรับการ Edit ข้อมูล Inspection เดิม
 * - รักษาโครงสร้าง Inspection เดิมเพื่อไม่กระทบ FM-OP-11 Version 1
 *
 * v1.0.0
 * - ระบบ Inspection เดิม
 *
 * ======================================================
 */


// ======================================================
// LOCAL STATE
// ======================================================

// Location จาก LocationMaster
let inspectionMasterLocations = [];

// ป้องกันการบันทึก Inspection ซ้อนจากการคลิกซ้ำ
let inspectionSaveInProgress = false;


// ======================================================
// SETUP INSPECTION
// ======================================================

function setupInspections() {

    const saveButton =
        document.getElementById(
            "save-inspection-button"
        );


    const resetButton =
        document.getElementById(
            "reset-inspection-button"
        );


    // ----------------------------------------
    // SAVE BUTTON
    // ----------------------------------------

    if (
        saveButton &&
        saveButton.dataset.inspectionSaveBound !== "true"
    ) {

        saveButton.addEventListener(
            "click",
            saveInspection
        );

        saveButton.dataset.inspectionSaveBound = "true";

    }


    // ----------------------------------------
    // RESET BUTTON
    // ----------------------------------------

    if (
        resetButton &&
        resetButton.dataset.inspectionResetBound !== "true"
    ) {

        resetButton.addEventListener(
            "click",
            resetInspectionForm
        );

        resetButton.dataset.inspectionResetBound = "true";

    }


    // ----------------------------------------
    // UPDATE ZONE WHEN LOCATION CHANGES
    // ----------------------------------------

    const locationSelect =
        document.getElementById(
            "inspection-location"
        );

    if (
        locationSelect &&
        locationSelect.dataset.inspectionZoneBound !== "true"
    ) {

        locationSelect.addEventListener(
            "change",
            renderInspectionZones
        );

        locationSelect.dataset.inspectionZoneBound = "true";

    }


    // ----------------------------------------
    // OTHER INSPECTION PAGE EVENTS
    // ----------------------------------------

    if (
        typeof setupInspectionPageEvents ===
        "function"
    ) {

        setupInspectionPageEvents();

    }


    // ----------------------------------------
    // REPORT-LEVEL TELEGRAM PHOTO INPUT
    // รูปภาพแนบระดับรายงาน ไม่แยกตามรายการตรวจ
    // ----------------------------------------

    setupInspectionReportPhotoInput();

}


// ======================================================
// GGN DOCS - INSPECTION PAGE INITIALIZATION
// VERSION: 2.4.0
//
// CHANGE:
// - ป้องกัน initialize ซ้อนกัน
// - ไม่ mark page ready ถ้าข้อมูลไม่ครบ
// - Retry ได้เมื่อ Location / Settings โหลดไม่สำเร็จ
// - ใช้ Memory Cache เมื่อข้อมูลโหลดสำเร็จแล้ว
// ======================================================

async function initializeInspectionPage() {

    // ----------------------------------------
    // PREVENT DUPLICATE INITIALIZATION
    // ----------------------------------------

    if (inspectionInitializationPromise) {

        console.log(
            "Inspection กำลัง Initialize อยู่แล้ว → รอ Request เดิม"
        );

        return inspectionInitializationPromise;

    }


    inspectionInitializationPromise =
        (async function () {

            console.log(
                "เตรียมหน้า การตรวจ ISO..."
            );


            // ----------------------------------------
            // CURRENT USER
            // ----------------------------------------

            const user =
                getCurrentUser();


            if (
                !user ||
                !user.email
            ) {

                console.warn(
                    "ไม่พบ Current User ขณะเปิดหน้า Inspection"
                );

                inspectionPageInitialized =
                    false;

                return false;

            }


            console.log(
                "Current Inspection User:",
                user
            );


            // ----------------------------------------
            // DEFAULT DATE / TIME
            // ----------------------------------------

            setDefaultInspectionDateTime();


            // ----------------------------------------
            // CACHE READY
            // ----------------------------------------

            if (
                inspectionSettingsLoaded &&
                inspectionLocationsLoaded &&
                Array.isArray(inspectionItems) &&
                inspectionItems.length > 0 &&
                Array.isArray(inspectionMasterLocations)
            ) {

                console.log(
                    "Inspection ใช้ข้อมูลจาก Memory Cache"
                );


                inspectionPageInitialized =
                    true;


                renderInspectionUser();

                renderInspectionZones();

                renderInspectionInspectors();

                renderInspectionLocations();

                renderInspectionItems();

                updateInspectionFormMode();


                console.log(
                    "เปิดหน้า Inspection จาก Cache สำเร็จ"
                );


                return true;

            }


            // ----------------------------------------
            // CACHE NOT READY
            // ----------------------------------------

            inspectionPageInitialized =
                false;


            console.log(
                "Inspection Cache ยังไม่พร้อม → ตรวจสอบข้อมูลพื้นฐาน"
            );


            const loadTasks = [];


            // ----------------------------------------
            // LOAD INSPECTION SETTINGS
            // ----------------------------------------

            if (
                !inspectionSettingsLoaded ||
                !Array.isArray(inspectionItems) ||
                inspectionItems.length === 0
            ) {

                console.log(
                    "กำลังโหลด Inspection Items..."
                );


                loadTasks.push(

                    loadInspectionSettings()

                        .then(
                            function () {

                                const success =
                                    Array.isArray(
                                        inspectionItems
                                    ) &&
                                    inspectionItems.length > 0;


                                inspectionSettingsLoaded =
                                    success;


                                if (success) {

                                    console.log(
                                        "Inspection Items พร้อม:",
                                        inspectionItems.length,
                                        "รายการ"
                                    );

                                } else {

                                    console.error(
                                        "Inspection Items โหลดแล้วแต่ไม่มีข้อมูล"
                                    );

                                }


                                return success;

                            }
                        )

                        .catch(
                            function (error) {

                                inspectionSettingsLoaded =
                                    false;


                                console.error(
                                    "โหลด Inspection Items ไม่สำเร็จ:",
                                    error
                                );


                                return false;

                            }
                        )

                );

            }


            // ----------------------------------------
            // LOAD LOCATION MASTER
            // ----------------------------------------

            if (
                !inspectionLocationsLoaded ||
                !Array.isArray(
                    inspectionMasterLocations
                )
            ) {

                console.log(
                    "กำลังโหลด LocationMaster..."
                );


                loadTasks.push(

                    loadInspectionMasterLocations()

                        .then(
                            function () {

                                return (
                                    inspectionLocationsLoaded &&
                                    Array.isArray(
                                        inspectionMasterLocations
                                    )
                                );

                            }
                        )

                        .catch(
                            function (error) {

                                inspectionLocationsLoaded =
                                    false;


                                console.error(
                                    "โหลด LocationMaster ไม่สำเร็จ:",
                                    error
                                );


                                return false;

                            }
                        )

                );

            }


            // ----------------------------------------
            // WAIT FOR ALL REQUIRED DATA
            // ----------------------------------------

            const results =
                await Promise.all(
                    loadTasks
                );


            console.log(
                "ผลการโหลดข้อมูลพื้นฐาน Inspection:",
                results
            );


            // ----------------------------------------
            // FINAL VALIDATION
            // ----------------------------------------

            const settingsReady =
                inspectionSettingsLoaded &&
                Array.isArray(
                    inspectionItems
                ) &&
                inspectionItems.length > 0;


            const locationsReady =
                inspectionLocationsLoaded &&
                Array.isArray(
                    inspectionMasterLocations
                );


            // ----------------------------------------
            // NOT READY
            // ----------------------------------------

            if (
                !settingsReady ||
                !locationsReady
            ) {

                inspectionPageInitialized =
                    false;


                console.error(
                    "Inspection ยังไม่พร้อม:",
                    {
                        settingsReady:
                            settingsReady,

                        settingsCount:
                            Array.isArray(
                                inspectionItems
                            )
                                ? inspectionItems.length
                                : 0,

                        locationsReady:
                            locationsReady,

                        locationsCount:
                            Array.isArray(
                                inspectionMasterLocations
                            )
                                ? inspectionMasterLocations.length
                                : 0
                    }
                );


                // ----------------------------------------
                // USER MESSAGE
                // ----------------------------------------

                const missing = [];


                if (!settingsReady) {

                    missing.push(
                        "รายการตรวจ 7 รายการ"
                    );

                }


                if (!locationsReady) {

                    missing.push(
                        "จุดตรวจ"
                    );

                }


                alert(
                    "ไม่สามารถเตรียมหน้าบันทึกตรวจได้\n\n" +
                    "ข้อมูลที่ยังโหลดไม่สำเร็จ:\n" +
                    missing.join("\n") +
                    "\n\nกรุณาลองเปิดหน้านี้อีกครั้ง"
                );


                return false;

            }


            // ----------------------------------------
            // PAGE READY
            // ----------------------------------------

            inspectionPageInitialized =
                true;


            // ----------------------------------------
            // RENDER
            // ----------------------------------------

            renderInspectionUser();

            renderInspectionZones();

            renderInspectionInspectors();

            renderInspectionLocations();

            renderInspectionItems();

            updateInspectionFormMode();


            console.log(
                "เตรียมหน้า Inspection สำเร็จ:",
                {
                    items:
                        inspectionItems.length,

                    locations:
                        inspectionMasterLocations.length
                }
            );


            return true;

        })();


    try {

        return await inspectionInitializationPromise;

    } finally {

        inspectionInitializationPromise =
            null;

    }

}


// ======================================================
// LOAD LOCATION MASTER
// ======================================================

async function loadInspectionMasterLocations() {

    const user =
        getCurrentUser();


    if (
        !user ||
        !user.email
    ) {

        inspectionMasterLocations =
            [];

        inspectionLocationsLoaded =
            false;


        console.warn(
            "ไม่สามารถโหลด LocationMaster ได้ เพราะไม่พบ User Email"
        );


        return false;

    }


    // ----------------------------------------
    // CACHE CHECK
    // ----------------------------------------

    if (
        inspectionLocationsLoaded &&
        Array.isArray(
            inspectionMasterLocations
        )
    ) {

        console.log(
            "LocationMaster ใช้ข้อมูลจาก Memory Cache:",
            inspectionMasterLocations.length,
            "จุด"
        );


        return true;

    }


    try {

        console.log(
            "กำลังโหลด LocationMaster สำหรับ:",
            user.email
        );


        const data =
            await apiGetInspectionLocations(
                user.email
            );


        console.log(
            "Inspection Locations response:",
            data
        );


        if (
            !data ||
            !data.success
        ) {

            inspectionMasterLocations =
                [];

            inspectionLocationsLoaded =
                false;


            console.error(
                "ไม่สามารถโหลด LocationMaster:",
                data
                    ? data.message
                    : "ไม่พบข้อมูล"
            );


            return false;

        }


        const locations =
            Array.isArray(
                data.locations
            )
                ? data.locations
                : [];


        // ----------------------------------------
        // SUCCESS แต่ไม่มี locations
        // ถือว่ายังไม่พร้อม
        // ----------------------------------------

        if (
            locations.length === 0
        ) {

            inspectionMasterLocations =
                [];

            inspectionLocationsLoaded =
                false;


            console.error(
                "LocationMaster API สำเร็จ แต่ไม่พบจุดตรวจ"
            );


            return false;

        }


        inspectionMasterLocations =
            locations;


        inspectionLocationsLoaded =
            true;


        console.log(
            "โหลด LocationMaster สำเร็จ:",
            inspectionMasterLocations.length,
            "จุด"
        );


        return true;


    } catch (error) {

        console.error(
            "loadInspectionMasterLocations Error:",
            error
        );


        inspectionMasterLocations =
            [];

        inspectionLocationsLoaded =
            false;


        return false;

    }

}


// ======================================================
// RENDER CURRENT USER
// ======================================================

function renderInspectionUser() {

    const user =
        getCurrentUser();


    if (!user) {
        return;
    }


    // ----------------------------------------
    // ZONE
    // Zone แสดงตาม Location ที่เลือกจาก LocationMaster
    // ----------------------------------------

    renderInspectionZones();


    // ----------------------------------------
    // INSPECTOR
    // ----------------------------------------

    const inspectorInput =
        document.getElementById(
            "inspection-inspector"
        );


    if (inspectorInput) {

        inspectorInput.innerHTML =
            "";


        const option =
            document.createElement(
                "option"
            );


        option.value =
            user.name ||
            "";


        option.textContent =
            user.name ||
            "-";


        inspectorInput.appendChild(
            option
        );


        inspectorInput.value =
            user.name ||
            "";


        inspectorInput.disabled =
            true;

    }


    console.log(
        "กำหนด Zone / Inspector จาก User:",
        {
            zone: user.zone || "",
            inspector: user.name || ""
        }
    );

}


// ======================================================
// DEFAULT DATE / TIME
// ======================================================

function setDefaultInspectionDateTime() {

    const dateInput =
        document.getElementById(
            "inspection-date"
        );


    const timeInput =
        document.getElementById(
            "inspection-time"
        );


    const now =
        new Date();


    // ----------------------------------------
    // DATE
    // ----------------------------------------

    if (
        dateInput &&
        !dateInput.value
    ) {

        const year =
            now.getFullYear();


        const month =
            String(
                now.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                now.getDate()
            ).padStart(
                2,
                "0"
            );


        dateInput.value =
            `${year}-${month}-${day}`;

    }


    // ----------------------------------------
    // TIME
    // ----------------------------------------

    if (
        timeInput &&
        !timeInput.value
    ) {

        const hours =
            String(
                now.getHours()
            ).padStart(
                2,
                "0"
            );


        const minutes =
            String(
                now.getMinutes()
            ).padStart(
                2,
                "0"
            );


        timeInput.value =
            `${hours}:${minutes}`;

    }

}


// ======================================================
// NORMALIZE DATE FOR HTML DATE INPUT
// ======================================================

function normalizeDateForInput(
    value
) {

    if (!value) {
        return "";
    }


    const str =
        String(
            value
        ).trim();


    // ----------------------------------------
    // ALREADY YYYY-MM-DD
    // ----------------------------------------

    if (
        /^\d{4}-\d{2}-\d{2}$/.test(
            str
        )
    ) {

        return str;

    }


    // ----------------------------------------
    // DD/MM/YYYY
    // ----------------------------------------

    const match =
        str.match(
            /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
        );


    if (match) {

        const day =
            String(
                match[1]
            ).padStart(
                2,
                "0"
            );


        const month =
            String(
                match[2]
            ).padStart(
                2,
                "0"
            );


        const year =
            match[3];


        return (
            `${year}-${month}-${day}`
        );

    }


    return "";

}


// ======================================================
// LOAD INSPECTIONS
// ======================================================
// Permission ถูกตรวจสอบที่ Backend
//
// apiGetInspections()
// จะดึง Email จาก ggnDocsUser
// แล้วส่งไป Backend ให้ตรวจสอบ User / Admin
// ======================================================

async function loadInspections() {

    try {

        console.log(
            "กำลังโหลดข้อมูล Inspections..."
        );


        // ----------------------------------------
        // CURRENT USER
        // ----------------------------------------

        const user =
            getCurrentUser();


        if (
            !user ||
            !user.email
        ) {

            console.warn(
                "ไม่พบ Current User สำหรับโหลด Inspections"
            );


            inspectionRecords =
                [];


            return;

        }


        // ----------------------------------------
        // USE API LAYER
        // ----------------------------------------

        const data =
            await apiGetInspections();


        console.log(
            "getInspections response:",
            data
        );


        if (
            !data ||
            !data.success
        ) {

            console.error(
                "ไม่สามารถโหลด Inspections:",
                data
                    ? data.message
                    : "ไม่พบข้อมูล"
            );


            inspectionRecords =
                [];


            return;

        }


        inspectionRecords =
            Array.isArray(
                data.inspections
            )
                ? data.inspections
                : [];


        console.log(
            "โหลด Inspections สำเร็จ:",
            inspectionRecords
        );


        console.log(
            "จำนวนรายการตรวจ:",
            inspectionRecords.length
        );


    } catch (error) {

        console.error(
            "เกิดข้อผิดพลาดในการโหลด Inspections:",
            error
        );


        inspectionRecords =
            [];

    }

}


// ======================================================
// RENDER INSPECTION ZONES
// ======================================================

function renderInspectionZones() {

    const select =
        document.getElementById(
            "inspection-zone"
        );


    if (!select) {

        console.warn(
            "ไม่พบ #inspection-zone"
        );

        return;

    }


    const selectedLocation =
        getSelectedInspectionLocation();


    // ----------------------------------------
    // ZONE SOURCE OF TRUTH
    // ----------------------------------------
    // ห้ามใช้ user.zone เป็นค่าหลัก เพราะ Session User
    // อาจยังเก็บ Zone เก่าหลังมีการแก้ไข Users sheet
    // API ได้กรอง LocationMaster ตาม Zone ล่าสุดแล้ว
    // ----------------------------------------

    const availableZones =
        Array.from(
            new Set(
                (Array.isArray(inspectionMasterLocations)
                    ? inspectionMasterLocations
                    : []
                )
                    .map(function (location) {
                        return String(
                            location && location.zone || ""
                        ).trim();
                    })
                    .filter(Boolean)
            )
        );


    let zone =
        selectedLocation
            ? String(selectedLocation.zone || "").trim()
            : "";


    // User ทั่วไปมี LocationMaster ที่ถูกกรองเหลือ Zone เดียว
    // จึงแสดง Zone ล่าสุดได้ทันทีตั้งแต่เปิดฟอร์ม
    // Admin ที่เห็นหลาย Zone ต้องเลือกจุดตรวจก่อน
    if (!zone && availableZones.length === 1) {

        zone = availableZones[0];

    }


    // Legacy Edit ที่ไม่มี pointId/LocationMaster
    // ใช้ Zone ที่บันทึกไว้กับรายการเดิมเป็น fallback เท่านั้น
    if (
        !zone &&
        inspectionMode === "edit" &&
        editingInspectionData &&
        availableZones.length === 0
    ) {

        zone = String(
            editingInspectionData.zone || ""
        ).trim();

    }


    select.innerHTML = "";


    const option =
        document.createElement("option");


    option.value = zone;

    option.textContent =
        zone ||
        "-- เลือกจุดตรวจเพื่อแสดงเขต --";


    select.appendChild(option);

    select.value = zone;

    select.disabled = true;


    console.log(
        "กำหนด Zone จาก LocationMaster ล่าสุด:",
        {
            zone: zone,
            availableZones: availableZones,
            pointId: selectedLocation
                ? selectedLocation.pointId
                : ""
        }
    );

}


// ======================================================
// RENDER INSPECTION LOCATIONS
// ======================================================

function renderInspectionLocations() {

    const select =
        document.getElementById(
            "inspection-location"
        );


    if (!select) {

        console.warn(
            "ไม่พบ #inspection-location"
        );


        return;

    }


    select.innerHTML = `
        <option value="">
            -- เลือกจุดตรวจ --
        </option>
    `;


    if (
        !Array.isArray(
            inspectionMasterLocations
        )
    ) {

        return;

    }


    inspectionMasterLocations.forEach(
        function (
            location
        ) {

            if (!location) {
                return;
            }


            const pointId =
                String(
                    location.pointId ||
                    ""
                ).trim();


            const locationName =
                String(
                    location.location ||
                    location.locationName ||
                    ""
                ).trim();


            const locationZone =
                String(
                    location.zone ||
                    ""
                ).trim();


            if (
                !pointId ||
                !locationName
            ) {

                return;

            }


            const option =
                document.createElement(
                    "option"
                );


            option.value =
                pointId;


            option.textContent =
                locationName;


            option.dataset.pointId =
                pointId;


            option.dataset.zone =
                locationZone;


            option.dataset.location =
                locationName;


            select.appendChild(
                option
            );

        }
    );


    console.log(
        "Render LocationMaster สำเร็จ:",
        inspectionMasterLocations
    );


    // อัปเดต Zone หลังสร้างรายการจุดตรวจเสร็จ
    renderInspectionZones();

}


// ======================================================
// RENDER INSPECTION INSPECTORS
// ======================================================

function renderInspectionInspectors() {

    const select =
        document.getElementById(
            "inspection-inspector"
        );


    if (!select) {

        console.warn(
            "ไม่พบ #inspection-inspector"
        );


        return;

    }


    const user =
        getCurrentUser();


    select.innerHTML =
        "";


    if (!user) {

        return;

    }


    const inspectorName =
        user.name ||
        "";


    if (!inspectorName) {

        return;

    }


    const option =
        document.createElement(
            "option"
        );


    option.value =
        inspectorName;


    option.textContent =
        inspectorName;


    select.appendChild(
        option
    );


    select.value =
        inspectorName;


    select.disabled =
        true;


    console.log(
        "กำหนด Inspector จาก User:",
        inspectorName
    );

}



// ======================================================
// REPORT-LEVEL PHOTO INPUT
// - ใช้ input เดียว #inspection-photos
// - รองรับสูงสุด 10 รูปต่อรายงาน
// - รูปส่งให้ Backend เพื่อส่ง Telegram เท่านั้น
// - ไม่บันทึกรูปลง Drive หรือ Sheet จาก Frontend
// ======================================================

function setupInspectionReportPhotoInput() {

    const input =
        document.getElementById("inspection-photos");

    const preview =
        document.getElementById("inspection-photo-preview");

    if (!input || input.dataset.inspectionPhotoBound === "true") {
        return;
    }

    input.dataset.inspectionPhotoBound = "true";
    input.multiple = true;
    input.accept = "image/*";

    input.addEventListener("change", function () {

        const files = Array.from(input.files || []);

        if (files.length > 10) {
            alert("แนบรูปได้สูงสุด 10 รูปต่อรายงาน");
            input.value = "";
            if (preview) preview.innerHTML = "";
            return;
        }

        if (preview) {
            preview.innerHTML = "";

            files.forEach(function (file) {
                if (!file.type || !file.type.startsWith("image/")) {
                    return;
                }

                const url = URL.createObjectURL(file);
                const image = document.createElement("img");
                image.src = url;
                image.alt = file.name || "ภาพประกอบรายงาน";
                image.className = "inspection-report-photo-preview-image";
                image.style.maxWidth = "120px";
                image.style.maxHeight = "120px";
                image.style.objectFit = "cover";
                image.style.margin = "4px";
                image.onload = function () {
                    URL.revokeObjectURL(url);
                };
                preview.appendChild(image);
            });
        }

    });

}


// ======================================================
// RENDER INSPECTION ITEMS
// - แสดงรายการตรวจทั้ง 7 ข้อ
// - ไม่มีช่องแนบรูปแยกตามรายการ
// ======================================================

function renderInspectionItems() {

    const container =
        document.getElementById("inspection-items");

    if (!container) {
        return;
    }

    if (
        !Array.isArray(inspectionItems) ||
        inspectionItems.length === 0
    ) {

        container.innerHTML = `
            <div class="inspection-empty">
                <div>📋</div>
                <strong>ยังไม่มีรายการตรวจ</strong>
                <span>ไม่พบรายการตรวจในระบบ</span>
            </div>
        `;

        return;
    }

    const sortedItems =
        [...inspectionItems].sort(function (a, b) {

            const aNo =
                Number(
                    a.sortOrder ||
                    a.itemNo ||
                    a.no ||
                    999
                );

            const bNo =
                Number(
                    b.sortOrder ||
                    b.itemNo ||
                    b.no ||
                    999
                );

            return aNo - bNo;

        });

    container.innerHTML = "";

    sortedItems.forEach(function (item, index) {

        const itemNumber =
            item.sortOrder ||
            item.itemNo ||
            item.no ||
            index + 1;

        const itemText =
            item.settingName ||
            item.name ||
            item.item ||
            item.description ||
            "";

        const row =
            document.createElement("div");

        row.className = "inspection-item";
        row.dataset.itemNo = itemNumber;

        row.innerHTML = `
            <div class="inspection-item-header">
                <div class="inspection-item-number">
                    ${escapeHTML(itemNumber)}
                </div>

                <div class="inspection-item-text">
                    ${escapeHTML(itemText)}
                </div>
            </div>

            <div class="inspection-result-group">

                <label class="inspection-result-option">
                    <input
                        type="radio"
                        name="inspection-result-${escapeHTML(itemNumber)}"
                        value="ผ่าน"
                    >
                    <span>ผ่าน</span>
                </label>

                <label class="inspection-result-option">
                    <input
                        type="radio"
                        name="inspection-result-${escapeHTML(itemNumber)}"
                        value="ไม่ผ่าน"
                    >
                    <span>ไม่ผ่าน</span>
                </label>

            </div>
        `;

        container.appendChild(row);

    });

}

// ======================================================
// COLLECT INSPECTION ITEMS
// ======================================================

function collectInspectionItems() {

    const container =
        document.getElementById("inspection-items");

    if (!container) {
        return [];
    }

    const rows =
        container.querySelectorAll(".inspection-item");

    const result = [];

    rows.forEach(function (row) {

        const resultInput =
            row.querySelector(
                'input[type="radio"]:checked'
            );

        const itemText =
            row.querySelector(".inspection-item-text");

        result.push({

            itemNo:
                row.dataset.itemNo,

            item:
                itemText
                    ? itemText.textContent.trim()
                    : "",

            result:
                resultInput
                    ? resultInput.value
                    : ""

        });

    });

    return result;

}


// ======================================================
// COLLECT REMARK
// ======================================================

function collectInspectionRemark() {

    const input =
        document.getElementById(
            "inspection-remark"
        );

    return input
        ? String(input.value || "").trim()
        : "";

}


// ======================================================
// COLLECT ISO SOLUTION
// ======================================================

function collectInspectionSolution() {

    const input =
        document.getElementById(
            "inspection-solution"
        );

    return input
        ? String(input.value || "").trim()
        : "";

}


// ======================================================
// COLLECT TELEGRAM REPORT
// ======================================================

function collectInspectionReport() {

    const input =
        document.getElementById(
            "inspection-report"
        );

    return input
        ? String(input.value || "").trim()
        : "";

}


// ======================================================
// GET SELECTED LOCATION
// ======================================================

function getSelectedInspectionLocation() {

    const select =
        document.getElementById(
            "inspection-location"
        );


    if (
        !select ||
        !select.value
    ) {

        return null;

    }


    const option =
        select.options[
            select.selectedIndex
        ];


    if (!option) {

        return null;

    }


    return {

        pointId:
            String(
                option.dataset.pointId ||
                option.value ||
                ""
            ).trim(),

        location:
            String(
                option.dataset.location ||
                option.textContent.trim() ||
                ""
            ).trim(),

        zone:
            String(
                option.dataset.zone ||
                ""
            ).trim()

    };

}


// ======================================================
// VALIDATE INSPECTION FORM
// ======================================================
// รองรับทั้ง:
//
// New Inspection:
//   location
//   pointId
//
// Newer Edit:
//   location
//   pointId
//
// Legacy Edit:
//   locationName
//   ไม่มี pointId
//
// IMPORTANT:
// Edit จะไม่บังคับ pointId
// เพราะ Inspection รุ่นเก่าสามารถไม่มี pointId ได้
// ======================================================

function validateInspectionForm() {

    const inspectionDate =
        document.getElementById(
            "inspection-date"
        );


    const inspectionTime =
        document.getElementById(
            "inspection-time"
        );


    const location =
        document.getElementById(
            "inspection-location"
        );


    const user =
        getCurrentUser();


    // ------------------------------------------------
    // CURRENT USER
    // ------------------------------------------------

    if (
        !user
    ) {

        alert(
            "ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่"
        );


        return false;

    }


    // ------------------------------------------------
    // DATE
    // ------------------------------------------------

    if (
        !inspectionDate ||
        !inspectionDate.value
    ) {

        alert(
            "กรุณาเลือกวันที่ตรวจ"
        );


        return false;

    }


    // ------------------------------------------------
    // TIME
    // ------------------------------------------------

    if (
        !inspectionTime ||
        !inspectionTime.value
    ) {

        alert(
            "กรุณาเลือกเวลาตรวจ"
        );


        return false;

    }


    // ------------------------------------------------
    // SELECTED LOCATION
    // ------------------------------------------------

    const selectedLocation =
        getSelectedInspectionLocation();


    // ------------------------------------------------
    // CREATE MODE
    // ------------------------------------------------
    //
    // Inspection ใหม่ต้องมี:
    // - Point ID
    // - Location
    // - Zone
    //
    // Zone จริงต้องมาจาก LocationMaster
    // ------------------------------------------------

    if (
        inspectionMode === "create"
    ) {

        if (
            !location ||
            !location.value
        ) {

            alert(
                "กรุณาเลือกจุดตรวจ"
            );


            return false;

        }


        if (
            !selectedLocation ||
            !selectedLocation.pointId
        ) {

            alert(
                "ไม่พบ Point ID ของจุดตรวจ"
            );


            return false;

        }


        if (
            !selectedLocation.location
        ) {

            alert(
                "ไม่พบชื่อจุดตรวจ"
            );


            return false;

        }


        if (
            !selectedLocation.zone
        ) {

            alert(
                "ไม่พบ Zone ของจุดตรวจจาก LocationMaster"
            );


            return false;

        }


        // --------------------------------------------
        // ADMIN SAFETY CHECK
        // --------------------------------------------
        // Admin ที่มี Zone = All
        // ใช้ All เป็น Access Scope เท่านั้น
        // ห้ามบันทึก Inspection เป็น Zone = All
        // --------------------------------------------

        if (
            String(
                selectedLocation.zone ||
                ""
            ).trim().toLowerCase() === "all"
        ) {

            console.error(
                "ไม่อนุญาตให้สร้าง Inspection ด้วย Zone = All:",
                selectedLocation
            );


            alert(
                "ไม่สามารถบันทึก Inspection ด้วย Zone = All ได้ กรุณาเลือกจุดตรวจใหม่"
            );


            return false;

        }

    }


    // ------------------------------------------------
    // EDIT MODE
    // ------------------------------------------------
    //
    // รองรับ:
    //
    // 1. Inspection ใหม่:
    //    original.location
    //
    // 2. Inspection Legacy:
    //    original.locationName
    //
    // 3. Inspection ที่มี pointId:
    //    original.pointId
    //
    // ไม่บังคับ pointId เพราะ Legacy ไม่มี pointId
    // ------------------------------------------------

    if (
        inspectionMode === "edit"
    ) {

        const original =
            editingInspectionData ||
            {};


        // --------------------------------------------
        // RECORD ID
        // --------------------------------------------

        if (
            !original.recordId
        ) {

            alert(
                "ไม่พบรหัสรายการตรวจเดิม"
            );


            return false;

        }


        // --------------------------------------------
        // NORMALIZE ORIGINAL LOCATION
        // --------------------------------------------
        //
        // รองรับทั้ง:
        // location
        // locationName
        // --------------------------------------------

        const originalLocation =
            String(
                original.location ||
                original.locationName ||
                ""
            ).trim();


        if (
            !originalLocation
        ) {

            alert(
                "ไม่พบข้อมูลจุดตรวจเดิม"
            );


            return false;

        }


        // --------------------------------------------
        // LOCATION CHECK
        // --------------------------------------------
        //
        // กรณีข้อมูลใหม่:
        // select จะมี value
        //
        // กรณี Legacy:
        // option อาจมี value = ""
        // แต่ originalLocation ยังมีข้อมูล
        //
        // ดังนั้น Legacy สามารถ Edit ต่อได้
        // --------------------------------------------

        if (
            !location
        ) {

            console.warn(
                "ไม่พบ #inspection-location แต่ Edit มีข้อมูล Location เดิม:",
                originalLocation
            );

        } else if (
            !location.value &&
            !originalLocation
        ) {

            alert(
                "ไม่พบข้อมูลจุดตรวจเดิม"
            );


            return false;

        }

    }


    // ------------------------------------------------
    // USER NAME
    // ------------------------------------------------

    if (
        !user.name
    ) {

        alert(
            "ไม่พบชื่อผู้ตรวจจากบัญชีผู้ใช้งาน"
        );


        return false;

    }


    // ------------------------------------------------
    // USER EMAIL
    // ------------------------------------------------

    if (
        !user.email
    ) {

        alert(
            "ไม่พบ Email ของผู้ใช้งาน"
        );


        return false;

    }


    // ------------------------------------------------
    // INSPECTION ITEMS
    // ------------------------------------------------

    const items =
        collectInspectionItems();


    if (
        items.length === 0
    ) {

        alert(
            "ไม่พบรายการตรวจ"
        );


        return false;

    }


    // ------------------------------------------------
    // CHECK INCOMPLETE ITEM
    // ------------------------------------------------

    const incomplete =
        items.find(
            function (
                item
            ) {

                return (
                    !item.result ||
                    String(
                        item.result
                    ).trim() === ""
                );

            }
        );


    if (incomplete) {

        alert(
            "กรุณาเลือกผลการตรวจให้ครบทุกข้อ"
        );


        return false;

    }


    return true;

}


// ======================================================
// GENERATE RECORD ID
// ======================================================

function generateRecordId() {

    if (
        window.crypto &&
        typeof crypto.randomUUID ===
        "function"
    ) {

        return crypto.randomUUID();

    }


    return (
        Date.now().toString() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2)
    );

}


// ======================================================
// UPDATE EDIT LOCK STATE
// ======================================================

function updateInspectionEditLockState() {

    const dateInput =
        document.getElementById(
            "inspection-date"
        );


    const timeInput =
        document.getElementById(
            "inspection-time"
        );


    const zoneInput =
        document.getElementById(
            "inspection-zone"
        );


    const locationInput =
        document.getElementById(
            "inspection-location"
        );


    const inspectorInput =
        document.getElementById(
            "inspection-inspector"
        );


    const isEdit =
        inspectionMode ===
        "edit";


    // ----------------------------------------
    // IMMUTABLE FIELDS
    // ----------------------------------------

    [
        dateInput,
        timeInput,
        zoneInput,
        locationInput,
        inspectorInput
    ].forEach(
        function (
            input
        ) {

            if (!input) {
                return;
            }


            input.disabled =
                isEdit;

        }
    );


    console.log(
        "สถานะ Edit Lock:",
        isEdit
    );

}


// ======================================================
// UPDATE FORM MODE
// ======================================================

function updateInspectionFormMode() {

    const saveButton =
        document.getElementById(
            "save-inspection-button"
        );


    if (!saveButton) {
        return;
    }


    if (
        inspectionMode ===
        "edit"
    ) {

        saveButton.textContent =
            "บันทึกการแก้ไข";

    } else {

        saveButton.textContent =
            "บันทึกการตรวจ";

    }


    updateInspectionEditLockState();


    // ----------------------------------------
    // CREATE MODE
    // ----------------------------------------
    // Zone / Inspector ยังคง disabled
    // เพราะเป็นข้อมูลจาก User
    // ----------------------------------------

    if (
        inspectionMode ===
        "create"
    ) {

        const zoneInput =
            document.getElementById(
                "inspection-zone"
            );


        const inspectorInput =
            document.getElementById(
                "inspection-inspector"
            );


        if (zoneInput) {

            zoneInput.disabled =
                true;

        }


        if (inspectorInput) {

            inspectorInput.disabled =
                true;

        }

    }

}


// ======================================================
// SAVE INSPECTION
// ======================================================

async function saveInspection() {

    // ต้องล็อกก่อนทำงานใด ๆ ที่อาจ await เช่น เตรียม/บีบอัดรูป
    // การคลิกซ้ำระหว่างรอจะออกจากฟังก์ชันทันที
    if (inspectionSaveInProgress) {
        console.warn(
            "Ignore duplicate saveInspection call while save is in progress."
        );
        return;
    }

    inspectionSaveInProgress = true;

    // --------------------------------------------------
    // SAVE BUTTON — ปิดทันที ไม่รอจนเตรียมรูปเสร็จ
    // --------------------------------------------------

    const saveButton =
        document.getElementById(
            "save-inspection-button"
        );

    const originalText =
        saveButton
            ? saveButton.textContent
            : "บันทึก";

    if (saveButton) {
        saveButton.disabled = true;
        saveButton.textContent =
            inspectionMode === "edit"
                ? "กำลังบันทึกการแก้ไข..."
                : "กำลังบันทึก...";
    }

    console.log(
        "========== SAVE INSPECTION =========="
    );

    try {

        // --------------------------------------------------
        // 1. CURRENT USER
        // --------------------------------------------------

        const user =
            getCurrentGGNUser();


        if (
            !user ||
            !user.email
        ) {

            alert(
                "ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่"
            );

            return;

        }


        console.log(
            "Current User:",
            user
        );


        // --------------------------------------------------
        // 2. VALIDATE FORM
        // --------------------------------------------------

        const validation =
            validateInspectionForm();


        if (!validation) {

            return;

        }


        // --------------------------------------------------
        // 3. SELECTED LOCATION
        // --------------------------------------------------

        const selectedLocation =
            getSelectedInspectionLocation();


        if (
            inspectionMode === "create" &&
            (
                !selectedLocation ||
                !selectedLocation.pointId
            )
        ) {

            alert(
                "ไม่พบข้อมูลจุดตรวจที่เลือก"
            );

            return;

        }


        // --------------------------------------------------
        // 4. INSPECTION ITEMS
        // --------------------------------------------------

        const items =
            collectInspectionItems();


        if (
            !Array.isArray(items) ||
            items.length === 0
        ) {

            alert(
                "ไม่พบรายการตรวจสอบ"
            );

            return;

        }


        const incompleteItem =
            items.find(
                function (item) {

                    return (
                        !item.result ||
                        String(
                            item.result
                        ).trim() === ""
                    );

                }
            );


        if (incompleteItem) {

            alert(
                "กรุณาระบุผลการตรวจสอบให้ครบทุกข้อ"
            );

            return;

        }

        // --------------------------------------------------
        // 4.1 PREPARE REPORT-LEVEL TELEGRAM PHOTOS
        // --------------------------------------------------

        const photoInput =
            document.getElementById("inspection-photos");

        const selectedPhotoFiles =
            photoInput && photoInput.files
                ? Array.from(photoInput.files)
                : [];

        if (selectedPhotoFiles.length > 10) {
            alert("แนบรูปได้สูงสุด 10 รูปต่อรายงาน");
            return;
        }

        let photos = [];

        if (selectedPhotoFiles.length > 0) {

            if (typeof prepareTelegramPhotos !== "function") {
                throw new Error(
                    "ไม่พบฟังก์ชันเตรียมรูป Telegram กรุณาตรวจสอบว่าโหลด telegram.js แล้ว"
                );
            }

            photos = await prepareTelegramPhotos(selectedPhotoFiles);

            if (!Array.isArray(photos)) {
                throw new Error("ไม่สามารถเตรียมรูปภาพสำหรับ Telegram ได้");
            }

            if (photos.length > 10) {
                throw new Error("แนบรูปได้สูงสุด 10 รูปต่อรายงาน");
            }
        }

        // --------------------------------------------------
        // 5. RECORD ID
        // --------------------------------------------------

        let recordId =
            editingInspectionRecordId;


        if (!recordId) {

            recordId =
                generateRecordId();

        }


        // --------------------------------------------------
        // 6. DATE / TIME
        // --------------------------------------------------

        const dateInput =
            document.getElementById(
                "inspection-date"
            );


        const timeInput =
            document.getElementById(
                "inspection-time"
            );


        const date =
            dateInput
                ? dateInput.value
                : "";


        const time =
            timeInput
                ? timeInput.value
                : "";


        // --------------------------------------------------
        // 7. REMARK / SOLUTION
        // --------------------------------------------------

        // หมายเหตุและแนวทางแก้ไขเป็นข้อมูลสำหรับเอกสาร ISO
        const remark =
            collectInspectionRemark();

        const solution =
            collectInspectionSolution();

        // รายงานการตรวจเป็นข้อความแยกสำหรับ Telegram เท่านั้น
        const inspectionReport =
            collectInspectionReport();


        // --------------------------------------------------
        // 8. ZONE
        // --------------------------------------------------

        let zone = "";


        if (selectedLocation && selectedLocation.zone) {

            // Zone ของจุดตรวจที่เลือกจาก LocationMaster เป็นข้อมูลหลัก
            zone =
                selectedLocation.zone;

        } else if (
            inspectionMode === "edit" &&
            editingInspectionData
        ) {

            // รองรับ Legacy Edit ที่ไม่มีข้อมูล LocationMaster
            zone =
                editingInspectionData.zone ||
                "";

        }


        // --------------------------------------------------
        // 9. LOCATION / POINT ID
        // --------------------------------------------------

        let location = "";

        let pointId = "";


        if (selectedLocation) {

            location =
                selectedLocation.location ||
                "";

            pointId =
                selectedLocation.pointId ||
                "";

        }


        // --------------------------------------------------
        // LEGACY EDIT
        // --------------------------------------------------

        if (
            inspectionMode === "edit" &&
            editingInspectionData
        ) {

            if (
                !pointId &&
                editingInspectionData.pointId
            ) {

                pointId =
                    editingInspectionData.pointId;

            }


            if (
                !location &&
                editingInspectionData.location
            ) {

                location =
                    editingInspectionData.location;

            }


            if (
                !location &&
                editingInspectionData.locationName
            ) {

                location =
                    editingInspectionData.locationName;

            }

        }


        // --------------------------------------------------
        // 10. INSPECTOR
        // --------------------------------------------------

        let inspector =
            user.name ||
            "";


        if (
            inspectionMode === "edit" &&
            editingInspectionData &&
            editingInspectionData.inspector
        ) {

            inspector =
                editingInspectionData.inspector;

        }


        if (
            !inspector &&
            inspectionMode === "edit" &&
            editingInspectionData &&
            editingInspectionData.inspectorName
        ) {

            inspector =
                editingInspectionData.inspectorName;

        }


        // --------------------------------------------------
        // 11. DOCUMENT INFORMATION
        // --------------------------------------------------

        let documentCode =
            "FM-OP-11";


        let documentName =
            "รายงานการตรวจจุดพนักงานรักษาความปลอดภัย";


        let documentNo =
            "";


        let documentStatus =
            "Draft";


        if (
            inspectionMode === "edit" &&
            editingInspectionData
        ) {

            documentCode =
                editingInspectionData.documentCode ||
                documentCode;


            documentName =
                editingInspectionData.documentName ||
                documentName;


            documentNo =
                editingInspectionData.documentNo ||
                "";


            documentStatus =
                editingInspectionData.documentStatus ||
                "Draft";

        }


        // --------------------------------------------------
        // 12. BUILD INSPECTION DATA
        // --------------------------------------------------

        const inspectionData = {

            recordId:
                recordId,

            date:
                date,

            time:
                time,

            zone:
                zone,

            location:
                location,

            pointId:
                pointId,

            inspector:
                inspector,

            // ข้อมูล ISO: คงฟิลด์และคอลัมน์เดิม A:R; รายงาน Telegram อยู่คอลัมน์ S
            remark:
                remark,

            solution:
                solution,

            // ข้อความ Telegram แยกจากข้อมูล ISO
            inspectionReport:
                inspectionReport,

            // รูปเป็น payload ชั่วคราวเพื่อส่ง Telegram เท่านั้น
            // Backend ต้องไม่เขียน photos ลง Sheet หรือ Drive
            photos:
                photos,

            documentCode:
                documentCode,

            documentName:
                documentName,

            documentNo:
                documentNo,

            createdBy:
                user.email,

            createdByEmail:
                user.email,

            documentStatus:
                documentStatus,

            items:
                items

        };


        // Log เฉพาะข้อมูลสรุป ไม่พิมพ์ Base64 รูปภาพลง Console
        console.log(
            "Inspection Data Summary:",
            {
                recordId: inspectionData.recordId,
                zone: inspectionData.zone,
                location: inspectionData.location,
                pointId: inspectionData.pointId,
                inspector: inspectionData.inspector,
                itemCount: Array.isArray(inspectionData.items)
                    ? inspectionData.items.length
                    : 0,
                photoCount: Array.isArray(inspectionData.photos)
                    ? inspectionData.photos.length
                    : 0,
                hasInspectionReport: Boolean(
                    String(inspectionData.inspectionReport || "").trim()
                )
            }
        );


        // --------------------------------------------------
        // 13. FINAL SAFETY CHECK
        // --------------------------------------------------

        if (
            inspectionMode !== "edit" &&
            (
                !zone ||
                String(zone).trim().toLowerCase() === "all"
            )
        ) {

            alert(
                "ไม่สามารถบันทึกได้ เนื่องจากไม่พบ Zone ของจุดตรวจ"
            );

            return;

        }


        if (
            inspectionMode === "create" &&
            !pointId
        ) {

            alert(
                "ไม่พบ Point ID ของจุดตรวจ"
            );

            return;

        }


        // --------------------------------------------------
        // 14. CALL BACKEND
        // Save lock และการปิดปุ่มถูกตั้งตั้งแต่ต้นฟังก์ชันแล้ว
        // --------------------------------------------------
        // --------------------------------------------------

        let result;


        if (
            inspectionMode === "edit"
        ) {

            console.log(
                "Updating Inspection:",
                recordId
            );


            result =
                await apiUpdateInspection(
                    inspectionData
                );

        } else {

            console.log(
                "Creating Inspection:",
                recordId
            );


            result =
                await apiSaveInspection(
                    inspectionData
                );

        }


        // --------------------------------------------------
        // 16. CHECK RESULT
        // --------------------------------------------------

        console.log(
            "Save Inspection Result:",
            result
        );


        if (
            !result ||
            !result.success
        ) {

            throw new Error(
                result &&
                result.message
                    ? result.message
                    : "ไม่สามารถบันทึกข้อมูลได้"
            );

        }


        // --------------------------------------------------
        // 17. SUCCESS
        // --------------------------------------------------

        console.log(
            "Inspection saved successfully:",
            recordId
        );


        const savedInspection =
            result.inspection ||
            inspectionData;


        // --------------------------------------------------
        // 18. SUCCESS MODAL
        // --------------------------------------------------

        showInspectionSuccessModal(
            savedInspection,
            inspectionMode
        );

        // แยกสถานะบันทึกข้อมูลออกจากสถานะส่ง Telegram
        // หาก Telegram ล้มเหลว ข้อมูลยังบันทึกสำเร็จอยู่
        const telegramResult = result.telegram;
        const successMessage = document.getElementById(
            "inspection-success-message"
        );

        if (
            successMessage &&
            telegramResult &&
            telegramResult.success === false
        ) {
            successMessage.textContent =
                "บันทึกข้อมูลสำเร็จ แต่ส่งรูป Telegram ไม่สำเร็จ" +
                (telegramResult.message
                    ? ": " + telegramResult.message
                    : " กรุณาตรวจสอบการตั้งค่า Telegram");
        } else if (
            successMessage &&
            telegramResult &&
            telegramResult.success === true &&
            telegramResult.skipped !== true &&
            Number(telegramResult.sentPhotos || 0) > 0
        ) {
            successMessage.textContent =
                "บันทึกข้อมูลสำเร็จ และส่งรูป " +
                Number(telegramResult.sentPhotos || 0) +
                " รูปไป Telegram แล้ว";
        }


        // --------------------------------------------------
        // 19. RESET FORM
        // --------------------------------------------------

        resetInspectionForm();


        // --------------------------------------------------
        // 20. REFRESH RECORDS
        // --------------------------------------------------

        try {

            if (
                typeof loadInspections ===
                "function"
            ) {

                await loadInspections();

            }

        } catch (refreshError) {

            console.warn(
                "Refresh inspection records failed:",
                refreshError
            );

        }


    } catch (error) {

        console.error(
            "saveInspection Error:",
            error
        );


        alert(
            error &&
            error.message
                ? error.message
                : "เกิดข้อผิดพลาดในการบันทึกข้อมูล"
        );


    } finally {

        // ปลดล็อกเมื่อจบทุกเส้นทาง รวมถึง validation return และ error
        inspectionSaveInProgress = false;

        // --------------------------------------------------
        // 21. RESTORE SAVE BUTTON
        // --------------------------------------------------

        if (saveButton) {

            saveButton.disabled =
                false;

            saveButton.textContent =
                originalText ||
                (
                    inspectionMode === "edit"
                        ? "บันทึกการแก้ไข"
                        : "บันทึกการตรวจ"
                );

        }

    }

}


// ======================================================
// LOAD INSPECTION FOR EDIT
// ======================================================

async function loadInspectionForEdit(
    recordId
) {

    if (!recordId) {

        alert(
            "ไม่พบรหัสรายการตรวจ"
        );


        return false;

    }


    try {

        console.log(
            "กำลังโหลดรายการตรวจเพื่อแก้ไข:",
            recordId
        );


        // ----------------------------------------
        // LOAD INSPECTION DATA
        // ----------------------------------------

        const data =
            await apiGetInspection(
                recordId
            );


        if (
            !data ||
            !data.success ||
            !data.inspection
        ) {

            alert(
                data &&
                data.message
                    ? data.message
                    : "ไม่พบข้อมูลรายการตรวจ"
            );


            return false;

        }


        const inspection =
            data.inspection;


        // ----------------------------------------
        // STORE EDIT STATE
        // ----------------------------------------

        editingInspectionRecordId =
            inspection.recordId;


        editingInspectionData =
            inspection;


        inspectionMode =
            "edit";


        console.log(
            "ข้อมูลรายการตรวจสำหรับแก้ไข:",
            inspection
        );


        // ----------------------------------------
        // OPEN INSPECTION PAGE
        // ----------------------------------------

        showPage(
            "inspection-record"
        );


        // ----------------------------------------
        // WAIT FOR INSPECTION PAGE
        // ----------------------------------------

        const pageReady =
            await initializeInspectionPage();


        if (!pageReady) {

            console.error(
                "ไม่สามารถเตรียมหน้า Inspection สำหรับ Edit ได้"
            );


            return false;

        }


        // ----------------------------------------
        // FILL FORM
        // ----------------------------------------

        populateInspectionForm(
            inspection
        );


        return true;


    } catch (error) {

        console.error(
            "โหลดรายการตรวจเพื่อแก้ไขไม่สำเร็จ:",
            error
        );


        alert(
            "ไม่สามารถโหลดข้อมูลรายการตรวจได้"
        );


        return false;

    }

}


// ======================================================
// ENSURE OLD LOCATION OPTION FOR EDIT
// ======================================================
// รองรับทั้งข้อมูล Inspection รุ่นใหม่และ Legacy
//
// New:
//   location
//   pointId
//
// Legacy:
//   locationName
//   ไม่มี pointId
//
// กรณี Location ถูก inactive หรือไม่มีอยู่ใน
// LocationMaster ปัจจุบัน ระบบยังต้องเปิดดู / แก้ไขได้
// ======================================================

function ensureInspectionEditLocationOption(
    inspection
) {

    const select =
        document.getElementById(
            "inspection-location"
        );


    if (
        !select ||
        !inspection
    ) {

        return;

    }


    // ----------------------------------------
    // NORMALIZE LOCATION DATA
    // ----------------------------------------

    const pointId =
        String(
            inspection.pointId ||
            ""
        ).trim();


    const locationName =
        String(
            inspection.location ||
            inspection.locationName ||
            ""
        ).trim();


    const zone =
        String(
            inspection.zone ||
            ""
        ).trim();


    // ----------------------------------------
    // CASE 1:
    // มี Point ID
    // ----------------------------------------

    if (pointId) {

        const existing =
            Array.from(
                select.options
            ).find(
                function (
                    option
                ) {

                    return (
                        String(
                            option.value ||
                            ""
                        ).trim() ===
                        pointId
                    );

                }
            );


        if (!existing) {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                pointId;


            option.textContent =
                locationName ||
                pointId;


            option.dataset.pointId =
                pointId;


            option.dataset.zone =
                zone;


            option.dataset.location =
                locationName;


            select.appendChild(
                option
            );


            console.log(
                "เพิ่ม Location เดิมสำหรับ Edit:",
                {
                    pointId:
                        pointId,

                    location:
                        locationName,

                    zone:
                        zone
                }
            );

        }


        return;

    }


    // ----------------------------------------
    // CASE 2:
    // LEGACY INSPECTION
    // ไม่มี Point ID
    // ----------------------------------------

    if (!locationName) {

        return;

    }


    const existingLegacy =
        Array.from(
            select.options
        ).find(
            function (
                option
            ) {

                return (
                    String(
                        option.textContent ||
                        ""
                    ).trim() ===
                    locationName
                );

            }
        );


    if (!existingLegacy) {

        const option =
            document.createElement(
                "option"
            );


        // Legacy ไม่มี pointId
        option.value =
            "";


        option.textContent =
            locationName;


        option.dataset.pointId =
            "";


        option.dataset.zone =
            zone;


        option.dataset.location =
            locationName;


        select.appendChild(
            option
        );


        console.log(
            "เพิ่ม Legacy Location สำหรับ Edit:",
            {
                location:
                    locationName,

                zone:
                    zone
            }
        );

    }

}


// ======================================================
// POPULATE INSPECTION FORM
// ======================================================
// รองรับข้อมูล Inspection:
//
// New:
//   date
//   time
//   location
//   inspector
//
// Legacy:
//   inspectionDate
//   inspectionTime
//   locationName
//   inspectorName
// ======================================================

function populateInspectionForm(
    inspection
) {

    if (!inspection) {

        return;

    }


    console.log(
        "กำลังเติมข้อมูล Inspection ลงใน Form:",
        inspection
    );


    // ----------------------------------------
    // NORMALIZE DATA
    // ----------------------------------------

    const inspectionDate =
        inspection.date ||
        inspection.inspectionDate ||
        "";


    const inspectionTime =
        inspection.time ||
        inspection.inspectionTime ||
        "";


    const inspectionLocation =
        inspection.location ||
        inspection.locationName ||
        "";


    const inspectionInspector =
        inspection.inspector ||
        inspection.inspectorName ||
        "";


    // ----------------------------------------
    // DATE
    // ----------------------------------------

    const dateInput =
        document.getElementById(
            "inspection-date"
        );


    if (dateInput) {

        dateInput.value =
            normalizeDateForInput(
                inspectionDate
            );

    }


    // ----------------------------------------
    // TIME
    // ----------------------------------------

    const timeInput =
        document.getElementById(
            "inspection-time"
        );


    if (timeInput) {

        timeInput.value =
            String(
                inspectionTime ||
                ""
            ).trim();

    }


    // ----------------------------------------
    // ZONE
    // ----------------------------------------

    const zoneInput =
        document.getElementById(
            "inspection-zone"
        );


    if (zoneInput) {

        zoneInput.innerHTML =
            "";


        const zoneOption =
            document.createElement(
                "option"
            );


        zoneOption.value =
            inspection.zone ||
            "";


        zoneOption.textContent =
            inspection.zone ||
            "-";


        zoneInput.appendChild(
            zoneOption
        );


        zoneInput.value =
            inspection.zone ||
            "";


        zoneInput.disabled =
            true;

    }


    // ----------------------------------------
    // LOCATION
    // ----------------------------------------

    ensureInspectionEditLocationOption(
        inspection
    );


    const locationInput =
        document.getElementById(
            "inspection-location"
        );


    if (locationInput) {

        // ------------------------------------
        // HAS POINT ID
        // ------------------------------------

        if (
            inspection.pointId
        ) {

            locationInput.value =
                String(
                    inspection.pointId
                ).trim();


        } else {

            // --------------------------------
            // LEGACY
            // --------------------------------

            const targetLocation =
                String(
                    inspectionLocation ||
                    ""
                ).trim();


            const legacyOption =
                Array.from(
                    locationInput.options
                ).find(
                    function (
                        option
                    ) {

                        return (
                            String(
                                option.textContent ||
                                ""
                            ).trim() ===
                            targetLocation
                        );

                    }
                );


            if (legacyOption) {

                locationInput.value =
                    legacyOption.value;

            }

        }

    }


    // ----------------------------------------
    // INSPECTOR
    // ----------------------------------------

    const inspectorInput =
        document.getElementById(
            "inspection-inspector"
        );


    if (inspectorInput) {

        inspectorInput.innerHTML =
            "";


        const option =
            document.createElement(
                "option"
            );


        option.value =
            inspectionInspector;


        option.textContent =
            inspectionInspector ||
            "-";


        inspectorInput.appendChild(
            option
        );


        inspectorInput.value =
            inspectionInspector;


        inspectorInput.disabled =
            true;

    }


    // ----------------------------------------
    // ITEMS
    // ----------------------------------------

    const savedItems =
        Array.isArray(
            inspection.items
        )
            ? inspection.items
            : [];


    const rows =
        document.querySelectorAll(
            "#inspection-items .inspection-item"
        );


    rows.forEach(
        function (
            row
        ) {

            const itemNo =
                String(
                    row.dataset.itemNo ||
                    ""
                );


            const savedItem =
                savedItems.find(
                    function (
                        item
                    ) {

                        return (
                            String(
                                item.itemNo ||
                                ""
                            ) ===
                            itemNo
                        );

                    }
                );


            if (!savedItem) {

                return;

            }


            const radios =
                row.querySelectorAll(
                    'input[type="radio"]'
                );


            radios.forEach(
                function (
                    radio
                ) {

                    radio.checked =
                        String(
                            radio.value
                        ) ===
                        String(
                            savedItem.result ||
                            ""
                        );

                }
            );

        }
    );


    // ----------------------------------------
    // REMARK
    // ----------------------------------------

    // ----------------------------------------
    // ISO REMARK
    // ----------------------------------------

    const remarkInput =
        document.getElementById(
            "inspection-remark"
        );

    if (remarkInput) {
        remarkInput.value =
            inspection.remark || "";
    }


    // ----------------------------------------
    // ISO SOLUTION
    // ----------------------------------------

    const solutionInput =
        document.getElementById(
            "inspection-solution"
        );

    if (solutionInput) {
        solutionInput.value =
            inspection.solution || "";
    }


    // ----------------------------------------
    // TELEGRAM REPORT
    // ----------------------------------------

    const reportInput =
        document.getElementById(
            "inspection-report"
        );

    if (reportInput) {
        reportInput.value =
            inspection.inspectionReport ||
            inspection.telegramReport ||
            "";
    }


    // ----------------------------------------
    // UPDATE FORM MODE
    // ----------------------------------------

    updateInspectionFormMode();


    console.log(
        "เติมข้อมูลรายการตรวจลงในฟอร์มเรียบร้อย:",
        {
            date:
                inspectionDate,

            time:
                inspectionTime,

            zone:
                inspection.zone ||
                "",

            location:
                inspectionLocation,

            pointId:
                inspection.pointId ||
                "",

            inspector:
                inspectionInspector
        }
    );

}


// ======================================================
// INSPECTION SUCCESS MODAL
// ======================================================

function showInspectionSuccessModal(
    inspection,
    mode = "create"
) {

    const modal =
        document.getElementById(
            "inspection-success-modal"
        );


    const title =
        document.getElementById(
            "inspection-success-title"
        );


    const message =
        document.getElementById(
            "inspection-success-message"
        );


    const summary =
        document.getElementById(
            "inspection-success-summary"
        );


    const viewButton =
        document.getElementById(
            "inspection-success-view-button"
        );


    const nextButton =
        document.getElementById(
            "inspection-success-next-button"
        );


    const homeButton =
        document.getElementById(
            "inspection-success-home-button"
        );


    if (!modal) {

        console.warn(
            "ไม่พบ #inspection-success-modal"
        );


        return;

    }


    // ----------------------------------------
    // SAFETY
    // ----------------------------------------

    inspection =
        inspection ||
        {};


    // ----------------------------------------
    // NORMALIZE DATA
    // ----------------------------------------

    const inspectionDate =
        inspection.date ||
        inspection.inspectionDate ||
        "";


    const inspectionTime =
        inspection.time ||
        inspection.inspectionTime ||
        "";


    const inspectionLocation =
        inspection.location ||
        inspection.locationName ||
        "";


    const inspectionInspector =
        inspection.inspector ||
        inspection.inspectorName ||
        "";


    const inspectionZone =
        inspection.zone ||
        "";


    // ----------------------------------------
    // INSPECTION ITEMS SUMMARY
    // ----------------------------------------

    const items =
        Array.isArray(
            inspection.items
        )
            ? inspection.items
            : [];


    const passCount =
        items.filter(
            function (
                item
            ) {

                return (
                    String(
                        item.result ||
                        ""
                    ).trim() ===
                    "ผ่าน"
                );

            }
        ).length;


    const failCount =
        items.filter(
            function (
                item
            ) {

                return (
                    String(
                        item.result ||
                        ""
                    ).trim() ===
                    "ไม่ผ่าน"
                );

            }
        ).length;


    // ----------------------------------------
    // TITLE / MESSAGE
    // ----------------------------------------

    if (
        mode === "edit"
    ) {

        if (title) {

            title.textContent =
                "แก้ไขรายการตรวจสำเร็จ";

        }


        if (message) {

            message.textContent =
                "ระบบบันทึกการแก้ไขรายการตรวจเรียบร้อยแล้ว";

        }

    } else {

        if (title) {

            title.textContent =
                "บันทึกการตรวจสำเร็จ";

        }


        if (message) {

            message.textContent =
                "ระบบบันทึกข้อมูลการตรวจเรียบร้อยแล้ว";

        }

    }


    // ----------------------------------------
    // SUMMARY
    // ----------------------------------------

    if (summary) {

        summary.innerHTML = `
            <div class="inspection-success-summary-row">

                <span class="inspection-success-summary-label">
                    วันที่
                </span>

                <span class="inspection-success-summary-value">
                    ${escapeHTML(
                        inspectionDate ||
                        "-"
                    )}
                </span>

            </div>


            <div class="inspection-success-summary-row">

                <span class="inspection-success-summary-label">
                    เวลา
                </span>

                <span class="inspection-success-summary-value">
                    ${escapeHTML(
                        inspectionTime ||
                        "-"
                    )}
                </span>

            </div>


            <div class="inspection-success-summary-row">

                <span class="inspection-success-summary-label">
                    เขต
                </span>

                <span class="inspection-success-summary-value">
                    ${escapeHTML(
                        inspectionZone ||
                        "-"
                    )}
                </span>

            </div>


            <div class="inspection-success-summary-row">

                <span class="inspection-success-summary-label">
                    จุดตรวจ
                </span>

                <span class="inspection-success-summary-value">
                    ${escapeHTML(
                        inspectionLocation ||
                        "-"
                    )}
                </span>

            </div>


            <div class="inspection-success-summary-row">

                <span class="inspection-success-summary-label">
                    ผู้ตรวจ
                </span>

                <span class="inspection-success-summary-value">
                    ${escapeHTML(
                        inspectionInspector ||
                        "-"
                    )}
                </span>

            </div>


            <div class="inspection-success-result">

                <span class="inspection-success-pass">
                    ✓ ผ่าน ${passCount}
                </span>

                <span class="inspection-success-fail">
                    ✕ ไม่ผ่าน ${failCount}
                </span>

            </div>
        `;

    }


    // ----------------------------------------
    // BUTTON VISIBILITY
    // ----------------------------------------

    if (
        mode === "edit"
    ) {

        if (viewButton) {

            viewButton.textContent =
                "📋 กลับรายการตรวจ";


            viewButton.style.display =
                "block";

        }


        if (nextButton) {

            nextButton.style.display =
                "none";

        }


        if (homeButton) {

            homeButton.style.display =
                "block";

        }

    } else {

        if (viewButton) {

            viewButton.textContent =
                "📋 ดูรายการตรวจ";


            viewButton.style.display =
                "block";

        }


        if (nextButton) {

            nextButton.textContent =
                "➕ ตรวจรายการถัดไป";


            nextButton.style.display =
                "block";

        }


        if (homeButton) {

            homeButton.style.display =
                "block";

        }

    }


    // ----------------------------------------
    // BUTTON EVENTS
    // ----------------------------------------

    if (viewButton) {

        viewButton.onclick =
            function () {

                closeInspectionSuccessModal();


                showPage(
                    "inspection-records"
                );

            };

    }


    if (nextButton) {

        nextButton.onclick =
            function () {

                closeInspectionSuccessModal();


                showPage(
                    "inspection-record"
                );


                resetInspectionForm();

            };

    }


    if (homeButton) {

        homeButton.onclick =
            function () {

                closeInspectionSuccessModal();


                showPage(
                    "dashboard"
                );

            };

    }


    // ----------------------------------------
    // SHOW MODAL
    // ----------------------------------------

    modal.style.display =
        "flex";


    document.body.classList.add(
        "popup-open"
    );


    console.log(
        "เปิด Inspection Success Modal:",
        {
            mode:
                mode,

            date:
                inspectionDate,

            time:
                inspectionTime,

            zone:
                inspectionZone,

            location:
                inspectionLocation,

            inspector:
                inspectionInspector,

            pass:
                passCount,

            fail:
                failCount
        }
    );

}


// ======================================================
// CLOSE INSPECTION SUCCESS MODAL
// ======================================================

function closeInspectionSuccessModal() {

    const modal =
        document.getElementById(
            "inspection-success-modal"
        );


    if (!modal) {
        return;
    }


    modal.style.display =
        "none";


    document.body.classList.remove(
        "popup-open"
    );

}


// ======================================================
// ESC CLOSE SUCCESS MODAL
// ======================================================

document.addEventListener(
    "keydown",
    function (
        event
    ) {

        if (
            event.key ===
            "Escape"
        ) {

            const modal =
                document.getElementById(
                    "inspection-success-modal"
                );


            if (
                modal &&
                modal.style.display ===
                "flex"
            ) {

                closeInspectionSuccessModal();

            }

        }

    }
);


// ======================================================
// RESET INSPECTION FORM
// ======================================================

function resetInspectionForm() {

    const dateInput =
        document.getElementById(
            "inspection-date"
        );


    const timeInput =
        document.getElementById(
            "inspection-time"
        );


    const zoneInput =
        document.getElementById(
            "inspection-zone"
        );


    const locationInput =
        document.getElementById(
            "inspection-location"
        );


    const inspectorInput =
        document.getElementById(
            "inspection-inspector"
        );


    // ----------------------------------------
    // CLEAR EDIT STATE
    // ----------------------------------------

    editingInspectionRecordId =
        null;


    editingInspectionData =
        null;


    inspectionMode =
        "create";


    // ----------------------------------------
    // ENABLE DATE / TIME
    // ----------------------------------------

    if (dateInput) {

        dateInput.disabled =
            false;

    }


    if (timeInput) {

        timeInput.disabled =
            false;

    }


    // ----------------------------------------
    // RESET DATE
    // ----------------------------------------

    if (dateInput) {

        dateInput.value =
            "";

    }


    // ----------------------------------------
    // RESET TIME
    // ----------------------------------------

    if (timeInput) {

        timeInput.value =
            "";

    }


    // ----------------------------------------
    // RESET LOCATION
    // ----------------------------------------

    if (locationInput) {

        locationInput.value =
            "";

    }


    // ----------------------------------------
    // RESET RADIO BUTTONS
    // ----------------------------------------

    const resultInputs =
        document.querySelectorAll(
            "#inspection-items input[type='radio']"
        );


    resultInputs.forEach(
        function (
            input
        ) {

            input.checked =
                false;

        }
    );


    // ----------------------------------------
    // RESET REMARK
    // ----------------------------------------

    const remarkInput =
        document.getElementById(
            "inspection-remark"
        );

    if (remarkInput) {
        remarkInput.value = "";
    }

    const solutionInput =
        document.getElementById(
            "inspection-solution"
        );

    if (solutionInput) {
        solutionInput.value = "";
    }

    const reportInput =
        document.getElementById(
            "inspection-report"
        );

    if (reportInput) {
        reportInput.value = "";
    }


    // ----------------------------------------
    // RESET REPORT-LEVEL TELEGRAM PHOTOS
    // ----------------------------------------

    const photoInput =
        document.getElementById("inspection-photos");

    if (photoInput) {
        photoInput.value = "";
    }

    const photoPreview =
        document.getElementById("inspection-photo-preview");

    if (photoPreview) {
        photoPreview.innerHTML = "";
    }

    // ----------------------------------------
    // SET DEFAULT DATE / TIME
    // ----------------------------------------

    setDefaultInspectionDateTime();


    // ----------------------------------------
    // RESTORE USER DATA
    // ----------------------------------------

    renderInspectionUser();

    renderInspectionZones();

    renderInspectionLocations();

    renderInspectionInspectors();


    // ----------------------------------------
    // UPDATE FORM MODE
    // ----------------------------------------

    updateInspectionFormMode();


    console.log(
        "ล้างข้อมูลการตรวจแล้ว"
    );

}


// ======================================================
// END INSPECTION SYSTEM
// ======================================================