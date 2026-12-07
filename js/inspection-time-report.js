// ======================================================
// GGN DOCS - INSPECTION TIME REPORT
// VERSION: 1.0.2
// Frontend module. Requires postGGNAPI(), API_URL helpers,
// getCurrentGGNUserEmail(), and isGGNAdmin() from existing app.
// ======================================================

const InspectionTimeReport = (function () {
    "use strict";

    const state = {
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        zone: "",
        data: null,
        loading: false
    };

    const MONTHS = [
        "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
        "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
            return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
        });
    }

    // กำหนดสีผู้ตรวจตามเขตและชื่อผู้ตรวจ
    // ชื่อเดิมจะได้สีเดิมเสมอ แม้เปลี่ยนเดือน
    function inspectorColor(name, zone) {
        const zoneName = String(zone || "")
            .toLowerCase()
            .replace(/\s+/g, "");

        let palette;

        if (zoneName.includes("ลำพูน") || zoneName.includes("lamphun")) {
            palette = ["#16A34A", "#F97316"]; // Green - Orange
        } else if (
            zoneName.includes("เขต1") ||
            zoneName.includes("zone1")
        ) {
            palette = ["#DC2626", "#EAB308"]; // Red - Yellow
        } else if (
            zoneName.includes("เขต2") ||
            zoneName.includes("zone2")
        ) {
            palette = ["#0284C7", "#EC4899"]; // Blue - Pink
        } else {
            palette = ["#64748B", "#475569"]; // Other zones
        }

        // FNV-1a hash followed by an avalanche mix
        const value = String(name || "ไม่ระบุชื่อ")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");

        let hash = 0x811c9dc5;

        for (let i = 0; i < value.length; i++) {
            hash ^= value.charCodeAt(i);
            hash = Math.imul(hash, 0x01000193);
        }

        hash ^= hash >>> 16;
        hash = Math.imul(hash, 0x7feb352d);
        hash ^= hash >>> 15;
        hash = Math.imul(hash, 0x846ca68b);
        hash ^= hash >>> 16;

        return palette[(hash >>> 0) & 1];
    }

    function getPage() {
        return document.getElementById("page-inspection-time-report");
    }

    function ensureStyles() {
        if (document.getElementById("inspection-time-report-style")) return;

        const style = document.createElement("style");
        style.id = "inspection-time-report-style";

        style.textContent = `
            #page-inspection-time-report .itr-toolbar{display:flex;flex-wrap:wrap;gap:12px;align-items:end;margin:18px 0;padding:16px;background:#fff;border:1px solid #e5e7eb;border-radius:12px}
            #page-inspection-time-report .itr-field{display:flex;flex-direction:column;gap:6px;min-width:130px}
            #page-inspection-time-report .itr-field label{font-size:13px;font-weight:600;color:#374151}
            #page-inspection-time-report select,#page-inspection-time-report button{font:inherit}
            #page-inspection-time-report .itr-field select{height:40px;padding:0 10px;border:1px solid #d1d5db;border-radius:8px;background:#fff}
            #page-inspection-time-report .itr-primary{height:40px;padding:0 18px;border:0;border-radius:8px;background:#1f2937;color:#fff;font-weight:600;cursor:pointer}
            #page-inspection-time-report .itr-summary{margin:10px 0 16px;color:#4b5563;font-size:13px}
            #page-inspection-time-report .itr-zone{margin:18px 0 24px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;overflow:hidden}
            #page-inspection-time-report .itr-zone-title{padding:13px 16px;background:#f8fafc;border-bottom:1px solid #e5e7eb;font-weight:700}
            #page-inspection-time-report .itr-table-wrap{overflow:auto;max-width:100%}
            #page-inspection-time-report table{border-collapse:separate;border-spacing:0;min-width:100%;width:max-content;font-size:12px}
            #page-inspection-time-report th,#page-inspection-time-report td{border-right:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;padding:6px 5px;text-align:center;vertical-align:middle;min-width:58px}
            #page-inspection-time-report th{position:sticky;top:0;background:#f3f4f6;z-index:2;font-weight:700}
            #page-inspection-time-report .itr-point-col{position:sticky;left:0;z-index:3;min-width:190px;max-width:230px;text-align:left;background:#fff}
            #page-inspection-time-report th.itr-point-col{z-index:4;background:#f3f4f6}
            #page-inspection-time-report .itr-cell{min-width:64px;max-width:130px;white-space:normal;background:#fff}
            #page-inspection-time-report .itr-cell-btn{display:flex;flex-direction:column;gap:3px;width:100%;padding:4px 2px;border:0;background:transparent;cursor:pointer;border-radius:5px}
            #page-inspection-time-report .itr-cell-btn:hover{background:#eff6ff}
            #page-inspection-time-report .itr-time{display:block;font-size:11px;font-weight:700;line-height:1.35;white-space:nowrap}
            #page-inspection-time-report .itr-empty{color:#d1d5db}
            #page-inspection-time-report .itr-legend{display:flex;flex-wrap:wrap;gap:8px 14px;padding:12px 16px;border-top:1px solid #e5e7eb}
            #page-inspection-time-report .itr-legend-item{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#374151}
            #page-inspection-time-report .itr-dot{width:9px;height:9px;border-radius:50%;display:inline-block}
            #itr-detail-backdrop{position:fixed;inset:0;z-index:9998;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;padding:16px}
            #itr-detail-modal{width:min(560px,100%);max-height:80vh;overflow:auto;background:#fff;border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.2)}
            #itr-detail-modal .itr-modal-head{display:flex;justify-content:space-between;align-items:center;padding:16px;border-bottom:1px solid #e5e7eb}
            #itr-detail-modal .itr-modal-body{padding:16px}
            #itr-detail-modal .itr-close{border:0;background:#f3f4f6;border-radius:8px;padding:7px 11px;cursor:pointer}
            #itr-detail-modal .itr-event{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #f1f5f9}
            #itr-detail-modal .itr-event:last-child{border-bottom:0}
            #itr-detail-modal .itr-event-time{font-weight:700;min-width:54px}
            #itr-detail-modal .itr-event-name{flex:1}
            #itr-detail-report-status{padding:12px;border-radius:8px;background:#f8fafc;color:#475569}
            @media(max-width:700px){#page-inspection-time-report .itr-toolbar{align-items:stretch}#page-inspection-time-report .itr-field{flex:1;min-width:110px}}
        `;

        document.head.appendChild(style);
    }

    function ensurePageMarkup() {
        let page = getPage();

        if (!page) {
            page = document.createElement("section");
            page.id = "page-inspection-time-report";
            page.className = "page";
            page.style.display = "none";

            const main = document.querySelector(".main-content");
            if (!main) return null;

            main.appendChild(page);
        }

        if (!document.getElementById("itr-report-root")) {
            page.innerHTML = `
                <div class="page-header">
                    <button type="button" class="back-button" id="itr-back-button">← กลับเมนูการตรวจ ISO</button>
                    <h2>รายงานเวลาการตรวจ</h2>
                    <p>สรุปเวลาการเข้าตรวจรายเดือน แยกตามเขตและจุดตรวจ</p>
                </div>

                <div class="itr-toolbar">
                    <div class="itr-field">
                        <label for="itr-month">เดือน</label>
                        <select id="itr-month"></select>
                    </div>

                    <div class="itr-field">
                        <label for="itr-year">ปี</label>
                        <select id="itr-year"></select>
                    </div>

                    <div class="itr-field">
                        <label for="itr-zone">เขต</label>
                        <select id="itr-zone">
                            <option value="">ทุกเขต</option>
                        </select>
                    </div>

                    <button type="button" class="itr-primary" id="itr-load-button">แสดงรายงาน</button>
                </div>

                <div id="itr-report-status" aria-live="polite"></div>
                <div id="itr-report-root"></div>
            `;

            const monthSelect = page.querySelector("#itr-month");

            MONTHS.forEach(function (name, index) {
                const option = document.createElement("option");
                option.value = String(index + 1);
                option.textContent = name;
                monthSelect.appendChild(option);
            });

            monthSelect.value = String(state.month);

            const yearSelect = page.querySelector("#itr-year");
            const currentYear = new Date().getFullYear();

            for (let y = currentYear - 5; y <= currentYear + 1; y++) {
                const option = document.createElement("option");
                option.value = String(y);
                option.textContent = String(y + 543);
                yearSelect.appendChild(option);
            }

            yearSelect.value = String(state.year);

            page.querySelector("#itr-load-button").addEventListener("click", load);

            page.querySelector("#itr-month").addEventListener("change", function (e) {
                state.month = Number(e.target.value);
            });

            page.querySelector("#itr-year").addEventListener("change", function (e) {
                state.year = Number(e.target.value);
            });

            page.querySelector("#itr-zone").addEventListener("change", function (e) {
                state.zone = e.target.value;
            });

            page.querySelector("#itr-back-button").addEventListener("click", function () {
                if (typeof showPage === "function") {
                    showPage("inspections");
                }
            });
        }

        return page;
    }

    function setStatus(message, isError) {
        const el = document.getElementById("itr-report-status");
        if (!el) return;

        el.textContent = message || "";
        el.style.color = isError ? "#b91c1c" : "#475569";
    }

    async function load() {
        if (typeof isGGNAdmin === "function" && !isGGNAdmin()) {
            setStatus("เมนูนี้อนุญาตเฉพาะ Admin", true);
            return;
        }

        const page = ensurePageMarkup();
        if (!page) return;

        state.month = Number(page.querySelector("#itr-month").value);
        state.year = Number(page.querySelector("#itr-year").value);
        state.zone = page.querySelector("#itr-zone").value;
        state.loading = true;

        setStatus("กำลังโหลดข้อมูลรายงาน...", false);
        page.querySelector("#itr-load-button").disabled = true;

        try {
            const result = await postGGNAPI({
                action: "getInspectionTimeReport",
                email: typeof getCurrentGGNUserEmail === "function"
                    ? getCurrentGGNUserEmail()
                    : "",
                month: state.month,
                year: state.year,
                zone: state.zone
            });

            if (!result || !result.success) {
                throw new Error(
                    result && result.message
                        ? result.message
                        : "ไม่สามารถโหลดรายงานได้"
                );
            }

            state.data = result;

            updateZoneOptions(result.zones || []);
            render(result);

            setStatus(
                "ข้อมูลเดือน " +
                MONTHS[state.month - 1] +
                " " +
                (state.year + 543) +
                " · " +
                (result.inspections || []).length +
                " รายการตรวจ",
                false
            );

        } catch (error) {
            console.error("Inspection Time Report:", error);

            setStatus(
                error.message || "เกิดข้อผิดพลาดในการโหลดรายงาน",
                true
            );

            document.getElementById("itr-report-root").innerHTML = "";

        } finally {
            state.loading = false;

            const button = document.getElementById("itr-load-button");
            if (button) button.disabled = false;
        }
    }

    function updateZoneOptions(zones) {
        const select = document.getElementById("itr-zone");
        if (!select) return;

        const selected = state.zone;

        select.innerHTML = '<option value="">ทุกเขต</option>';

        zones.forEach(function (zone) {
            const option = document.createElement("option");
            option.value = zone;
            option.textContent = zone;
            select.appendChild(option);
        });

        select.value = selected;
    }

    function render(data) {
        const root = document.getElementById("itr-report-root");
        if (!root) return;

        const points = data.points || [];
        const events = data.inspections || [];
        const zoneNames = data.zones || [];

        if (!zoneNames.length) {
            root.innerHTML = '<div id="itr-detail-report-status">ไม่พบจุดตรวจที่เปิดใช้งานในเขตที่เลือก</div>';
            return;
        }

        // จัดกลุ่มรายการตรวจตามจุดตรวจและวันที่
        const eventMap = new Map();

        events.forEach(function (event) {
            const key = event.pointId + "|" + event.day;

            if (!eventMap.has(key)) {
                eventMap.set(key, []);
            }

            eventMap.get(key).push(event);
        });

        let html = "";

        zoneNames.forEach(function (zone) {
            const zonePoints = points.filter(function (point) {
                return point.zone === zone;
            });

            const zonePointIds = new Set(
                zonePoints.map(function (point) {
                    return point.pointId;
                })
            );

            // รายชื่อผู้ตรวจเฉพาะเขตนี้
            const zoneInspectorNames = new Set(
                events
                    .filter(function (event) {
                        return zonePointIds.has(event.pointId);
                    })
                    .map(function (event) {
                        return event.inspectorName || "ไม่ระบุชื่อ";
                    })
            );

            // ส่วนหัวตาราง
            html += '<section class="itr-zone">';
            html += '<div class="itr-zone-title">' + escapeHtml(zone) + '</div>';
            html += '<div class="itr-table-wrap">';
            html += '<table><thead><tr>';
            html += '<th class="itr-point-col">จุดตรวจ</th>';

            for (let day = 1; day <= data.daysInMonth; day++) {
                html += "<th>" + day + "</th>";
            }

            html += "</tr></thead><tbody>";

            // แสดงข้อมูลแต่ละจุดตรวจ
            zonePoints.forEach(function (point) {
                html += '<tr>';
                html += '<th class="itr-point-col">' + escapeHtml(point.locationName) + '</th>';

                for (let day = 1; day <= data.daysInMonth; day++) {
                    const cellEvents = eventMap.get(point.pointId + "|" + day) || [];

                    html += '<td class="itr-cell">';

                    if (cellEvents.length) {
                        html += '<button type="button" class="itr-cell-btn"';
                        html += ' data-point="' + escapeHtml(point.pointId) + '"';
                        html += ' data-day="' + day + '"';
                        html += ' aria-label="ดูรายละเอียด ' + escapeHtml(point.locationName) + ' วันที่ ' + day + '">';

                        cellEvents.forEach(function (event) {
                            const inspectorName = event.inspectorName || "ไม่ระบุชื่อ";
                            const color = inspectorColor(inspectorName, zone);

                            html += '<span class="itr-time" style="color:' + color + '"';
                            html += ' title="' + escapeHtml(inspectorName) + '">';
                            html += escapeHtml(event.time || "ไม่ระบุเวลา");
                            html += '</span>';
                        });

                        html += '</button>';

                    } else {
                        html += '<span class="itr-empty">—</span>';
                    }

                    html += '</td>';
                }

                html += '</tr>';
            });

            html += '</tbody></table></div>';

            // Legend ใช้สีเดียวกับเวลาที่แสดงในตาราง
            if (zoneInspectorNames.size) {
                html += '<div class="itr-legend">';

                Array.from(zoneInspectorNames)
                    .sort(function (a, b) {
                        return a.localeCompare(b, "th");
                    })
                    .forEach(function (name) {
                        const color = inspectorColor(name, zone);

                        html += '<span class="itr-legend-item">';
                        html += '<i class="itr-dot" style="background:' + color + '"></i>';
                        html += escapeHtml(name);
                        html += '</span>';
                    });

                html += '</div>';
            }

            html += '</section>';
        });

        root.innerHTML = html;

        // เปิดรายละเอียดเมื่อคลิกวันที่ตรวจ
        root.querySelectorAll(".itr-cell-btn").forEach(function (button) {
            button.addEventListener("click", function () {
                openDetails(
                    button.dataset.point,
                    Number(button.dataset.day),
                    data
                );
            });
        });
    }

    function openDetails(pointId, day, data) {
        const point = (data.points || []).find(function (item) {
            return item.pointId === pointId;
        });

        const events = (data.inspections || []).filter(function (event) {
            return event.pointId === pointId && Number(event.day) === day;
        });

        const backdrop = document.createElement("div");
        backdrop.id = "itr-detail-backdrop";

        const dateLabel =
            String(day).padStart(2, "0") +
            "/" +
            String(data.month).padStart(2, "0") +
            "/" +
            (data.year + 543);

        let body = "";

        if (!events.length) {
            body = '<p>ไม่พบรายการตรวจในวันที่เลือก</p>';
        }

        events.forEach(function (event) {
            const inspectorName = event.inspectorName || "ไม่ระบุชื่อ";
            const color = inspectorColor(
                inspectorName,
                point ? point.zone : ""
            );

            body += '<div class="itr-event">';
            body += '<span class="itr-dot" style="background:' + color + '"></span>';
            body += '<span class="itr-event-time">' + escapeHtml(event.time || "—") + '</span>';
            body += '<span class="itr-event-name">' + escapeHtml(inspectorName) + '</span>';
            body += '<span style="font-size:11px;color:#64748b">' + escapeHtml(event.recordId) + '</span>';
            body += '</div>';
        });

        backdrop.innerHTML =
            '<div id="itr-detail-modal" role="dialog" aria-modal="true">' +
                '<div class="itr-modal-head">' +
                    '<div>' +
                        '<strong>รายละเอียดการตรวจ</strong>' +
                        '<div style="font-size:12px;color:#64748b;margin-top:3px">' +
                            escapeHtml(point ? point.locationName : pointId) +
                            ' · ' +
                            dateLabel +
                        '</div>' +
                    '</div>' +
                    '<button type="button" class="itr-close" aria-label="ปิด">ปิด</button>' +
                '</div>' +
                '<div class="itr-modal-body">' + body + '</div>' +
            '</div>';

        document.body.appendChild(backdrop);

        backdrop.querySelector(".itr-close").addEventListener("click", function () {
            backdrop.remove();
        });

        backdrop.addEventListener("click", function (event) {
            if (event.target === backdrop) {
                backdrop.remove();
            }
        });

        document.addEventListener("keydown", function onKey(event) {
            if (event.key === "Escape") {
                backdrop.remove();
                document.removeEventListener("keydown", onKey);
            }
        });
    }

    function initialize() {
        if (typeof isGGNAdmin === "function" && !isGGNAdmin()) return;

        ensureStyles();
        ensurePageMarkup();

        const page = getPage();

        if (page) {
            const month = page.querySelector("#itr-month");
            const year = page.querySelector("#itr-year");

            if (month) month.value = String(state.month);
            if (year) year.value = String(state.year);
        }

        load();
    }

    return {
        initialize: initialize,
        load: load
    };

})();

// Public initializer called by the existing navigation module.
function initializeInspectionTimeReportPage() {
    InspectionTimeReport.initialize();
}