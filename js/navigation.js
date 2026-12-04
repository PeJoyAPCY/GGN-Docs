
 // ======================================================
 // GGN DOCS
 // NAVIGATION SYSTEM
 // VERSION: 1.1.0
 // UPDATED: 2026-10-26
 //
 // CHANGES:
 // - ซ่อนเมนูสร้างรายงาน FM-OP-11 สำหรับ User
 // - แสดงเมนูสร้างรายงาน FM-OP-11 สำหรับ Admin
 // - ป้องกัน User เปิดหน้า FM-OP-11 ผ่าน showPage()
 // - คงการทำงานของหน้าบันทึกและรายการตรวจเดิม
 // ======================================================


// ======================================================
// CHECK ADMIN ROLE
// ======================================================

function isGGNAdmin() {

    let user = null;

    // ----------------------------------------
    // GET CURRENT USER
    // ----------------------------------------

    if (typeof getCurrentUser === "function") {

        user = getCurrentUser();

    } else {

        try {

            const storedUser =
                localStorage.getItem("ggnDocsUser");

            user = storedUser
                ? JSON.parse(storedUser)
                : null;

        } catch (error) {

            console.error(
                "อ่านข้อมูลผู้ใช้เพื่อตรวจสิทธิ์ไม่สำเร็จ:",
                error
            );

            return false;

        }

    }

    // ----------------------------------------
    // CHECK ROLE
    // ----------------------------------------

    const role = String(
        user && user.role ? user.role : ""
    ).trim().toUpperCase();

    return role === "ADMIN";

}


// ======================================================
// APPLY ISO MENU PERMISSIONS
// ======================================================

function applyRoleBasedISOMenu() {

    const isAdmin = isGGNAdmin();

    // เมนูรายงานเวลาการตรวจ: Admin เท่านั้น
    const inspectionTimeReportButton =
        document.getElementById("inspection-time-report-nav");

    if (inspectionTimeReportButton) {
        inspectionTimeReportButton.style.display = isAdmin ? "" : "none";
        inspectionTimeReportButton.setAttribute("aria-hidden", String(!isAdmin));
    }

    const fmop11Button =
        document.getElementById(
            "open-fmop11-generator"
        );

    if (!fmop11Button) {
        return;
    }

    // Admin เห็นปุ่ม / User ไม่เห็นปุ่ม
    fmop11Button.style.display =
        isAdmin ? "" : "none";

    // อัปเดตสถานะการเข้าถึงปุ่ม
    fmop11Button.setAttribute(
        "aria-hidden",
        String(!isAdmin)
    );

    console.log(
        "ปรับสิทธิ์เมนู FM-OP-11:",
        isAdmin ? "Admin" : "User หรือยังไม่เข้าสู่ระบบ"
    );

}


// ======================================================
// SETUP NAVIGATION
// ======================================================

function setupNavigation() {

    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );

    navItems.forEach(
        function (item) {

            item.addEventListener(
                "click",
                function () {

                    const page =
                        item.dataset.page;

                    if (!page) {

                        return;

                    }

                    showPage(page);

                }
            );

        }
    );

}


// ======================================================
// SHOW PAGE
// ======================================================

function showPage(page) {

    // ----------------------------------------
    // REFRESH ROLE-BASED MENU
    // ----------------------------------------

    applyRoleBasedISOMenu();

    // ----------------------------------------
    // BLOCK FM-OP-11 FOR NON-ADMIN
    // ----------------------------------------

    if (
        page === "fmop11" &&
        !isGGNAdmin()
    ) {

        console.warn(
            "ปฏิเสธการเปิดหน้า FM-OP-11: ไม่มีสิทธิ์ Admin"
        );

        // กลับไปหน้าเมนูการตรวจ ISO
        showPage("inspections");

        return;

    }

    // ----------------------------------------
    // INSPECTION TIME REPORT - ADMIN ONLY
    // ----------------------------------------

    if (page === "inspection-time-report") {

        if (!isGGNAdmin()) {
            console.warn("ปฏิเสธการเปิดรายงานเวลาการตรวจ: ไม่มีสิทธิ์ Admin");
            showPage("inspections");
            return;
        }

        if (typeof initializeInspectionTimeReportPage === "function") {
            initializeInspectionTimeReportPage();
        }

    }

    // ----------------------------------------
    // HIDE ALL PAGES
    // ----------------------------------------

    const pages =
        document.querySelectorAll(
            ".page"
        );

    pages.forEach(
        function (item) {

            item.style.display = "none";

            item.classList.remove(
                "active"
            );

        }
    );

    // ----------------------------------------
    // SHOW SELECTED PAGE
    // ----------------------------------------

    const selectedPage =
        document.getElementById(
            "page-" + page
        );

    if (selectedPage) {

        selectedPage.style.display = "block";

        selectedPage.classList.add(
            "active"
        );

    } else {

        console.warn(
            "ไม่พบหน้า:",
            "page-" + page
        );

    }

    // ----------------------------------------
    // UPDATE SIDEBAR ACTIVE STATE
    // ----------------------------------------

    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );

    navItems.forEach(
        function (item) {

            item.classList.remove(
                "active"
            );

            if (
                item.dataset.page === page
            ) {

                item.classList.add(
                    "active"
                );

            }

        }
    );

    // ----------------------------------------
    // DOCUMENTS
    // ----------------------------------------

    if (page === "documents") {

        loadDocuments();

    }

    // ----------------------------------------
    // INSPECTION RECORD
    // ----------------------------------------

    if (page === "inspection-record") {

        initializeInspectionPage();

    }

    // ----------------------------------------
    // INSPECTION RECORDS LIST
    // ----------------------------------------

    if (page === "inspection-records") {

        initializeInspectionListPage();

    }

    // ----------------------------------------
    // FM-OP-11
    // ----------------------------------------

    if (page === "fmop11") {

        initializeFMOP11Page();

    }

}


// ======================================================
// OPEN INSPECTION RECORD PAGE
// ======================================================

function openInspectionRecordPage() {

    console.log(
        "เปิดหน้าบันทึกการตรวจ"
    );

    showPage(
        "inspection-record"
    );

}


// ======================================================
// OPEN INSPECTION RECORDS LIST PAGE
// ======================================================

function openInspectionRecordsPage() {

    console.log(
        "เปิดหน้ารายการตรวจ"
    );

    showPage(
        "inspection-records"
    );

}


// ======================================================
// OPEN FM-OP-11 GENERATOR PAGE
// ======================================================

function openFMOP11Page() {

    // ตรวจสิทธิ์ก่อนเปิดหน้า
    if (!isGGNAdmin()) {

        console.warn(
            "ผู้ใช้ไม่มีสิทธิ์สร้างรายงาน FM-OP-11"
        );

        showPage("inspections");

        return;

    }

    console.log(
        "เปิดหน้าสร้างรายงาน FM-OP-11"
    );

    showPage(
        "fmop11"
    );

}


// ======================================================
// SETUP ISO MENU
// ======================================================

function setupISOMenu() {

    console.log(
        "กำลังเตรียมเมนู ISO..."
    );

    // ----------------------------------------
    // APPLY ROLE-BASED MENU VISIBILITY
    // ----------------------------------------

    applyRoleBasedISOMenu();

    // ========================================
    // OPEN INSPECTION RECORD
    // ========================================

    const inspectionButton =
        document.getElementById(
            "open-inspection-record"
        );

    if (inspectionButton) {

        inspectionButton.addEventListener(
            "click",
            function () {

                openInspectionRecordPage();

            }
        );

        console.log(
            "ผูกปุ่มบันทึกการตรวจสำเร็จ"
        );

    } else {

        console.warn(
            "ไม่พบปุ่ม #open-inspection-record"
        );

    }

    // ========================================
    // OPEN INSPECTION RECORDS LIST
    // ========================================

    const inspectionRecordsButton =
        document.getElementById(
            "open-inspection-records"
        );

    if (inspectionRecordsButton) {

        inspectionRecordsButton.addEventListener(
            "click",
            function () {

                openInspectionRecordsPage();

            }
        );

        console.log(
            "ผูกปุ่มรายการตรวจสำเร็จ"
        );

    } else {

        console.warn(
            "ไม่พบปุ่ม #open-inspection-records"
        );

    }

    // ========================================
    // OPEN FM-OP-11
    // ========================================

    const fmop11Button =
        document.getElementById(
            "open-fmop11-generator"
        );

    if (fmop11Button) {

        fmop11Button.addEventListener(
            "click",
            function () {

                openFMOP11Page();

            }
        );

        console.log(
            "ผูกปุ่มสร้างรายงาน FM-OP-11 สำเร็จ"
        );

    } else {

        console.warn(
            "ไม่พบปุ่ม #open-fmop11-generator"
        );

    }

    // ========================================
    // BACK FROM INSPECTION RECORD
    // ========================================

    const backFromRecord =
        document.getElementById(
            "back-to-inspections-from-record"
        );

    if (backFromRecord) {

        backFromRecord.addEventListener(
            "click",
            function () {

                console.log(
                    "กลับไปหน้าเมนูการตรวจ ISO"
                );

                showPage("inspections");

            }
        );

    }

    // ========================================
    // BACK FROM INSPECTION RECORDS LIST
    // ========================================

    const backFromRecords =
        document.getElementById(
            "back-to-inspections-from-records"
        );

    if (backFromRecords) {

        backFromRecords.addEventListener(
            "click",
            function () {

                console.log(
                    "กลับไปหน้าเมนูการตรวจ ISO"
                );

                showPage("inspections");

            }
        );

    }

    // ========================================
    // BACK FROM FM-OP-11
    // ========================================

    const backFromFMOP11 =
        document.getElementById(
            "back-to-inspections-from-fmop11"
        );

    if (backFromFMOP11) {

        backFromFMOP11.addEventListener(
            "click",
            function () {

                console.log(
                    "กลับไปหน้าเมนูการตรวจ ISO"
                );

                showPage("inspections");

            }
        );

    }

    // ========================================
    // COMPLETE
    // ========================================

    console.log(
        "เตรียมเมนู ISO สำเร็จ"
    );

}


// ======================================================
// SETUP INSPECTION PAGE EVENTS
// ======================================================

function setupInspectionPageEvents() {

    const backButton =
        document.getElementById(
            "back-to-inspections-from-record"
        );

    const backRecordsButton =
        document.getElementById(
            "back-to-inspections-from-records"
        );

    const backFMOP11Button =
        document.getElementById(
            "back-to-inspections-from-fmop11"
        );

    // ----------------------------------------
    // BACK FROM RECORD
    // ----------------------------------------

    if (backButton) {

        backButton.addEventListener(
            "click",
            function () {

                showPage("inspections");

            }
        );

    }

    // ----------------------------------------
    // BACK FROM INSPECTION RECORDS LIST
    // ----------------------------------------

    if (backRecordsButton) {

        backRecordsButton.addEventListener(
            "click",
            function () {

                showPage("inspections");

            }
        );

    }

    // ----------------------------------------
    // BACK FROM FM-OP-11
    // ----------------------------------------

    if (backFMOP11Button) {

        backFMOP11Button.addEventListener(
            "click",
            function () {

                showPage("inspections");

            }
        );

    }

}


// ======================================================
// END NAVIGATION SYSTEM
// ======================================================
