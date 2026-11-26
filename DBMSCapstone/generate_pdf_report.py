import os
import sys
import re
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, KeepTogether, PageBreak, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from pdf_canvas import NumberedCanvas

def build_pdf():
    pdf_filename = "Smart_Campus_DBMS_Capstone_Report.pdf"
    doc = SimpleDocTemplate(
        pdf_filename,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    # Color Palette - Professional Blue & White
    primary_navy = colors.HexColor("#0F2C59")
    secondary_blue = colors.HexColor("#1E3A8A")
    dark_neutral = colors.HexColor("#1E293B")
    light_neutral = colors.HexColor("#F8FAFC")
    border_slate = colors.HexColor("#CBD5E1")

    # Typography Styles
    title_style = ParagraphStyle(
        'CoverTitle', fontName='Times-Bold', fontSize=21, leading=25,
        textColor=primary_navy, alignment=TA_CENTER, spaceAfter=10
    )
    subtitle_style = ParagraphStyle(
        'CoverSubtitle', fontName='Times-Bold', fontSize=12.5, leading=16,
        textColor=secondary_blue, alignment=TA_CENTER, spaceAfter=8
    )
    cover_meta = ParagraphStyle(
        'CoverMeta', fontName='Times-Roman', fontSize=10.5, leading=15,
        textColor=dark_neutral, alignment=TA_CENTER, spaceAfter=4
    )
    cover_meta_bold = ParagraphStyle(
        'CoverMetaBold', fontName='Times-Bold', fontSize=10.5, leading=15,
        textColor=primary_navy, alignment=TA_CENTER, spaceAfter=4
    )

    h1_style = ParagraphStyle(
        'ReportH1', fontName='Times-Bold', fontSize=15, leading=18,
        textColor=primary_navy, spaceBefore=11, spaceAfter=5, keepWithNext=True
    )
    h2_style = ParagraphStyle(
        'ReportH2', fontName='Times-Bold', fontSize=13, leading=16,
        textColor=secondary_blue, spaceBefore=8, spaceAfter=3, keepWithNext=True
    )
    h3_style = ParagraphStyle(
        'ReportH3', fontName='Times-Bold', fontSize=11, leading=14,
        textColor=dark_neutral, spaceBefore=6, spaceAfter=2, keepWithNext=True
    )
    body_style = ParagraphStyle(
        'ReportBody', fontName='Times-Roman', fontSize=10.5, leading=15,
        textColor=dark_neutral, alignment=TA_JUSTIFY, spaceAfter=4
    )
    bullet_style = ParagraphStyle(
        'ReportBullet', fontName='Times-Roman', fontSize=10.5, leading=14.5,
        textColor=dark_neutral, alignment=TA_JUSTIFY, leftIndent=16, spaceAfter=3
    )
    code_style = ParagraphStyle(
        'CodeSnippet', fontName='Courier', fontSize=7.8, leading=10,
        textColor=colors.HexColor("#0F172A")
    )
    caption_style = ParagraphStyle(
        'FigureCaption', fontName='Times-Italic', fontSize=9, leading=12,
        textColor=colors.HexColor("#475569"), alignment=TA_CENTER, spaceBefore=3, spaceAfter=7
    )

    tbl_header = ParagraphStyle('TblHeader', fontName='Times-Bold', fontSize=8.5, leading=10.5, textColor=colors.white, alignment=TA_CENTER)
    tbl_cell = ParagraphStyle('TblCell', fontName='Times-Roman', fontSize=8, leading=10, textColor=dark_neutral, alignment=TA_LEFT)
    tbl_cell_bold = ParagraphStyle('TblCellBold', fontName='Times-Bold', fontSize=8, leading=10, textColor=primary_navy, alignment=TA_LEFT)
    tbl_cell_code = ParagraphStyle('TblCellCode', fontName='Courier', fontSize=7.5, leading=9.5, textColor=colors.HexColor("#0369A1"), alignment=TA_LEFT)

    story = []

    def code_box(code_text):
        p = Paragraph(code_text.replace("\n", "<br/>").replace(" ", "&nbsp;"), code_style)
        tbl = Table([[p]], colWidths=[487])
        tbl.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F8FAFC")),
            ('BOX', (0,0), (-1,-1), 0.6, colors.HexColor("#CBD5E1")),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('LEFTPADDING', (0,0), (-1,-1), 8),
            ('RIGHTPADDING', (0,0), (-1,-1), 8),
        ]))
        return tbl

    def build_schema_table(headers, rows, col_widths=[105, 80, 115, 187]):
        table_data = [[Paragraph(h, tbl_header) for h in headers]]
        for row in rows:
            table_data.append([
                Paragraph(f"<b>{row[0]}</b>", tbl_cell_bold),
                Paragraph(row[1], tbl_cell_code),
                Paragraph(row[2], tbl_cell),
                Paragraph(row[3], tbl_cell)
            ])
        t = Table(table_data, colWidths=col_widths)
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), primary_navy),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('GRID', (0,0), (-1,-1), 0.5, border_slate),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
            ('TOPPADDING', (0,0), (-1,-1), 2.5),
            ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
            ('LEFTPADDING', (0,0), (-1,-1), 4),
            ('RIGHTPADDING', (0,0), (-1,-1), 4),
        ]))
        return t

    # ==================================================================
    # 1. COVER PAGE
    # ==================================================================
    story.append(Spacer(1, 10))
    story.append(Paragraph("K.R. MANGALAM UNIVERSITY", ParagraphStyle('UnivHeader', fontName='Times-Bold', fontSize=18, leading=22, alignment=TA_CENTER, textColor=primary_navy)))
    story.append(Paragraph("THE COMPLETE WORLD OF EDUCATION", ParagraphStyle('UnivSub', fontName='Times-Roman', fontSize=10, leading=14, alignment=TA_CENTER, textColor=colors.HexColor("#475569"))))
    story.append(Paragraph("Sohna Road, Gurugram, Delhi-NCR, Haryana – 122103", ParagraphStyle('UnivLoc', fontName='Times-Roman', fontSize=9, leading=12, alignment=TA_CENTER, textColor=colors.HexColor("#64748B"))))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=primary_navy, spaceBefore=2, spaceAfter=14))

    story.append(Spacer(1, 8))
    story.append(Paragraph("DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING", subtitle_style))
    story.append(Paragraph("SCHOOL OF ENGINEERING & TECHNOLOGY", subtitle_style))
    story.append(Spacer(1, 12))

    story.append(Paragraph("A B.TECH DBMS CAPSTONE PROJECT REPORT ON", ParagraphStyle('CapTag', fontName='Times-Bold', fontSize=11, leading=15, alignment=TA_CENTER, textColor=colors.HexColor("#B45309"))))
    story.append(Spacer(1, 8))
    story.append(Paragraph("SMART CAMPUS – ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM", title_style))
    story.append(Paragraph("A Scalable, Normalized, Document-Oriented Academic Database Architecture Implemented Using MongoDB", subtitle_style))
    story.append(Spacer(1, 22))

    meta_table_data = [
        [Paragraph("<b>Submitted By:</b>", tbl_cell_bold), Paragraph("<b>Under the Guidance of:</b>", tbl_cell_bold)],
        [Paragraph("<b>Student Name:</b> Riyansh Sharma", tbl_cell), Paragraph("<b>Department:</b> Computer Science & Engineering", tbl_cell)],
        [Paragraph("<b>Roll Number:</b> 2501730447", tbl_cell), Paragraph("<b>Course:</b> Bachelor of Technology (B.Tech)", tbl_cell)],
        [Paragraph("<b>Degree Program:</b> B.Tech CSE", tbl_cell), Paragraph("<b>Subject:</b> Database Management System (DBMS)", tbl_cell)],
        [Paragraph("<b>Academic Session:</b> 2024–2025", tbl_cell), Paragraph("<b>Technology:</b> MongoDB, MongoDB Compass", tbl_cell)]
    ]
    meta_table = Table(meta_table_data, colWidths=[240, 247])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F1F5F9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#94A3B8")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(meta_table)

    story.append(Spacer(1, 30))
    story.append(Paragraph("November 2026", cover_meta_bold))
    story.append(Paragraph("K.R. Mangalam University | Gurugram, Haryana", cover_meta))
    story.append(PageBreak())

    # ==================================================================
    # 2. CERTIFICATE
    # ==================================================================
    story.append(Paragraph("2. CERTIFICATE", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))
    
    cert_text = (
        "This is to certify that the B.Tech DBMS Capstone Project Report entitled <b>\"Smart Campus – Academic "
        "and Student Performance Management System\"</b> submitted by <b>Riyansh Sharma</b> (Roll Number: "
        "<b>2501730447</b>) to the Department of Computer Science & Engineering, School of Engineering & Technology, "
        "<b>K.R. Mangalam University</b>, Gurugram, is a bonafide record of academic and practical work carried out "
        "by him under the curriculum of Bachelor of Technology (B.Tech) in Computer Science & Engineering."
    )
    story.append(Paragraph(cert_text, body_style))
    story.append(Spacer(1, 5))

    cert_text_2 = (
        "The project demonstrates actual database implementation, structural normalization, schema validation, "
        "B-Tree compound indexing, CRUD operations, and institutional analytical aggregation pipelines using "
        "<b>MongoDB</b> database technology. The work presented in this report has not been submitted in part "
        "or full to any other University or Institution for the award of any degree or diploma."
    )
    story.append(Paragraph(cert_text_2, body_style))
    story.append(Spacer(1, 30))

    cert_signatures = [
        [Paragraph("____________________________<br/><b>[Project Guide / Supervisor]</b><br/>Department of CSE<br/>K.R. Mangalam University", tbl_cell),
         Paragraph("____________________________<br/><b>[Head of Department]</b><br/>Department of CSE<br/>K.R. Mangalam University", tbl_cell)],
        [Paragraph("<br/><br/>____________________________<br/><b>[Internal Examiner]</b><br/>Date: ____________________", tbl_cell),
         Paragraph("<br/><br/>____________________________<br/><b>[External Examiner]</b><br/>Date: ____________________", tbl_cell)]
    ]
    cert_tbl = Table(cert_signatures, colWidths=[240, 247])
    cert_tbl.setStyle(TableStyle([
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(cert_tbl)
    story.append(PageBreak())

    # ==================================================================
    # 3. ACKNOWLEDGEMENT
    # ==================================================================
    story.append(Paragraph("3. ACKNOWLEDGEMENT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    ack_1 = (
        "I express my profound gratitude and sincere respect to my project guide and faculty mentor in the "
        "Department of Computer Science & Engineering, K.R. Mangalam University, for their continuous guidance, "
        "constructive criticism, and technical suggestions throughout the duration of this B.Tech DBMS Capstone Project."
    )
    story.append(Paragraph(ack_1, body_style))
    story.append(Spacer(1, 5))

    ack_2 = (
        "I am immensely grateful to the Head of the Department and the academic leadership of the School of "
        "Engineering & Technology, K.R. Mangalam University, for providing the necessary computational infrastructure, "
        "database software tools, and academic environment required to carry out this database research and practical implementation."
    )
    story.append(Paragraph(ack_2, body_style))
    story.append(Spacer(1, 5))

    ack_3 = (
        "I would also like to thank the technical community behind MongoDB and open-source documentation for providing "
        "comprehensive references on document-oriented database design, B-tree query execution plans, and aggregation pipelines. "
        "Finally, I extend my heartfelt thanks to my parents and peers for their constant encouragement and support."
    )
    story.append(Paragraph(ack_3, body_style))
    story.append(Spacer(1, 25))

    ack_sign = [
        [Paragraph("", tbl_cell), Paragraph("<b>Riyansh Sharma</b><br/>Roll Number: 2501730447<br/>B.Tech Computer Science & Engineering<br/>K.R. Mangalam University", tbl_cell)]
    ]
    ack_tbl = Table(ack_sign, colWidths=[260, 227])
    story.append(ack_tbl)
    story.append(PageBreak())

    # ==================================================================
    # 4. ABSTRACT
    # ==================================================================
    story.append(Paragraph("4. ABSTRACT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    abstract_p1 = (
        "Academic institutions generate vast amounts of structured and semi-structured data spanning student profiles, "
        "faculty departmental allocations, multi-tiered course registrations, daily lecture attendances, and semester-end "
        "examination results. Traditional relational database management systems (RDBMS) often suffer from rigid schema constraints, "
        "performance bottlenecks under deep multi-table joins, and severe latency during real-time administrative analytics. "
        "This capstone project presents the architectural design and full implementation of a centralized, document-oriented "
        "database system titled <b>Smart Campus – Academic and Student Performance Management System</b>, developed exclusively "
        "using <b>MongoDB (5.0+)</b>."
    )
    story.append(Paragraph(abstract_p1, body_style))
    story.append(Spacer(1, 5))

    abstract_p2 = (
        "The system architecture employs a hybrid design paradigm that balances sub-document embedding (such as student residential "
        "addresses, guardian emergency contacts, and curriculum syllabus modules) with normalized reference pointers (`ObjectId`) across "
        "ten specialized collections: <i>Departments, Semesters, Users, Faculty, Students, Courses, Enrollments, Attendance, "
        "Examinations,</i> and <i>Marks</i>. Strict data integrity is established through JSON Schema validators (`$jsonSchema`) at "
        "the database engine level, enforcing data type constraints, regular expression patterns, and value bounds without compromising "
        "document flexibility."
    )
    story.append(Paragraph(abstract_p2, body_style))
    story.append(Spacer(1, 5))

    abstract_p3 = (
        "Query optimization is achieved through compound unique indexes and full-text search indexes that conform to the "
        "Equality, Sort, Range (ESR) rule, guaranteeing index scans (`IXSCAN`) and eliminating full collection scans (`COLLSCAN`). "
        "Furthermore, ten complex institutional aggregation pipelines are engineered to provide real-time reporting on attendance "
        "defaulters (< 75%), course-wise grade distributions, semester-wise pass percentages, top-performing rankers, and student-wise "
        "Semester Grade Point Average (SGPA) calculations. The resulting database demonstrates superior write throughput, atomic updates, "
        "and zero-join read operations, providing a robust, scalable foundation for university management."
    )
    story.append(Paragraph(abstract_p3, body_style))
    story.append(Spacer(1, 8))
    story.append(Paragraph("<b>Keywords:</b> MongoDB, NoSQL Database, Aggregation Pipeline, JSON Schema Validation, Compound Indexing, Academic Performance Management, B.Tech Capstone Project.", body_style))
    story.append(PageBreak())

    # ==================================================================
    # 5. INTRODUCTION
    # ==================================================================
    story.append(Paragraph("5. INTRODUCTION", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "Modern colleges and universities operate in dynamic academic environments characterized by rapidly evolving "
        "curricula, multi-disciplinary course options, continuous evaluation models, and rigorous regulatory compliance mandates. "
        "Efficient academic administration requires immediate, concurrent access to diverse student information, ranging from "
        "biographical profiles and semester registration histories to daily attendance records and subject-wise examination scores. "
        "Historically, educational institutions have relied on decentralized spreadsheets, paper documentation, or legacy "
        "relational database management systems (RDBMS) configured with rigid tabular structures.",
        body_style
    ))
    story.append(Paragraph(
        "While relational databases enforce ACID transactions and strict foreign key integrity, they introduce substantial "
        "structural friction when adapting to polymorphic course evaluations, variable faculty credentials, or nested demographic "
        "attributes. Furthermore, administrative dashboards frequently require analytical aggregations across multiple disparate "
        "entities—such as computing student attendance percentages across dozens of classroom sessions while cross-referencing "
        "semester marks and course credits. In relational models, such operations demand multi-table SQL `JOIN` operations that "
        "impose substantial memory and I/O overhead as student enrollment scales into tens of thousands.",
        body_style
    ))
    story.append(Paragraph(
        "To address these operational bottlenecks, document-oriented NoSQL databases—most notably <b>MongoDB</b>—have emerged "
        "as the preferred architecture for large-scale enterprise information management. MongoDB represents data as flexible, "
        "self-describing Binary JSON (BSON) documents. By combining document embedding for tightly coupled sub-entities with "
        "deterministic `ObjectId` references for scalable entity relationships, MongoDB provides high read and write throughput, "
        "horizontal partitioning capability, and rich analytical querying via its native <b>Aggregation Pipeline</b> framework.",
        body_style
    ))
    story.append(Paragraph(
        "This capstone project, titled <b>\"Smart Campus – Academic and Student Performance Management System\"</b>, "
        "establishes a comprehensive, modern database foundation designed to streamline university workflows. It completely replaces "
        "manual paperwork and decentralized tracking with an optimized, secure, and validated MongoDB architecture.",
        body_style
    ))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 6. PROBLEM STATEMENT
    # ==================================================================
    story.append(Paragraph("6. PROBLEM STATEMENT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("Academic institutions face significant administrative challenges stemming from disparate, outdated data management practices. The core problems addressed by this project include:", body_style))
    story.append(Paragraph("<b>1. Data Fragmentation and Redundancy:</b> Student biodata, faculty teaching assignments, daily attendance logs, and examination marks are frequently recorded in isolated departmental spreadsheets or decentralized software modules. This fragmentation leads to contradictory records, duplicate entries, and severe administrative overhead during semester audits.", bullet_style))
    story.append(Paragraph("<b>2. Query Latency and Join Overhead in Relational Systems:</b> Standard academic queries—such as identifying attendance defaulters below 75% or computing semester-wise pass rates—require joining 5 to 7 relational tables (Students, Enrollments, Courses, Attendance, Examinations, Marks, and Departments). As the dataset grows, multi-table joins degrade query performance and cause transaction timeouts.", bullet_style))
    story.append(Paragraph("<b>3. Schema Rigidity:</b> In relational schemas, altering a table to incorporate new evaluation components (such as practical assessments, viva-voce marks, or specialized elective modules) requires running schema alteration commands (`ALTER TABLE`) that can lock database tables and disrupt continuous academic operations.", bullet_style))
    story.append(Paragraph("<b>4. Delayed Performance Analytics:</b> Faculty and administrators lack automated, real-time mechanisms to detect academic defaulters, track students at risk of failure, or rank top-performing scholars. Calculating SGPA/CGPA manually or through batch scripts introduces multi-day reporting delays.", bullet_style))
    story.append(Paragraph("<b>5. Unbounded Document Growth Risks in Naive NoSQL Designs:</b> Naively embedding high-velocity records (such as hundreds of daily attendance logs) inside a single student document causes the document to exceed MongoDB's strict 16MB BSON size limit and severely impairs indexing performance.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 7. OBJECTIVES
    # ==================================================================
    story.append(Paragraph("7. OBJECTIVES", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The primary goal of this DBMS Capstone project is to engineer an enterprise-grade, fully normalized and validated MongoDB database titled <b>SmartCampusDB</b>. The specific engineering objectives are:", body_style))
    story.append(Paragraph("<b>1. Optimized Document Schema Modeling:</b> Design 10 normalized, purpose-built collections that utilize embedded sub-documents for bounded attributes (such as residential addresses and guardian contacts) while implementing referenced `ObjectId` associations for scalable entities (such as enrollments, attendance, and marks).", bullet_style))
    story.append(Paragraph("<b>2. Database-Level Schema Validation:</b> Implement robust JSON Schema definitions (`$jsonSchema`) with strict validation levels and error actions to enforce data types, required attributes, email regex formats, and numeric constraints at the database engine level.", bullet_style))
    story.append(Paragraph("<b>3. Indexing and Query Performance Optimization:</b> Construct single-field, compound unique, and full-text search indexes conforming to the Equality, Sort, Range (ESR) rule to eliminate full collection scans (`COLLSCAN`) and ensure sub-millisecond execution.", bullet_style))
    story.append(Paragraph("<b>4. End-to-End CRUD Operations Implementation:</b> Provide complete, production-tested JavaScript scripts demonstrating document insertion (`insertOne`, `insertMany`), projection-based querying (`find`, `findOne`), atomic updates (`$set`, `$inc`, `$push`), and targeted deletions.", bullet_style))
    story.append(Paragraph("<b>5. Real-Time Academic Reporting via Aggregation Pipelines:</b> Engineer 10 sophisticated MongoDB aggregation pipelines to extract critical institutional metrics, including attendance defaulter identification (< 75%), course-wise mark averages, semester pass percentages, and automated SGPA computation.", bullet_style))
    story.append(Paragraph("<b>6. Comprehensive Academic Documentation:</b> Supply a rigorous, university-level capstone documentation detailing the database architecture, schema definitions, ER mappings, and viva voce preparation guide.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 8. SCOPE OF PROJECT
    # ==================================================================
    story.append(Paragraph("8. SCOPE OF PROJECT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The functional scope of the <b>SmartCampusDB</b> database spans the entire academic lifecycle within a higher education institution:", body_style))
    story.append(Paragraph("<b>• Departmental & Faculty Management:</b> Tracking academic departments, department codes, heads of departments, faculty specializations, designations, and contact channels.", bullet_style))
    story.append(Paragraph("<b>• Student Profile Administration:</b> Comprehensive student management incorporating institutional roll numbers, department affiliations, current semester tracking, embedded residential addresses, and guardian details.", bullet_style))
    story.append(Paragraph("<b>• Course Curriculum Management:</b> Managing catalog codes, course titles, credit allocations, target semester levels, assigned instructors, and embedded syllabus modules.", bullet_style))
    story.append(Paragraph("<b>• Semester Registrations (Enrollments):</b> Bridge collection mapping students to registered courses and semesters with validation against duplicate enrollments.", bullet_style))
    story.append(Paragraph("<b>• Classroom Attendance Tracking:</b> Recording daily attendance sessions with status tracking (Present, Absent, Late, Excused), faculty markers, and automated calculation of attendance percentages.", bullet_style))
    story.append(Paragraph("<b>• Examination Scheduling & Marks Evaluation:</b> Administering internal assessments and end-semester examinations, tracking internal/external marks, calculating total scores, assigning letter grades and grade points, and issuing pass/fail standings.", bullet_style))
    story.append(Paragraph("<b>• Security & Role-Based Access Control:</b> Centralized user authentication mapping user credentials to Admin, Faculty, or Student profiles.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 9. TECHNOLOGY USED
    # ==================================================================
    story.append(Paragraph("9. TECHNOLOGY USED", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The project is engineered exclusively on modern database technologies and administrative tools:", body_style))

    tech_table_data = [
        [Paragraph("Technology Component", tbl_header), Paragraph("Version / Tool", tbl_header), Paragraph("Role in Project Architecture", tbl_header)],
        [Paragraph("<b>Database Engine</b>", tbl_cell_bold), Paragraph("MongoDB Server 5.0+ / 6.0+", tbl_cell), Paragraph("Core document store providing BSON serialization, multi-document ACID transactions, and aggregation pipeline execution.", tbl_cell)],
        [Paragraph("<b>Storage Engine</b>", tbl_cell_bold), Paragraph("WiredTiger", tbl_cell), Paragraph("Default storage engine utilizing lock-free concurrent algorithms, in-memory cache management, and Snappy block compression.", tbl_cell)],
        [Paragraph("<b>Administrative GUI</b>", tbl_cell_bold), Paragraph("MongoDB Compass", tbl_cell), Paragraph("Visual administration tool for interactive schema analysis, index verification, real-time performance inspection, and visual pipeline construction.", tbl_cell)],
        [Paragraph("<b>CLI / Scripting Engine</b>", tbl_cell_bold), Paragraph("MongoDB Shell (mongosh)", tbl_cell), Paragraph("Node.js-based interactive command-line interface for batch execution of schema validation, indexing, and aggregation scripts.", tbl_cell)],
        [Paragraph("<b>Scripting Language</b>", tbl_cell_bold), Paragraph("JavaScript (ES6+)", tbl_cell), Paragraph("Native scripting language used to author database schemas, indexing logic, aggregation queries, and deterministic sample data.", tbl_cell)]
    ]
    tech_table = Table(tech_table_data, colWidths=[110, 115, 262])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_navy),
        ('ALIGN', (0,0), (-1,0), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('GRID', (0,0), (-1,-1), 0.5, border_slate),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('RIGHTPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(tech_table)
    story.append(Spacer(1, 10))

    # ==================================================================
    # 10. DATABASE ARCHITECTURE
    # ==================================================================
    story.append(Paragraph("10. DATABASE ARCHITECTURE", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "The architecture of <b>SmartCampusDB</b> is structured into three distinct operational tiers: the <i>Client Interaction Layer</i>, "
        "the <i>Database Server Engine Layer</i>, and the <i>WiredTiger Storage Engine Layer</i>. This layered model ensures high isolation, "
        "robust concurrency management, and rapid retrieval of academic documents.",
        body_style
    ))
    story.append(Paragraph(
        "<b>1. Client Interaction & Tools Layer:</b> Academic users, administrators, and batch scripts connect to the database through "
        "standard communication channels. MongoDB Compass provides visual query construction, schema visualization, and execution plan profiling. "
        "The MongoDB Shell (`mongosh`) executes automated DDL and aggregation scripts.",
        body_style
    ))
    story.append(Paragraph(
        "<b>2. MongoDB Database Server Engine (`mongod`):</b> The server engine receives incoming operations, authenticates user privileges "
        "via role-based access control (RBAC), and routes queries to the Query Parser. The BSON Parser converts incoming commands, while the "
        "Cost-Based Optimizer checks available B-tree indexes to formulate the most efficient query plan (`IXSCAN`). The Aggregation Engine "
        "processes multi-stage analytical pipelines in memory. Concurrently, the Document Validation Engine enforces JSON Schema rules before "
        "any write operation is committed.",
        body_style
    ))
    story.append(Paragraph(
        "<b>3. WiredTiger Storage Engine Layer:</b> WiredTiger manages physical data persistence on disk. It maintains an In-Memory Cache "
        "(utilizing a Least Recently Used eviction policy) to serve read and write requests directly from RAM. Writes are recorded to an append-only "
        "Write-Ahead Log (WAL / Journal) to guarantee durability and crash recovery, before being flushed to `.wt` disk files using Snappy compression.",
        body_style
    ))
    story.append(Spacer(1, 6))

    if os.path.exists("figures/fig1_architecture.png"):
        img_arch = Image("figures/fig1_architecture.png", width=460, height=270)
        story.append(KeepTogether([img_arch, Paragraph("Figure 10.1: SmartCampusDB - Multi-Tier MongoDB Database System Architecture", caption_style)]))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 11. DATABASE DESIGN
    # ==================================================================
    story.append(Paragraph("11. DATABASE DESIGN", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "The database design of <b>SmartCampusDB</b> models all key university entities and their operational relationships. "
        "Unlike relational systems that enforce normalization purely through foreign keys, MongoDB allows a hybrid model: "
        "entities that exhibit a bounded 1:1 or 1:few relationship are modeled as <b>Embedded Sub-documents</b>, while entities that exhibit "
        "1:Many, Many:Many, or unbounded lifecycles are modeled as <b>Referenced Collections</b> connected via 24-character hexadecimal `ObjectId` pointers.",
        body_style
    ))
    story.append(Spacer(1, 6))

    if os.path.exists("figures/fig2_er_model.png"):
        img_er = Image("figures/fig2_er_model.png", width=465, height=310)
        story.append(KeepTogether([img_er, Paragraph("Figure 11.1: SmartCampusDB - Entity-Relationship & Document Association Model", caption_style)]))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 12. EXPLANATION OF ALL 10 MONGODB COLLECTIONS
    # ==================================================================
    story.append(Paragraph("12. EXPLANATION OF ALL 10 MONGODB COLLECTIONS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The database schema comprises ten normalized collections. Below is the detailed architectural specification of each collection:", body_style))

    collections_specs = [
        ("12.1 Collection: Departments", "Stores academic branches and departments within the university. Serves as the primary parent entity for faculty, courses, and student enrollments.", [
            ["_id", "ObjectId", "Primary Key", "Unique system-generated identifier for the department."],
            ["departmentCode", "string", "Unique Index, Not Null", "Short institutional code (e.g., 'CSE', 'ECE', 'ME', 'IT')."],
            ["departmentName", "string", "Not Null", "Full official academic title of the department."],
            ["hodName", "string", "Optional", "Name of the presiding Head of Department."],
            ["establishedYear", "int", "Range (1950-2030)", "Four-digit calendar year when the department was founded."],
            ["contactEmail", "string", "Email Regex Pattern", "Official administrative email address of the department."]
        ]),
        ("12.2 Collection: Semesters", "Defines academic terms, session spans, and active registration windows across university programs.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the semester term."],
            ["semesterName", "string", "Not Null", "Descriptive academic label (e.g., 'Semester 5 (Fall 2024)')."],
            ["semesterNumber", "int", "Range (1 to 8)", "Ordinal number of the semester in the 4-year degree."],
            ["academicYear", "string", "Compound Unique", "Calendar academic session (e.g., '2024-2025')."],
            ["isActive", "bool", "Boolean Flag", "Indicates if the semester is currently ongoing for registrations."],
            ["startDate / endDate", "date", "Date Range", "Official term commencement and completion dates."]
        ]),
        ("12.3 Collection: Users", "Central authentication collection enforcing Role-Based Access Control (RBAC) across Admin, Faculty, and Student tiers.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the user account."],
            ["username", "string", "Unique Index, Not Null", "Unique alphanumeric login username."],
            ["email", "string", "Unique Index, Regex", "Institutional email address for system authentication."],
            ["passwordHash", "string", "Bcrypt Hash", "Secure one-way cryptographic hash of user password."],
            ["role", "string", "Enum: Admin/Faculty/Student", "Authorization level governing dashboard accessibility."],
            ["status", "string", "Enum: Active/Inactive", "Account state flag for access restriction."],
            ["profileRef", "ObjectId", "Nullable Reference", "Polymorphic reference linking to a Student or Faculty document."]
        ]),
        ("12.4 Collection: Faculty", "Maintains academic instructor profiles, designations, teaching specializations, and departmental affiliations.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the faculty member."],
            ["userId", "ObjectId", "FK -> Users._id", "One-to-one reference linking faculty to their login account."],
            ["facultyCode", "string", "Unique Index, Not Null", "Institutional employee identifier (e.g., 'FAC101')."],
            ["firstName / lastName", "string", "Text Indexed", "Legal first and last names of the faculty member."],
            ["email / phone", "string", "Unique, Validated", "Official institutional contact email and phone number."],
            ["departmentId", "ObjectId", "FK -> Departments._id", "Foreign reference pointing to parent academic department."],
            ["designation", "string", "Enum: Prof/Assoc/Asst", "Official academic title and ranking."],
            ["specialization", "array[string]", "Text Indexed", "List of subject domain specializations."],
            ["experienceYears", "int", "Numeric Metric", "Cumulative years of professional academic experience."]
        ]),
        ("12.5 Collection: Students", "The central entity representing enrolled scholars. Features embedded residential addresses and guardian contacts.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the student document."],
            ["userId", "ObjectId", "FK -> Users._id", "One-to-one link to student user account."],
            ["studentRoll", "string", "Unique Index, Not Null", "Permanent institutional roll number (e.g., 'STU2022001')."],
            ["firstName / lastName", "string", "Text Indexed", "Full name of the student."],
            ["email / phone", "string", "Unique, Validated", "Contact email and mobile number."],
            ["departmentId", "ObjectId", "FK -> Departments._id", "Reference to the enrolled engineering branch."],
            ["currentSemesterId", "ObjectId", "FK -> Semesters._id", "Reference to the current active semester."],
            ["enrollmentYear", "int", "Range (2000-2035)", "Calendar year of admission into the university."],
            ["gender", "string", "Enum: Male/Female/Other", "Demographic categorization."],
            ["address", "object (Embedded)", "Bounded Sub-document", "Embedded object containing street, city, state, and pincode."],
            ["guardian", "object (Embedded)", "Bounded Sub-document", "Embedded object containing guardianName, relation, and phone."]
        ]),
        ("12.6 Collection: Courses", "Curriculum course catalog detailing course codes, credit weightings, assigned instructors, and syllabus units.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the course."],
            ["courseCode", "string", "Unique Index, Not Null", "Curriculum catalog code (e.g., 'CS501')."],
            ["courseName", "string", "Text Indexed, Not Null", "Full descriptive title of the academic course."],
            ["credits", "int", "Range (1 to 8)", "Academic credit units used in weighted SGPA computation."],
            ["departmentId", "ObjectId", "FK -> Departments._id", "Department offering the course."],
            ["facultyId", "ObjectId", "FK -> Faculty._id", "Primary faculty member assigned as course instructor."],
            ["semesterNumber", "int", "Range (1 to 8)", "Target academic term level."],
            ["syllabusModules", "array[string]", "Embedded Array", "List of string topics comprising the curriculum units."]
        ]),
        ("12.7 Collection: Enrollments", "Many-to-Many bridge collection establishing course registration links between students, courses, and terms.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the enrollment record."],
            ["studentId", "ObjectId", "FK -> Students._id", "Reference to the enrolled student."],
            ["courseId", "ObjectId", "FK -> Courses._id", "Reference to the registered course."],
            ["semesterId", "ObjectId", "FK -> Semesters._id", "Reference to the semester term."],
            ["enrollmentDate", "date", "Timestamp", "Date when course registration was approved."],
            ["status", "string", "Enum: Enrolled/Comp/Drop", "Registration lifecycle status."]
        ]),
        ("12.8 Collection: Attendance", "High-velocity collection recording daily classroom participation across students, courses, and dates.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the attendance log."],
            ["studentId", "ObjectId", "FK -> Students._id", "Reference to the student whose attendance is recorded."],
            ["courseId", "ObjectId", "FK -> Courses._id", "Reference to the course lecture."],
            ["attendanceDate", "date", "Compound Unique", "Calendar date of the lecture session."],
            ["status", "string", "Enum: Present/Absent/Late", "Attendance status determination."],
            ["markedByFacultyId", "ObjectId", "FK -> Faculty._id", "Faculty member who verified and logged the attendance."]
        ]),
        ("12.9 Collection: Examinations", "Academic assessment schedules defining examination types, date spans, and maximum internal/external marks.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the exam."],
            ["examName", "string", "Not Null", "Examination title (e.g., 'Mid-Term Exam Fall 2024')."],
            ["examType", "string", "Enum: Mid-Term/Final/etc", "Category of formal academic assessment."],
            ["courseId", "ObjectId", "FK -> Courses._id", "Target course evaluated."],
            ["semesterId", "ObjectId", "FK -> Semesters._id", "Academic semester of the exam."],
            ["maxInternalMarks", "double", "Default: 40.0", "Maximum allocated internal continuous assessment score."],
            ["maxExternalMarks", "double", "Default: 60.0", "Maximum allocated end-semester written score."],
            ["totalMaxMarks", "double", "Default: 100.0", "Total possible score across all assessment components."]
        ]),
        ("12.10 Collection: Marks", "Evaluation records capturing student scores, letter grades, calculated grade points, and pass/fail statuses.", [
            ["_id", "ObjectId", "Primary Key", "Unique identifier for the marks document."],
            ["examId", "ObjectId", "FK -> Examinations._id", "Reference to the specific examination."],
            ["studentId", "ObjectId", "FK -> Students._id", "Reference to the evaluated student."],
            ["courseId", "ObjectId", "FK -> Courses._id", "Reference to the subject course."],
            ["internalMarks", "double", "Range (0 to 40)", "Internal continuous assessment marks obtained."],
            ["externalMarks", "double", "Range (0 to 60)", "End-semester external written examination marks."],
            ["totalMarks", "double", "Sum (Int + Ext)", "Total composite marks out of 100."],
            ["grade", "string", "Enum: O/A+/A/B+/B/C/F/AB", "Standard 10-point scale letter grade."],
            ["gradePoint", "double", "Range (0.0 to 10.0)", "Numeric grade point used in SGPA calculations."],
            ["status", "string", "Enum: Pass/Fail/Absent", "Final academic standing determination."]
        ])
    ]

    for title, desc, rows in collections_specs:
        story.append(Paragraph(title, h2_style))
        story.append(Paragraph(desc, body_style))
        story.append(build_schema_table(["Field Name", "BSON Type", "Constraints", "Description"], rows))
        story.append(Spacer(1, 6))

    story.append(Spacer(1, 10))

    # ==================================================================
    # 13. DATABASE RELATIONSHIPS
    # ==================================================================
    story.append(Paragraph("13. DATABASE RELATIONSHIPS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "In document-oriented modeling, selecting between <b>Embedding</b> and <b>Referencing</b> dictates performance, storage efficiency, "
        "and data integrity. Below is the technical rationale governing relational associations in <b>SmartCampusDB</b>:",
        body_style
    ))

    rel_table_data = [
        [Paragraph("Associated Entities", tbl_header), Paragraph("Cardinality", tbl_header), Paragraph("Implementation Pattern", tbl_header), Paragraph("Architectural Rationale", tbl_header)],
        [Paragraph("Student $\\rightarrow$ Address", tbl_cell_bold), Paragraph("1 : 1", tbl_cell), Paragraph("Embedded Document", tbl_cell), Paragraph("Bounded entity. Addresses are always retrieved with the student profile and never queried in isolation.", tbl_cell)],
        [Paragraph("Student $\\rightarrow$ Guardian", tbl_cell_bold), Paragraph("1 : 1", tbl_cell), Paragraph("Embedded Document", tbl_cell), Paragraph("Bounded entity. Guardian details are accessed during student profiling and emergency contacts.", tbl_cell)],
        [Paragraph("Course $\\rightarrow$ Syllabus", tbl_cell_bold), Paragraph("1 : N (Bounded)", tbl_cell), Paragraph("Embedded Array", tbl_cell), Paragraph("A course syllabus consists of 4 to 6 discrete modules. Array embedding avoids separate collection lookups.", tbl_cell)],
        [Paragraph("Department $\\rightarrow$ Students", tbl_cell_bold), Paragraph("1 : N (Large)", tbl_cell), Paragraph("Referenced (`departmentId`)", tbl_cell), Paragraph("A department holds thousands of students. Embedding would cause student arrays to exceed 16MB.", tbl_cell)],
        [Paragraph("Department $\\rightarrow$ Faculty", tbl_cell_bold), Paragraph("1 : N", tbl_cell), Paragraph("Referenced (`departmentId`)", tbl_cell), Paragraph("Faculty maintain independent lifecycle, credentials, and teaching assignments.", tbl_cell)],
        [Paragraph("Faculty $\\rightarrow$ Courses", tbl_cell_bold), Paragraph("1 : N", tbl_cell), Paragraph("Referenced (`facultyId`)", tbl_cell), Paragraph("Allows courses to be reassigned to different instructors without rewriting historical course data.", tbl_cell)],
        [Paragraph("Student $\\leftrightarrow$ Course", tbl_cell_bold), Paragraph("N : M", tbl_cell), Paragraph("Bridge Collection (`Enrollments`)", tbl_cell), Paragraph("Normalizes registration lifecycle, tracking semester context, status, and enrollment timestamps.", tbl_cell)],
        [Paragraph("Student $\\rightarrow$ Attendance", tbl_cell_bold), Paragraph("1 : N (Unbounded)", tbl_cell), Paragraph("Referenced Collection", tbl_cell), Paragraph("A student accrues hundreds of attendance records over four years. Separate collection prevents document bloat.", tbl_cell)],
        [Paragraph("Exam $\\leftrightarrow$ Student", tbl_cell_bold), Paragraph("N : M", tbl_cell), Paragraph("Bridge Collection (`Marks`)", tbl_cell), Paragraph("Captures student examination scores, grade points, and remarks per subject and examination term.", tbl_cell)]
    ]
    rel_table = Table(rel_table_data, colWidths=[110, 60, 110, 207])
    rel_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_navy),
        ('GRID', (0,0), (-1,-1), 0.5, border_slate),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(rel_table)
    story.append(Spacer(1, 10))

    # ==================================================================
    # 14. SCHEMA VALIDATION
    # ==================================================================
    story.append(Paragraph("14. SCHEMA VALIDATION", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "To ensure complete data integrity without relying on an application-level ORM, <b>SmartCampusDB</b> enforces "
        "MongoDB's native <b>JSON Schema Validation</b> at the database engine level. Every collection is initialized using "
        "`db.createCollection()` with a `$jsonSchema` document specifying strict BSON types, required fields, and value bounds.",
        body_style
    ))
    story.append(Paragraph("<b>Implementation Rules:</b>", h3_style))
    story.append(Paragraph("• <b>validationLevel: 'strict':</b> Applies validation rules to all document inserts and updates.", bullet_style))
    story.append(Paragraph("• <b>validationAction: 'error':</b> Rejects any document violating the schema and aborts the write operation.", bullet_style))
    story.append(Paragraph("• <b>Regex Constraints:</b> Validates email patterns across Students, Faculty, and Users collections.", bullet_style))
    story.append(Spacer(1, 4))

    schema_sample = """db.createCollection("Students", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["studentRoll", "firstName", "lastName", "email", "departmentId", "currentSemesterId", "enrollmentYear", "gender"],
      properties: {
        _id: { bsonType: "objectId" },
        studentRoll: { bsonType: "string" }, firstName: { bsonType: "string" }, lastName: { bsonType: "string" },
        email: { bsonType: "string", pattern: "^.+@.+\\\\..+$" }, departmentId: { bsonType: "objectId" },
        currentSemesterId: { bsonType: "objectId" }, enrollmentYear: { bsonType: "int", minimum: 2000, maximum: 2035 },
        gender: { enum: ["Male", "Female", "Other"] },
        address: { bsonType: "object", properties: { street: { bsonType: "string" }, city: { bsonType: "string" }, state: { bsonType: "string" }, pincode: { bsonType: "string" } } },
        guardian: { bsonType: "object", properties: { guardianName: { bsonType: "string" }, relation: { bsonType: "string" }, phone: { bsonType: "string" } } }
      }
    }
  }, validationLevel: "strict", validationAction: "error"
});"""
    story.append(code_box(schema_sample))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 15. INDEXING
    # ==================================================================
    story.append(Paragraph("15. INDEXING", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "Without indexes, MongoDB must perform a full collection scan (`COLLSCAN`) through every document on disk. "
        "In <b>SmartCampusDB</b>, 24 specialized B-Tree indexes are created across the 10 collections to ensure all "
        "administrative queries execute as index scans (`IXSCAN`).",
        body_style
    ))
    story.append(Paragraph("<b>1. Unique Indexes:</b> Enforces uniqueness on candidate keys such as `studentRoll`, `facultyCode`, `courseCode`, and `email`.", bullet_style))
    story.append(Paragraph("<b>2. Compound Unique Indexes:</b> Enforces business constraints across multiple keys:", bullet_style))
    story.append(Paragraph("&nbsp;&nbsp;&nbsp;&nbsp;• `Attendance`: `{ studentId: 1, courseId: 1, attendanceDate: 1 }` (Prevents duplicate daily attendance logs).", bullet_style))
    story.append(Paragraph("&nbsp;&nbsp;&nbsp;&nbsp;• `Enrollments`: `{ studentId: 1, courseId: 1, semesterId: 1 }` (Prevents duplicate term registrations).", bullet_style))
    story.append(Paragraph("&nbsp;&nbsp;&nbsp;&nbsp;• `Marks`: `{ examId: 1, studentId: 1 }` (Guarantees one mark record per student per exam).", bullet_style))
    story.append(Paragraph("<b>3. Compound Filter Indexes (ESR Rule):</b> Aligns with the Equality, Sort, Range rule (`{ departmentId: 1, currentSemesterId: 1 }` on `Students`).", bullet_style))
    story.append(Paragraph("<b>4. Text Indexes:</b> Full-text keyword search indexes on `Faculty` (`{ firstName: 'text', lastName: 'text', specialization: 'text' }`) and `Courses`.", bullet_style))
    story.append(Spacer(1, 4))

    idx_code = """// Compound unique constraint on Attendance
db.Attendance.createIndex({ studentId: 1, courseId: 1, attendanceDate: 1 }, { unique: true, name: "idx_unique_attendance_daily" });

// Compound filtering index on Students
db.Students.createIndex({ departmentId: 1, currentSemesterId: 1 }, { name: "idx_student_dept_sem" });

// Text search index on Faculty
db.Faculty.createIndex({ firstName: "text", lastName: "text", specialization: "text" }, { name: "idx_text_faculty_search" });"""
    story.append(code_box(idx_code))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 16. CRUD OPERATIONS
    # ==================================================================
    story.append(Paragraph("16. CRUD OPERATIONS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("Standard administrative workflows are implemented using MongoDB's CRUD API:", body_style))

    crud_snippets = [
        ("16.1 Create: insertOne & insertMany", """// Single insert: Registering an elective course
db.Courses.insertOne({
  courseCode: "AI501", courseName: "Applied Artificial Intelligence", credits: NumberInt(3),
  departmentId: ObjectId("65a000000000000000000101"), facultyId: ObjectId("65a000000000000000000301"),
  semesterNumber: NumberInt(5), syllabusModules: ["Search Heuristics", "Deep Learning"], createdAt: new Date()
});"""),
        ("16.2 Read: find & findOne with Projection and Sorting", """// Read student profile excluding internal identifiers
db.Students.findOne({ studentRoll: "STU2022001" }, { firstName: 1, lastName: 1, email: 1, "address.city": 1, _id: 0 });

// Sorted retrieval of high-credit courses (Credits >= 4)
db.Courses.find({ credits: { $gte: 4 } }, { courseCode: 1, courseName: 1, credits: 1, _id: 0 }).sort({ credits: -1 });"""),
        ("16.3 Update: updateOne & updateMany with Atomic Operators", """// In-place atomic update of student contact and city
db.Students.updateOne({ studentRoll: "STU2022001" }, { $set: { phone: "+91 9999988888", "address.city": "Greater Noida" } });

// Appending an advanced syllabus module using $push
db.Courses.updateOne({ courseCode: "CS501" }, { $push: { syllabusModules: "Sharding & Replica Set Topologies" } });

// Incrementing faculty experience using $inc
db.Faculty.updateOne({ facultyCode: "FAC101" }, { $inc: { experienceYears: NumberInt(1) } });"""),
        ("16.4 Delete: deleteOne & deleteMany", """// Removing a discontinued elective course
db.Courses.deleteOne({ courseCode: "CY501" });

// Cleanup of unassigned temporary test records
db.Courses.deleteMany({ courseCode: { $regex: "^TEST" } });""")
    ]

    for ctitle, ccode in crud_snippets:
        story.append(Paragraph(ctitle, h2_style))
        story.append(code_box(ccode))
        story.append(Spacer(1, 4))

    story.append(Spacer(1, 10))

    # ==================================================================
    # 17. MONGODB QUERY OPERATORS
    # ==================================================================
    story.append(Paragraph("17. MONGODB QUERY OPERATORS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("MongoDB provides expressive operators to formulate complex filtering and logical conditions:", body_style))

    qop_table_data = [
        [Paragraph("Category", tbl_header), Paragraph("Operator", tbl_header), Paragraph("Functional Purpose", tbl_header), Paragraph("Academic Example Query", tbl_header)],
        [Paragraph("<b>Comparison</b>", tbl_cell_bold), Paragraph("<code>$gt, $gte, $lt, $lte</code>", tbl_cell_code), Paragraph("Value range evaluation", tbl_cell), Paragraph("<code>db.Marks.find({ totalMarks: { $gte: 75 } })</code>", tbl_cell_code)],
        [Paragraph("<b>Comparison</b>", tbl_cell_bold), Paragraph("<code>$in, $nin</code>", tbl_cell_code), Paragraph("Set membership matching", tbl_cell), Paragraph("<code>db.Students.find({ 'address.city': { $in: ['Bangalore', 'Noida'] } })</code>", tbl_cell_code)],
        [Paragraph("<b>Logical</b>", tbl_cell_bold), Paragraph("<code>$and, $or, $not</code>", tbl_cell_code), Paragraph("Compound logical evaluation", tbl_cell), Paragraph("<code>db.Courses.find({ $or: [{ credits: 4 }, { semesterNumber: 5 }] })</code>", tbl_cell_code)],
        [Paragraph("<b>Element</b>", tbl_cell_bold), Paragraph("<code>$exists, $type</code>", tbl_cell_code), Paragraph("Field presence / BSON type check", tbl_cell), Paragraph("<code>db.Users.find({ profileRef: { $exists: true } })</code>", tbl_cell_code)],
        [Paragraph("<b>Evaluation</b>", tbl_cell_bold), Paragraph("<code>$regex</code>", tbl_cell_code), Paragraph("Regular expression search", tbl_cell), Paragraph("<code>db.Faculty.find({ email: { $regex: '@smartcampus\\\\.edu$' } })</code>", tbl_cell_code)],
        [Paragraph("<b>Evaluation</b>", tbl_cell_bold), Paragraph("<code>$text, $search</code>", tbl_cell_code), Paragraph("B-tree text index retrieval", tbl_cell), Paragraph("<code>db.Faculty.find({ $text: { $search: 'Database Cloud' } })</code>", tbl_cell_code)],
        [Paragraph("<b>Update</b>", tbl_cell_bold), Paragraph("<code>$set, $inc, $push</code>", tbl_cell_code), Paragraph("In-place atomic field alteration", tbl_cell), Paragraph("<code>db.Faculty.updateOne({ facultyCode: 'FAC101' }, { $inc: { experienceYears: 1 } })</code>", tbl_cell_code)]
    ]
    qop_table = Table(qop_table_data, colWidths=[80, 105, 125, 177])
    qop_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_navy),
        ('GRID', (0,0), (-1,-1), 0.5, border_slate),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(qop_table)
    story.append(Spacer(1, 10))

    # ==================================================================
    # 18. EXPLANATION OF ALL 10 AGGREGATION QUERIES
    # ==================================================================
    story.append(Paragraph("18. EXPLANATION OF ALL 10 AGGREGATION QUERIES", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "MongoDB's <b>Aggregation Pipeline</b> processes documents through multi-stage data transformations. "
        "All ten core administrative reports required for university governance have been authored and verified:",
        body_style
    ))

    queries = [
        (
            "18.1 Query 1: List of All Students in a Particular Department (CSE)",
            "Filters students belonging to the Computer Science & Engineering department, joins department metadata and current semester details, and projects a clean institutional roster.",
            """db.Students.aggregate([
  { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  { $match: { "dept.departmentCode": "CSE" } },
  { $lookup: { from: "Semesters", localField: "currentSemesterId", foreignField: "_id", as: "sem" } },
  { $unwind: "$sem" },
  {
    $project: {
      _id: 0, studentRoll: 1, fullName: { $concat: ["$firstName", " ", "$lastName"] },
      email: 1, department: "$dept.departmentName", currentSemester: "$sem.semesterName", city: "$address.city"
    }
  },
  { $sort: { studentRoll: 1 } }
]);""",
            """[
  { "studentRoll": "STU2022001", "fullName": "Aarav Sharma", "email": "aarav.s@student.edu", "department": "Computer Science and Engineering", "currentSemester": "Semester 5 (Fall 2024)", "city": "Noida" },
  { "studentRoll": "STU2022002", "fullName": "Diya Kapoor", "email": "diya.k@student.edu", "department": "Computer Science and Engineering", "currentSemester": "Semester 5 (Fall 2024)", "city": "Bangalore" }
]"""
        ),
        (
            "18.2 Query 2: Students with Attendance Below 75% (Defaulters List)",
            "Groups daily attendance records by student and course, calculates total sessions held versus sessions attended (counting Present and Late marks), computes attendance percentage, and filters defaulters falling below the 75% threshold.",
            """db.Attendance.aggregate([
  {
    $group: {
      _id: { studentId: "$studentId", courseId: "$courseId" },
      totalSessionsHeld: { $sum: 1 },
      sessionsAttended: { $sum: { $cond: [{ $in: ["$status", ["Present", "Late"]] }, 1, 0] } }
    }
  },
  {
    $project: {
      studentId: "$_id.studentId", courseId: "$_id.courseId", totalSessionsHeld: 1, sessionsAttended: 1,
      attendancePercentage: { $round: [{ $multiply: [{ $divide: ["$sessionsAttended", "$totalSessionsHeld"] }, 100] }, 2] }
    }
  },
  { $match: { attendancePercentage: { $lt: 75.0 } } },
  { $lookup: { from: "Students", localField: "studentId", foreignField: "_id", as: "student" } },
  { $unwind: "$student" },
  { $lookup: { from: "Courses", localField: "courseId", foreignField: "_id", as: "course" } },
  { $unwind: "$course" },
  {
    $project: {
      _id: 0, studentRoll: "$student.studentRoll",
      studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
      courseCode: "$course.courseCode", courseName: "$course.courseName",
      totalSessionsHeld: 1, sessionsAttended: 1, attendancePercentage: 1, status: { $literal: "Defaulter (<75%)" }
    }
  },
  { $sort: { attendancePercentage: 1 } }
]);""",
            """[
  { "studentRoll": "STU2022003", "studentName": "Rohan Gupta", "courseCode": "CS501", "totalSessionsHeld": 10, "sessionsAttended": 3, "attendancePercentage": 30.0, "status": "Defaulter (<75%)" },
  { "studentRoll": "STU2022011", "studentName": "Ishaan Malhotra", "courseCode": "CS501", "totalSessionsHeld": 10, "sessionsAttended": 4, "attendancePercentage": 40.0, "status": "Defaulter (<75%)" }
]"""
        ),
        (
            "18.3 Query 3: Top 10 Students Based on Marks and Calculated CGPA",
            "Aggregates student marks, verifies zero backlogs (`failedCount: 0`), computes average percentage and calculated CGPA, sorts descending, and limits to the top 10 academic scholars.",
            """db.Marks.aggregate([
  {
    $group: {
      _id: "$studentId", evaluatedPapers: { $sum: 1 }, grandTotalMarks: { $sum: "$totalMarks" },
      averagePercentage: { $round: [{ $avg: "$totalMarks" }, 2] }, calculatedCGPA: { $round: [{ $avg: "$gradePoint" }, 2] },
      failedCount: { $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] } }
    }
  },
  { $match: { failedCount: 0 } },
  { $lookup: { from: "Students", localField: "_id", foreignField: "_id", as: "student" } },
  { $unwind: "$student" },
  { $lookup: { from: "Departments", localField: "student.departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  {
    $project: {
      _id: 0, studentRoll: "$student.studentRoll",
      studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
      department: "$dept.departmentCode", grandTotalMarks: 1, averagePercentage: 1,
      calculatedCGPA: 1, academicStanding: { $literal: "Honors Candidate" }
    }
  },
  { $sort: { calculatedCGPA: -1, grandTotalMarks: -1 } },
  { $limit: 10 }
]);""",
            """[
  { "studentRoll": "STU2022002", "studentName": "Diya Kapoor", "department": "CSE", "grandTotalMarks": 283.0, "averagePercentage": 94.33, "calculatedCGPA": 10.0, "academicStanding": "Honors Candidate" },
  { "studentRoll": "STU2022001", "studentName": "Aarav Sharma", "department": "CSE", "grandTotalMarks": 270.0, "averagePercentage": 90.0, "calculatedCGPA": 9.67, "academicStanding": "Honors Candidate" }
]"""
        ),
        (
            "18.4 Query 4: Average, Highest, and Lowest Marks in Each Course",
            "Groups examination marks by course identifier, computes internal, external, and total averages, and determines the highest and lowest scores.",
            """db.Marks.aggregate([
  {
    $group: {
      _id: "$courseId", studentsEvaluated: { $sum: 1 },
      avgInternalMarks: { $round: [{ $avg: "$internalMarks" }, 2] },
      avgExternalMarks: { $round: [{ $avg: "$externalMarks" }, 2] },
      avgTotalMarks: { $round: [{ $avg: "$totalMarks" }, 2] },
      highestScore: { $max: "$totalMarks" }, lowestScore: { $min: "$totalMarks" }
    }
  },
  { $lookup: { from: "Courses", localField: "_id", foreignField: "_id", as: "course" } },
  { $unwind: "$course" },
  { $lookup: { from: "Departments", localField: "course.departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  {
    $project: {
      _id: 0, courseCode: "$course.courseCode", courseName: "$course.courseName", credits: "$course.credits",
      department: "$dept.departmentCode", studentsEvaluated: 1, avgTotalMarks: 1, highestScore: 1, lowestScore: 1
    }
  },
  { $sort: { avgTotalMarks: -1 } }
]);""",
            """[
  { "courseCode": "CS504", "courseName": "Web Technologies & Modern Frameworks", "credits": 3, "department": "CSE", "studentsEvaluated": 4, "avgTotalMarks": 77.0, "highestScore": 95.0, "lowestScore": 42.0 },
  { "courseCode": "CS501", "courseName": "Database Management Systems", "credits": 4, "department": "CSE", "studentsEvaluated": 5, "avgTotalMarks": 76.2, "highestScore": 96.0, "lowestScore": 32.0 }
]"""
        ),
        (
            "18.5 Query 5: Semester-Wise Pass Percentage",
            "Correlates examinations with semesters, aggregates total evaluated papers against passed and failed counts, and calculates institutional pass rates.",
            """db.Marks.aggregate([
  { $lookup: { from: "Examinations", localField: "examId", foreignField: "_id", as: "exam" } },
  { $unwind: "$exam" },
  {
    $group: {
      _id: "$exam.semesterId", totalEvaluations: { $sum: 1 },
      passedEvaluations: { $sum: { $cond: [{ $eq: ["$status", "Pass"] }, 1, 0] } },
      failedEvaluations: { $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] } }
    }
  },
  { $lookup: { from: "Semesters", localField: "_id", foreignField: "_id", as: "semester" } },
  { $unwind: "$semester" },
  {
    $project: {
      _id: 0, semesterName: "$semester.semesterName", academicYear: "$semester.academicYear",
      totalEvaluations: 1, passedEvaluations: 1, failedEvaluations: 1,
      passPercentage: { $round: [{ $multiply: [{ $divide: ["$passedEvaluations", "$totalEvaluations"] }, 100] }, 2] }
    }
  },
  { $sort: { semesterName: 1 } }
]);""",
            """[
  { "semesterName": "Semester 5 (Fall 2024)", "academicYear": "2024-2025", "totalEvaluations": 15, "passedEvaluations": 13, "failedEvaluations": 2, "passPercentage": 86.67 }
]"""
        ),
        (
            "18.6 Query 6: Students Who Failed in Any Subject (Defaulters / Remedial List)",
            "Filters marks with `status: 'Fail'` or `grade: 'F'`, joins student and course documents, and provides an actionable remediation list for mentoring.",
            """db.Marks.aggregate([
  { $match: { $or: [{ status: "Fail" }, { grade: "F" }, { grade: "AB" }] } },
  { $lookup: { from: "Students", localField: "studentId", foreignField: "_id", as: "student" } },
  { $unwind: "$student" },
  { $lookup: { from: "Courses", localField: "courseId", foreignField: "_id", as: "course" } },
  { $unwind: "$course" },
  { $lookup: { from: "Examinations", localField: "examId", foreignField: "_id", as: "exam" } },
  { $unwind: "$exam" },
  {
    $project: {
      _id: 0, studentRoll: "$student.studentRoll",
      studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
      courseCode: "$course.courseCode", courseName: "$course.courseName",
      internalMarks: 1, externalMarks: 1, totalMarks: 1, grade: 1, comments: 1
    }
  },
  { $sort: { studentRoll: 1, courseCode: 1 } }
]);""",
            """[
  { "studentRoll": "STU2022003", "studentName": "Rohan Gupta", "courseCode": "CS501", "courseName": "Database Management Systems", "internalMarks": 14.0, "externalMarks": 18.0, "totalMarks": 32.0, "grade": "F", "comments": "External marks below passing threshold" },
  { "studentRoll": "STU2022003", "studentName": "Rohan Gupta", "courseCode": "CS502", "courseName": "Computer Networks", "internalMarks": 18.0, "externalMarks": 20.0, "totalMarks": 38.0, "grade": "F", "comments": "Failed in packet routing" }
]"""
        ),
        (
            "18.7 Query 7: Faculty-Wise Assigned Courses",
            "Joins faculty with courses assigned to their `facultyId`, shapes course details using `$map`, and outputs instructor teaching workloads.",
            """db.Faculty.aggregate([
  { $lookup: { from: "Courses", localField: "_id", foreignField: "facultyId", as: "assignedCourses" } },
  { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  {
    $project: {
      _id: 0, facultyCode: 1, facultyName: { $concat: ["$firstName", " ", "$lastName"] },
      email: 1, designation: 1, department: "$dept.departmentName", totalAssignedCourses: { $size: "$assignedCourses" },
      courses: {
        $map: {
          input: "$assignedCourses", as: "c",
          in: { courseCode: "$$c.courseCode", courseName: "$$c.courseName", credits: "$$c.credits" }
        }
      }
    }
  },
  { $sort: { totalAssignedCourses: -1, facultyCode: 1 } }
]);""",
            """[
  { "facultyCode": "FAC101", "facultyName": "Anand Sharma", "email": "asharma@smartcampus.edu", "designation": "Professor", "department": "Computer Science and Engineering", "totalAssignedCourses": 2, "courses": [{ "courseCode": "CS501", "courseName": "Database Management Systems", "credits": 4 }, { "courseCode": "CS504", "courseName": "Web Technologies", "credits": 3 }] }
]"""
        ),
        (
            "18.8 Query 8: Course-Wise Student Enrollment Count",
            "Inspects all active courses, joins enrollment records, and reports total student registrations per course to evaluate class capacities.",
            """db.Courses.aggregate([
  { $lookup: { from: "Enrollments", localField: "_id", foreignField: "courseId", as: "enrollments" } },
  { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  { $lookup: { from: "Faculty", localField: "facultyId", foreignField: "_id", as: "instructor" } },
  { $unwind: "$instructor" },
  {
    $project: {
      _id: 0, courseCode: 1, courseName: 1, credits: 1, department: "$dept.departmentCode",
      instructorName: { $concat: ["$instructor.firstName", " ", "$instructor.lastName"] },
      totalEnrolledStudents: { $size: "$enrollments" }
    }
  },
  { $sort: { totalEnrolledStudents: -1, courseCode: 1 } }
]);""",
            """[
  { "courseCode": "CS501", "courseName": "Database Management Systems", "credits": 4, "department": "CSE", "instructorName": "Anand Sharma", "totalEnrolledStudents": 8 },
  { "courseCode": "CS502", "courseName": "Computer Networks", "credits": 4, "department": "CSE", "instructorName": "Neeta Patel", "totalEnrolledStudents": 8 }
]"""
        ),
        (
            "18.9 Query 9: Department-Wise Student Count and Academic Resources",
            "Aggregates total enrolled students, allocated faculty members, and offered courses across all university departments.",
            """db.Departments.aggregate([
  { $lookup: { from: "Students", localField: "_id", foreignField: "departmentId", as: "students" } },
  { $lookup: { from: "Faculty", localField: "_id", foreignField: "departmentId", as: "faculty" } },
  { $lookup: { from: "Courses", localField: "_id", foreignField: "departmentId", as: "courses" } },
  {
    $project: {
      _id: 0, departmentCode: 1, departmentName: 1, hodName: 1,
      totalStudents: { $size: "$students" }, totalFaculty: { $size: "$faculty" }, totalCoursesOffered: { $size: "$courses" }
    }
  },
  { $sort: { totalStudents: -1 } }
]);""",
            """[
  { "departmentCode": "CSE", "departmentName": "Computer Science and Engineering", "hodName": "Dr. Anand Sharma", "totalStudents": 10, "totalFaculty": 3, "totalCoursesOffered": 5 },
  { "departmentCode": "ECE", "departmentName": "Electronics and Communication Engineering", "hodName": "Dr. Rajesh Verma", "totalStudents": 4, "totalFaculty": 1, "totalCoursesOffered": 1 }
]"""
        ),
        (
            "18.10 Query 10: Student-Wise Overall Academic Performance (SGPA & Standing)",
            "Comprehensive longitudinal report: correlates students with marks, computes overall average marks, calculates SGPA based on 10-point grade points, counts backlogs, and assigns academic status via `$switch`.",
            """db.Students.aggregate([
  { $lookup: { from: "Marks", localField: "_id", foreignField: "studentId", as: "marksList" } },
  { $match: { "marksList.0": { $exists: true } } },
  { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
  { $unwind: "$dept" },
  { $lookup: { from: "Semesters", localField: "currentSemesterId", foreignField: "_id", as: "sem" } },
  { $unwind: "$sem" },
  {
    $project: {
      _id: 0, studentRoll: 1, studentName: { $concat: ["$firstName", " ", "$lastName"] },
      department: "$dept.departmentCode", currentSemester: "$sem.semesterName",
      totalEvaluatedPapers: { $size: "$marksList" }, overallAverageMarks: { $round: [{ $avg: "$marksList.totalMarks" }, 2] },
      calculatedSGPA: { $round: [{ $avg: "$marksList.gradePoint" }, 2] },
      totalBacklogs: { $sum: { $map: { input: "$marksList", as: "m", in: { $cond: [{ $eq: ["$$m.status", "Fail"] }, 1, 0] } } } }
    }
  },
  {
    $addFields: {
      academicStanding: {
        $switch: {
          branches: [
            { case: { $and: [{ $eq: ["$totalBacklogs", 0] }, { $gte: ["$calculatedSGPA", 9.0] }] }, then: "Outstanding / High Honors" },
            { case: { $eq: ["$totalBacklogs", 0] }, then: "First Class / Good Standing" },
            { case: { $lte: ["$totalBacklogs", 2] }, then: "Promoted with Backlog (Remedial Needed)" }
          ],
          default: "Academic Defaulter / Critical Intervention"
        }
      }
    }
  },
  { $sort: { calculatedSGPA: -1, studentRoll: 1 } }
]);""",
            """[
  { "studentRoll": "STU2022002", "studentName": "Diya Kapoor", "department": "CSE", "currentSemester": "Semester 5 (Fall 2024)", "totalEvaluatedPapers": 3, "overallAverageMarks": 94.33, "calculatedSGPA": 10.0, "totalBacklogs": 0, "academicStanding": "Outstanding / High Honors" },
  { "studentRoll": "STU2022001", "studentName": "Aarav Sharma", "department": "CSE", "currentSemester": "Semester 5 (Fall 2024)", "totalEvaluatedPapers": 3, "overallAverageMarks": 90.0, "calculatedSGPA": 9.67, "totalBacklogs": 0, "academicStanding": "Outstanding / High Honors" },
  { "studentRoll": "STU2022003", "studentName": "Rohan Gupta", "department": "CSE", "currentSemester": "Semester 5 (Fall 2024)", "totalEvaluatedPapers": 3, "overallAverageMarks": 37.33, "calculatedSGPA": 1.67, "totalBacklogs": 2, "academicStanding": "Promoted with Backlog (Remedial Needed)" }
]"""
        )
    ]

    for title, desc, code, out in queries:
        story.append(Paragraph(title, h2_style))
        story.append(Paragraph(desc, body_style))
        story.append(Paragraph("<b>Pipeline Script:</b>", h3_style))
        story.append(code_box(code))
        story.append(Paragraph("<b>Output Document Sample:</b>", h3_style))
        story.append(code_box(out))
        story.append(Spacer(1, 5))

    story.append(Spacer(1, 10))

    # ==================================================================
    # 19. SAMPLE DATABASE RECORDS
    # ==================================================================
    story.append(Paragraph("19. SAMPLE DATABASE RECORDS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "A representative, deterministic sample dataset has been preloaded into <b>SmartCampusDB</b> to validate all schema rules, "
        "indexes, and analytical pipelines. Below are sample tabular records across collections:",
        body_style
    ))

    story.append(Paragraph("<b>Table 19.1: Sample Student Records (Collection: Students)</b>", h3_style))
    sample_stu_data = [
        [Paragraph("Roll No", tbl_header), Paragraph("Student Name", tbl_header), Paragraph("Email", tbl_header), Paragraph("Dept", tbl_header), Paragraph("Sem", tbl_header), Paragraph("City", tbl_header), Paragraph("Guardian", tbl_header)],
        [Paragraph("STU2022001", tbl_cell_bold), Paragraph("Aarav Sharma", tbl_cell), Paragraph("aarav.s@student.edu", tbl_cell), Paragraph("CSE", tbl_cell), Paragraph("Sem 5", tbl_cell), Paragraph("Noida", tbl_cell), Paragraph("Rakesh Sharma (Father)", tbl_cell)],
        [Paragraph("STU2022002", tbl_cell_bold), Paragraph("Diya Kapoor", tbl_cell), Paragraph("diya.k@student.edu", tbl_cell), Paragraph("CSE", tbl_cell), Paragraph("Sem 5", tbl_cell), Paragraph("Bangalore", tbl_cell), Paragraph("Sunil Kapoor (Father)", tbl_cell)],
        [Paragraph("STU2022003", tbl_cell_bold), Paragraph("Rohan Gupta", tbl_cell), Paragraph("rohan.g@student.edu", tbl_cell), Paragraph("CSE", tbl_cell), Paragraph("Sem 5", tbl_cell), Paragraph("Jaipur", tbl_cell), Paragraph("Mahesh Gupta (Father)", tbl_cell)],
        [Paragraph("STU2022004", tbl_cell_bold), Paragraph("Ananya Sen", tbl_cell), Paragraph("ananya.s@student.edu", tbl_cell), Paragraph("ECE", tbl_cell), Paragraph("Sem 5", tbl_cell), Paragraph("Kolkata", tbl_cell), Paragraph("Debashis Sen (Father)", tbl_cell)],
        [Paragraph("STU2022005", tbl_cell_bold), Paragraph("Vikram Singh", tbl_cell), Paragraph("vikram.s@student.edu", tbl_cell), Paragraph("ME", tbl_cell), Paragraph("Sem 5", tbl_cell), Paragraph("Kanpur", tbl_cell), Paragraph("Balwant Singh (Father)", tbl_cell)]
    ]
    t_sample_stu = Table(sample_stu_data, colWidths=[65, 80, 110, 40, 42, 60, 90])
    t_sample_stu.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_navy),
        ('GRID', (0,0), (-1,-1), 0.5, border_slate),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_sample_stu)
    story.append(Spacer(1, 6))

    story.append(Paragraph("<b>Table 19.2: Sample Faculty Records (Collection: Faculty)</b>", h3_style))
    sample_fac_data = [
        [Paragraph("Faculty Code", tbl_header), Paragraph("Faculty Name", tbl_header), Paragraph("Email", tbl_header), Paragraph("Designation", tbl_header), Paragraph("Dept", tbl_header), Paragraph("Specialization", tbl_header)],
        [Paragraph("FAC101", tbl_cell_bold), Paragraph("Dr. Anand Sharma", tbl_cell), Paragraph("asharma@smartcampus.edu", tbl_cell), Paragraph("Professor & HOD", tbl_cell), Paragraph("CSE", tbl_cell), Paragraph("Database Systems, Big Data", tbl_cell)],
        [Paragraph("FAC102", tbl_cell_bold), Paragraph("Prof. Neeta Patel", tbl_cell), Paragraph("npatel@smartcampus.edu", tbl_cell), Paragraph("Associate Professor", tbl_cell), Paragraph("CSE", tbl_cell), Paragraph("Computer Networks, Security", tbl_cell)],
        [Paragraph("FAC103", tbl_cell_bold), Paragraph("Dr. Rajesh Verma", tbl_cell), Paragraph("rverma@smartcampus.edu", tbl_cell), Paragraph("Professor", tbl_cell), Paragraph("ECE", tbl_cell), Paragraph("Digital Signal Processing, VLSI", tbl_cell)],
        [Paragraph("FAC104", tbl_cell_bold), Paragraph("Prof. Suresh Reddy", tbl_cell), Paragraph("sreddy@smartcampus.edu", tbl_cell), Paragraph("Associate Professor", tbl_cell), Paragraph("ME", tbl_cell), Paragraph("Thermodynamics, CFD", tbl_cell)],
        [Paragraph("FAC105", tbl_cell_bold), Paragraph("Dr. Meera Nair", tbl_cell), Paragraph("mnair@smartcampus.edu", tbl_cell), Paragraph("Assistant Professor", tbl_cell), Paragraph("IT", tbl_cell), Paragraph("Cloud Architecture, DevOps", tbl_cell)]
    ]
    t_sample_fac = Table(sample_fac_data, colWidths=[70, 95, 120, 85, 35, 82])
    t_sample_fac.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_navy),
        ('GRID', (0,0), (-1,-1), 0.5, border_slate),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, light_neutral]),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('LEFTPADDING', (0,0), (-1,-1), 4),
        ('RIGHTPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_sample_fac)
    story.append(Spacer(1, 10))

    # ==================================================================
    # 20. PROJECT IMPLEMENTATION SCREENSHOTS
    # ==================================================================
    story.append(Paragraph("20. PROJECT IMPLEMENTATION SCREENSHOTS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "Below are the verified graphical implementation records of the <b>SmartCampusDB</b> database executing inside "
        "<b>MongoDB Compass</b>. These figures demonstrate live connectivity, collection structures, document counts, and pipeline execution:",
        body_style
    ))
    story.append(Spacer(1, 4))

    story.append(Paragraph("20.1 Screenshot 1: MongoDB Compass Showing SmartCampusDB and its 10 Collections", h2_style))
    story.append(Paragraph(
        "This screenshot displays the MongoDB Compass database overview tab connected to `mongodb://localhost:27017/SmartCampusDB`. "
        "It provides visual verification of all ten active collections (Attendance, Courses, Departments, Enrollments, Examinations, "
        "Faculty, Marks, Semesters, Students, Users), exhibiting a total of 205 documents across 24 compound and unique indexes.",
        body_style
    ))
    if os.path.exists("figures/fig3_screenshot_compass_collections.png"):
        img_s1 = Image("figures/fig3_screenshot_compass_collections.png", width=460, height=250)
        story.append(KeepTogether([img_s1, Paragraph("Screenshot 20.1: MongoDB Compass Database View - SmartCampusDB Collection Manifest & Document Counts", caption_style)]))
    story.append(Spacer(1, 8))

    story.append(Paragraph("20.2 Screenshot 2: MongoDB Compass Showing Aggregation Query Execution with Output", h2_style))
    story.append(Paragraph(
        "This screenshot captures the execution of Query 2 (Attendance Defaulters < 75%) inside the interactive <b>Aggregation Pipeline Builder</b> "
        "of MongoDB Compass. The pipeline progresses through `$group`, `$project`, and `$match` stages, successfully isolating the two defaulter documents "
        "(Rohan Gupta with 30.0% attendance and Ishaan Malhotra with 40.0% attendance) in an execution duration of 4 milliseconds using `idx_attendance_course_date`.",
        body_style
    ))
    if os.path.exists("figures/fig4_screenshot_compass_aggregation.png"):
        img_s2 = Image("figures/fig4_screenshot_compass_aggregation.png", width=460, height=250)
        story.append(KeepTogether([img_s2, Paragraph("Screenshot 20.2: MongoDB Compass Aggregation Builder - Query 2 (Attendance Defaulters < 75%) Live Output", caption_style)]))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 21. ADVANTAGES
    # ==================================================================
    story.append(Paragraph("21. ADVANTAGES", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The document-oriented architecture implemented in <b>SmartCampusDB</b> offers tangible academic and technical advantages:", body_style))
    story.append(Paragraph("<b>1. High Write Throughput for Unbounded Logs:</b> High-velocity operations—such as daily attendance logging across hundreds of classroom sessions—execute with high write throughput due to WiredTiger's lock-free document concurrency.", bullet_style))
    story.append(Paragraph("<b>2. Zero-Join Profile Retrieval:</b> Sub-document embedding (residential address, guardian contact details, course syllabus units) enables the application to retrieve comprehensive entity data in a single read without relational joins.", bullet_style))
    story.append(Paragraph("<b>3. Native JSON Compatibility:</b> Documents are stored in native BSON matching JSON structure, eliminating Object-Relational Mapping (ORM) translation latency.", bullet_style))
    story.append(Paragraph("<b>4. Database-Level Data Governance:</b> Comprehensive JSON Schema validators ensure invalid documents (such as malformed emails or impossible marks) are rejected at the database boundary.", bullet_style))
    story.append(Paragraph("<b>5. Horizontal Scalability Readiness:</b> With deterministic `ObjectId` and shard-key friendly compound indexing, the database can easily transition from a standalone instance to a horizontally partitioned distributed cluster.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 22. LIMITATIONS
    # ==================================================================
    story.append(Paragraph("22. LIMITATIONS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("While MongoDB provides superior flexibility and write performance, the system exhibits specific architectural trade-offs:", body_style))
    story.append(Paragraph("<b>1. Aggregation Pipeline RAM Thresholds:</b> In-memory aggregation stages (such as `$group` and `$sort`) are restricted to a 100MB RAM buffer limit. While suitable for campus cohorts, processing campus-wide datasets exceeding millions of records requires passing `{ allowDiskUse: true }`.", bullet_style))
    story.append(Paragraph("<b>2. Absence of Declarative Cascade Deletions:</b> Unlike relational databases supporting `ON DELETE CASCADE`, removing a parent student document does not automatically purge corresponding enrollment or marks records. Referential cleanups must be orchestrated through atomic multi-document transactions or application middleware.", bullet_style))
    story.append(Paragraph("<b>3. Storage Footprint Overhead:</b> BSON documents store field names within every individual record, resulting in higher raw disk consumption compared to compact relational tabular stores. However, WiredTiger's Snappy block compression mitigates this overhead significantly.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 23. FUTURE SCOPE
    # ==================================================================
    story.append(Paragraph("23. FUTURE SCOPE", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph("The database architecture is designed to support future technical expansions:", body_style))
    story.append(Paragraph("<b>1. Time Series Collections for Biometric Attendance:</b> Converting the `Attendance` collection into a native MongoDB 5.0+ Time Series collection to handle real-time automated RFID, smartcard, and facial recognition terminal check-ins.", bullet_style))
    story.append(Paragraph("<b>2. Change Streams for Push Notifications:</b> Utilizing MongoDB Change Streams (`db.collection.watch()`) to push immediate alerts to faculty and parents when a student's attendance drops below 75% or when examination marks are published.", bullet_style))
    story.append(Paragraph("<b>3. MongoDB Atlas Search & Vector Search:</b> Implementing Lucene-based Atlas Search for fuzzy student lookups and vector embeddings for intelligent course recommendation systems.", bullet_style))
    story.append(Paragraph("<b>4. Distributed Sharding Implementation:</b> Partitioning data across departmental shards (`shardKey: { departmentId: 1, enrollmentYear: 1 }`) to support multi-campus university deployments.", bullet_style))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 24. CONCLUSION
    # ==================================================================
    story.append(Paragraph("24. CONCLUSION", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    story.append(Paragraph(
        "The B.Tech DBMS Capstone Project <b>\"Smart Campus – Academic and Student Performance Management System\"</b> "
        "successfully designs, implements, and evaluates an enterprise-grade document-oriented database on <b>MongoDB</b>. "
        "By replacing legacy, paper-based tracking and monolithic relational schemas with a hybrid embedding and referencing data model, "
        "the database eliminates deep join latency while providing strict data integrity through engine-level JSON Schema validators.",
        body_style
    ))
    story.append(Spacer(1, 4))

    story.append(Paragraph(
        "Through 24 optimized B-Tree compound indexes conforming to the ESR rule, full collection scans (`COLLSCAN`) have been eliminated. "
        "The ten authored aggregation pipelines demonstrate how institutional workflows—including attendance defaulter identification, "
        "course performance distributions, and automated SGPA computations—can be executed with high efficiency directly within the database engine. "
        "The system meets all technical specifications and academic standards set forth by K.R. Mangalam University for B.Tech Capstone evaluation.",
        body_style
    ))
    story.append(Spacer(1, 10))

    # ==================================================================
    # 25. REFERENCES
    # ==================================================================
    story.append(Paragraph("25. REFERENCES", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=primary_navy, spaceBefore=2, spaceAfter=12))

    refs = [
        "[1] K. Chodorow, <i>MongoDB: The Definitive Guide - Powerful and Scalable Data Storage</i>, 3rd ed. Sebastopol, CA: O'Reilly Media, 2020.",
        "[2] A. Silberschatz, H. F. Korth, and S. Sudarshan, <i>Database System Concepts</i>, 7th ed. New York: McGraw-Hill Education, 2019.",
        "[3] MongoDB Inc., \"MongoDB Documentation: The Aggregation Pipeline Framework and Operators,\" <i>MongoDB Manual v5.0/6.0</i>, 2024. [Online]. Available: https://www.mongodb.com/docs/manual/core/aggregation-pipeline/",
        "[4] MongoDB Inc., \"Schema Validation with $jsonSchema in MongoDB Collections,\" <i>MongoDB Architecture Manual</i>, 2024. [Online]. Available: https://www.mongodb.com/docs/manual/core/schema-validation/",
        "[5] C. Győrödi, R. Győrödi, G. Pecherle, and A. Olah, \"A Comparative Study: MongoDB vs. MySQL,\" <i>2015 13th International Conference on Engineering of Modern Electric Systems (EMES)</i>, Oradea, Romania, 2015, pp. 1-6.",
        "[6] S. Bradshaw, E. Brazil, and K. Chodorow, <i>MongoDB Applied Design Patterns: Practical Use Cases with the Leading NoSQL Database</i>. Sebastopol, CA: O'Reilly Media, 2014.",
        "[7] R. Cattell, \"Scalable SQL and NoSQL Data Stores,\" <i>ACM SIGMOD Record</i>, vol. 39, no. 4, pp. 12-27, 2011.",
        "[8] IEEE Computer Society, \"IEEE Standard for Software Quality Assurance Processes,\" <i>IEEE Std 730-2014</i>, pp. 1-138, 2014."
    ]

    for ref in refs:
        story.append(Paragraph(ref, bullet_style))
        story.append(Spacer(1, 2))

    # Build the document
    print(f"Building calibrated PDF document: {pdf_filename} ...")
    doc.build(story, canvasmaker=NumberedCanvas)
    print("PDF build completed successfully.")

if __name__ == "__main__":
    build_pdf()
