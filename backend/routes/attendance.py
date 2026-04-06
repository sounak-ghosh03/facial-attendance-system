from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, distinct
from datetime import datetime, timedelta
from db.database import get_db
from db.models import AttendanceLog, Student
import io
import csv
import json

router = APIRouter()


# ─────────────────────────────────────────────
# EXISTING ENDPOINTS (unchanged logic)
# ─────────────────────────────────────────────

@router.get("/today")
def get_today_attendance(db: Session = Depends(get_db)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0)
    records = db.query(AttendanceLog, Student).join(Student).filter(
        AttendanceLog.timestamp >= today,
        AttendanceLog.is_unknown == False
    ).all()
    return [{
        "id": a.id,
        "name": s.name,
        "student_id": s.id,
        "dept": s.dept,
        "timestamp": a.timestamp.isoformat(),
        "confidence": int(a.confidence * 100),
        "status": a.attendance_status or "present"
    } for a, s in records]


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    today = datetime.utcnow().replace(hour=0, minute=0, second=0)
    present_today = db.query(AttendanceLog.student_id).filter(
        AttendanceLog.timestamp >= today,
        AttendanceLog.is_unknown == False
    ).distinct().count()
    total_records = db.query(AttendanceLog).filter(
        AttendanceLog.is_unknown == False).count()

    # Count late entries today
    late_today = db.query(AttendanceLog).filter(
        AttendanceLog.timestamp >= today,
        AttendanceLog.is_unknown == False,
        AttendanceLog.attendance_status == "late"
    ).count()

    return {
        "total_students": total_students,
        "present_today": present_today,
        "absent_today": total_students - present_today,
        "late_today": late_today,
        "total_records": total_records
    }


@router.get("/recent")
def get_recent(db: Session = Depends(get_db)):
    records = db.query(AttendanceLog, Student).join(Student).filter(
        AttendanceLog.is_unknown == False
    ).order_by(AttendanceLog.timestamp.desc()).limit(10).all()
    return [{
        "name": s.name,
        "timestamp": a.timestamp.isoformat(),
        "confidence": int(a.confidence * 100),
        "status": a.attendance_status or "present"
    } for a, s in records]


# ─────────────────────────────────────────────
# FEATURE 1: Smart Attendance Config Endpoint
# ─────────────────────────────────────────────

@router.get("/schedule-config")
def get_schedule_config():
    """Return the current late/absent cutoff config."""
    from config import ATTENDANCE_START_TIME, ATTENDANCE_LATE_CUTOFF, ATTENDANCE_ABSENT_CUTOFF
    return {
        "start_time": ATTENDANCE_START_TIME,
        "late_cutoff": ATTENDANCE_LATE_CUTOFF,
        "absent_cutoff": ATTENDANCE_ABSENT_CUTOFF
    }


# ─────────────────────────────────────────────
# FEATURE 2: Advanced Analytics Endpoints
# ─────────────────────────────────────────────

@router.get("/analytics/per-student")
def analytics_per_student(db: Session = Depends(get_db)):
    """Attendance % per student, including status breakdown."""
    students = db.query(Student).all()
    result = []
    for s in students:
        total = db.query(AttendanceLog).filter(
            AttendanceLog.student_id == s.id,
            AttendanceLog.is_unknown == False
        ).count()
        present = db.query(AttendanceLog).filter(
            AttendanceLog.student_id == s.id,
            AttendanceLog.attendance_status == "present"
        ).count()
        late = db.query(AttendanceLog).filter(
            AttendanceLog.student_id == s.id,
            AttendanceLog.attendance_status == "late"
        ).count()
        # Calculate distinct days attended
        days_attended = db.query(
            func.date(AttendanceLog.timestamp)
        ).filter(
            AttendanceLog.student_id == s.id,
            AttendanceLog.is_unknown == False
        ).distinct().count()

        # Get earliest enrollment date
        first_log = db.query(func.min(AttendanceLog.timestamp)).filter(
            AttendanceLog.student_id == s.id
        ).scalar()

        # Days since first log (for percentage calculation)
        if first_log:
            days_since = max((datetime.utcnow() - first_log).days + 1, 1)
        else:
            days_since = 1

        attendance_pct = round((days_attended / days_since) * 100, 1) if days_since > 0 else 0

        result.append({
            "student_id": s.id,
            "name": s.name,
            "dept": s.dept or "-",
            "total_logs": total,
            "present": present,
            "late": late,
            "days_attended": days_attended,
            "attendance_pct": attendance_pct
        })

    # Sort by attendance_pct descending
    result.sort(key=lambda x: x["attendance_pct"], reverse=True)
    return result


@router.get("/analytics/weekly-trend")
def analytics_weekly_trend(db: Session = Depends(get_db)):
    """Last 7 days attendance count per day."""
    trend = []
    for i in range(6, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(AttendanceLog.student_id).filter(
            AttendanceLog.timestamp >= day_start,
            AttendanceLog.timestamp < day_end,
            AttendanceLog.is_unknown == False
        ).distinct().count()
        late_count = db.query(AttendanceLog).filter(
            AttendanceLog.timestamp >= day_start,
            AttendanceLog.timestamp < day_end,
            AttendanceLog.attendance_status == "late"
        ).count()
        trend.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "label": day_start.strftime("%a"),
            "present": count,
            "late": late_count
        })
    return trend


@router.get("/analytics/monthly-trend")
def analytics_monthly_trend(db: Session = Depends(get_db)):
    """Last 30 days attendance grouped by week."""
    trend = []
    for i in range(3, -1, -1):
        week_start = (datetime.utcnow() - timedelta(weeks=i)).replace(
            hour=0, minute=0, second=0, microsecond=0)
        week_end = week_start + timedelta(weeks=1)
        count = db.query(AttendanceLog.student_id).filter(
            AttendanceLog.timestamp >= week_start,
            AttendanceLog.timestamp < week_end,
            AttendanceLog.is_unknown == False
        ).distinct().count()
        trend.append({
            "week": f"W{4 - i}",
            "label": week_start.strftime("%b %d"),
            "present": count
        })
    return trend


@router.get("/analytics/heatmap")
def analytics_heatmap(db: Session = Depends(get_db)):
    """Returns last 28 days of attendance counts (day × attendance) for heatmap."""
    heatmap = []
    for i in range(27, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = db.query(AttendanceLog.student_id).filter(
            AttendanceLog.timestamp >= day_start,
            AttendanceLog.timestamp < day_end,
            AttendanceLog.is_unknown == False
        ).distinct().count()
        heatmap.append({
            "date": day_start.strftime("%Y-%m-%d"),
            "day_of_week": day_start.strftime("%a"),
            "week_num": i // 7,
            "count": count
        })
    return heatmap


@router.get("/analytics/top-students")
def analytics_top_students(db: Session = Depends(get_db)):
    """Most and least regular students."""
    all_students = db.query(Student).all()
    ranked = []
    for s in all_students:
        days = db.query(func.date(AttendanceLog.timestamp)).filter(
            AttendanceLog.student_id == s.id,
            AttendanceLog.is_unknown == False
        ).distinct().count()
        ranked.append({"name": s.name, "student_id": s.id, "dept": s.dept or "-", "days": days})
    ranked.sort(key=lambda x: x["days"], reverse=True)
    return {
        "most_regular": ranked[:5],
        "least_regular": ranked[-5:] if len(ranked) >= 5 else ranked
    }


# ─────────────────────────────────────────────
# FEATURE 3: Export Endpoints
# ─────────────────────────────────────────────

def _build_filtered_records(db, date_from=None, date_to=None, dept=None):
    """Helper: query attendance records with optional filters."""
    query = db.query(AttendanceLog, Student).join(Student).filter(
        AttendanceLog.is_unknown == False
    )
    if date_from:
        try:
            dt_from = datetime.strptime(date_from, "%Y-%m-%d")
            query = query.filter(AttendanceLog.timestamp >= dt_from)
        except ValueError:
            pass
    if date_to:
        try:
            dt_to = datetime.strptime(date_to, "%Y-%m-%d") + timedelta(days=1)
            query = query.filter(AttendanceLog.timestamp < dt_to)
        except ValueError:
            pass
    if dept:
        query = query.filter(Student.dept == dept)
    return query.order_by(AttendanceLog.timestamp.desc()).all()


@router.get("/filtered")
def get_filtered_attendance(
    date_from: str = Query(None),
    date_to: str = Query(None),
    dept: str = Query(None),
    db: Session = Depends(get_db)
):
    """Filtered attendance for the Reports page table."""
    records = _build_filtered_records(db, date_from, date_to, dept)
    return [{
        "id": a.id,
        "name": s.name,
        "student_id": s.id,
        "dept": s.dept or "-",
        "timestamp": a.timestamp.isoformat(),
        "confidence": int(a.confidence * 100),
        "status": a.attendance_status or "present"
    } for a, s in records]


@router.get("/export/csv")
def export_csv(
    date_from: str = Query(None),
    date_to: str = Query(None),
    dept: str = Query(None),
    db: Session = Depends(get_db)
):
    """Export filtered attendance as CSV."""
    records = _build_filtered_records(db, date_from, date_to, dept)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Student ID", "Name", "Department", "Date", "Time", "Confidence (%)", "Status"])
    for a, s in records:
        writer.writerow([
            s.id, s.name, s.dept or "-",
            a.timestamp.strftime("%Y-%m-%d"),
            a.timestamp.strftime("%H:%M:%S"),
            int(a.confidence * 100),
            a.attendance_status or "present"
        ])
    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=attendance_export.csv"}
    )


@router.get("/export/excel")
def export_excel(
    date_from: str = Query(None),
    date_to: str = Query(None),
    dept: str = Query(None),
    db: Session = Depends(get_db)
):
    """Export filtered attendance as Excel (.xlsx)."""
    try:
        import openpyxl
        from openpyxl.styles import Font, PatternFill, Alignment
    except ImportError:
        return {"error": "openpyxl not installed. Run: pip install openpyxl"}

    records = _build_filtered_records(db, date_from, date_to, dept)
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Attendance"

    # Header styling
    header_fill = PatternFill(start_color="1E3A5F", end_color="1E3A5F", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    headers = ["Student ID", "Name", "Department", "Date", "Time", "Confidence (%)", "Status"]

    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num, value=header)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")

    # Status color map
    status_colors = {
        "present": "C6EFCE",
        "late": "FFEB9C",
        "absent": "FFC7CE"
    }

    for row_num, (a, s) in enumerate(records, 2):
        status = a.attendance_status or "present"
        row_data = [
            s.id, s.name, s.dept or "-",
            a.timestamp.strftime("%Y-%m-%d"),
            a.timestamp.strftime("%H:%M:%S"),
            int(a.confidence * 100),
            status.capitalize()
        ]
        for col_num, value in enumerate(row_data, 1):
            cell = ws.cell(row=row_num, column=col_num, value=value)
            if col_num == 7:  # Status column color
                color = status_colors.get(status, "FFFFFF")
                cell.fill = PatternFill(start_color=color, end_color=color, fill_type="solid")
            cell.alignment = Alignment(horizontal="center")

    # Auto column width
    for col in ws.columns:
        max_len = max(len(str(cell.value or "")) for cell in col)
        ws.column_dimensions[col[0].column_letter].width = max_len + 4

    # Summary sheet
    ws2 = wb.create_sheet("Summary")
    total_students = db.query(Student).count()
    unique_present = len(set(s.id for _, s in records))
    ws2.append(["Summary", ""])
    ws2.append(["Total Students", total_students])
    ws2.append(["Records in Export", len(records)])
    ws2.append(["Unique Students Present", unique_present])
    if date_from:
        ws2.append(["Date From", date_from])
    if date_to:
        ws2.append(["Date To", date_to])
    if dept:
        ws2.append(["Department Filter", dept])

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=attendance_export.xlsx"}
    )


@router.get("/export/pdf")
def export_pdf(
    date_from: str = Query(None),
    date_to: str = Query(None),
    dept: str = Query(None),
    db: Session = Depends(get_db)
):
    """Export filtered attendance as PDF with summary."""
    try:
        from reportlab.lib.pagesizes import A4, landscape
        from reportlab.lib import colors
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    except ImportError:
        return {"error": "reportlab not installed. Run: pip install reportlab"}

    records = _build_filtered_records(db, date_from, date_to, dept)
    total_students = db.query(Student).count()

    output = io.BytesIO()
    doc = SimpleDocTemplate(output, pagesize=landscape(A4), rightMargin=30, leftMargin=30,
                            topMargin=40, bottomMargin=30)
    styles = getSampleStyleSheet()
    elements = []

    # Title
    title_style = ParagraphStyle("Title", parent=styles["Heading1"],
                                  fontSize=18, textColor=colors.HexColor("#1E3A5F"),
                                  spaceAfter=6)
    elements.append(Paragraph("Face Attendance System — Export Report", title_style))

    # Subtitle / filters
    subtitle_parts = []
    if date_from:
        subtitle_parts.append(f"From: {date_from}")
    if date_to:
        subtitle_parts.append(f"To: {date_to}")
    if dept:
        subtitle_parts.append(f"Dept: {dept}")
    subtitle_parts.append(f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}")
    elements.append(Paragraph("  |  ".join(subtitle_parts), styles["Normal"]))
    elements.append(Spacer(1, 12))

    # Summary stats
    present_count = sum(1 for a, _ in records if (a.attendance_status or "present") == "present")
    late_count = sum(1 for a, _ in records if a.attendance_status == "late")
    absent_count = sum(1 for a, _ in records if a.attendance_status == "absent")

    summary_data = [
        ["Total Records", "Present", "Late", "Absent", "Total Students"],
        [len(records), present_count, late_count, absent_count, total_students]
    ]
    summary_table = Table(summary_data, colWidths=[1.5 * inch] * 5)
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A5F")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("BACKGROUND", (0, 1), (-1, 1), colors.HexColor("#EBF5FB")),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8F9FA")]),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 16))

    # Main attendance table
    elements.append(Paragraph("Attendance Records", styles["Heading2"]))
    elements.append(Spacer(1, 6))

    table_data = [["Student ID", "Name", "Department", "Date", "Time", "Confidence", "Status"]]
    for a, s in records:
        status = (a.attendance_status or "present").capitalize()
        table_data.append([
            s.id, s.name, s.dept or "-",
            a.timestamp.strftime("%Y-%m-%d"),
            a.timestamp.strftime("%H:%M:%S"),
            f"{int(a.confidence * 100)}%",
            status
        ])

    col_widths = [1.0 * inch, 1.8 * inch, 1.4 * inch, 1.1 * inch, 0.9 * inch, 0.9 * inch, 0.9 * inch]
    main_table = Table(table_data, colWidths=col_widths, repeatRows=1)

    # Row coloring by status
    table_style = [
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1E3A5F")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CCCCCC")),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8F9FA")]),
    ]
    for row_num, (a, s) in enumerate(records, 1):
        status = a.attendance_status or "present"
        if status == "late":
            table_style.append(("BACKGROUND", (6, row_num), (6, row_num), colors.HexColor("#FFF3CD")))
        elif status == "absent":
            table_style.append(("BACKGROUND", (6, row_num), (6, row_num), colors.HexColor("#F8D7DA")))
        elif status == "present":
            table_style.append(("BACKGROUND", (6, row_num), (6, row_num), colors.HexColor("#D4EDDA")))

    main_table.setStyle(TableStyle(table_style))
    elements.append(main_table)

    doc.build(elements)
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=attendance_report.pdf"}
    )


@router.get("/departments")
def get_departments(db: Session = Depends(get_db)):
    """Return list of unique departments for filter dropdowns."""
    depts = db.query(Student.dept).filter(Student.dept != None).distinct().all()
    return [d[0] for d in depts if d[0]]
