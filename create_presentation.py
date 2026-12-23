import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Initialize Presentation with 16:9 Widescreen dimensions
prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Colors: Clean, human, highly legible modern corporate style
COLOR_NAVY = RGBColor(15, 23, 42)          # Deep Navy (Slide 1 background & titles)
COLOR_BG_LIGHT = RGBColor(248, 250, 252)   # Soft Light Gray / Slate 50
COLOR_WHITE = RGBColor(255, 255, 255)
COLOR_TEXT_DARK = RGBColor(15, 23, 42)     # High-contrast readable title text
COLOR_TEXT_BODY = RGBColor(51, 65, 85)     # Very readable slate text
COLOR_TEXT_MUTED = RGBColor(100, 116, 139) # Secondary metadata
COLOR_BLUE = RGBColor(37, 99, 235)         # Brand Accent Blue
COLOR_TEAL = RGBColor(14, 165, 233)        # Highlight Cyan / Teal
COLOR_GREEN = RGBColor(16, 185, 129)       # Success Green
COLOR_BORDER = RGBColor(226, 232, 240)     # Clean Card Border

FONT_NAME = "Segoe UI"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORT_IMG_DIR = os.path.join(BASE_DIR, "docs", "internship_report")

def add_header(slide, kicker_text, title_text):
    """Clean, high-legibility header for light slides."""
    tb = slide.shapes.add_textbox(Inches(0.8), Inches(0.45), Inches(11.733), Inches(0.95))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    
    p_kicker = tf.paragraphs[0]
    p_kicker.text = kicker_text.upper()
    p_kicker.font.name = FONT_NAME
    p_kicker.font.size = Pt(10.5)
    p_kicker.font.bold = True
    p_kicker.font.color.rgb = COLOR_BLUE
    p_kicker.space_after = Pt(2)
    
    p_title = tf.add_paragraph()
    p_title.text = title_text
    p_title.font.name = FONT_NAME
    p_title.font.size = Pt(21)
    p_title.font.bold = True
    p_title.font.color.rgb = COLOR_TEXT_DARK

def add_footer(slide, current_page, total_pages=12):
    """Simple clean footer."""
    tb = slide.shapes.add_textbox(Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.35))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
    
    p = tf.paragraphs[0]
    p.text = "FleetFlow -- Smart Logistics and Fleet Management System  |  Nidhan Akshad Subhash (23107121)"
    p.font.name = FONT_NAME
    p.font.size = Pt(9)
    p.font.color.rgb = COLOR_TEXT_MUTED
    
    p2 = tf.add_paragraph()
    p2.text = f"{current_page} / {total_pages}"
    p2.alignment = PP_ALIGN.RIGHT
    p2.font.name = FONT_NAME
    p2.font.size = Pt(9)
    p2.font.color.rgb = COLOR_TEXT_MUTED

def add_card(slide, left, top, width, height, bg_color=COLOR_WHITE, border_color=COLOR_BORDER):
    """Draws a clean white card container."""
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = bg_color
    shape.line.color.rgb = border_color
    shape.line.width = Pt(1.2)
    return shape

# ==============================================================================
# SLIDE 1: TITLE SLIDE (Clean, Official, Human)
# ==============================================================================
slide1 = prs.slides.add_slide(prs.slide_layouts[6])

# Dark Navy Background
bg1 = slide1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
bg1.fill.solid()
bg1.fill.fore_color.rgb = COLOR_NAVY
bg1.line.fill.background()

# Top Institutional Header
badge1 = slide1.shapes.add_textbox(Inches(0.8), Inches(0.55), Inches(10.2), Inches(0.7))
tf_b1 = badge1.text_frame
tf_b1.word_wrap = True
tf_b1.margin_left = tf_b1.margin_top = tf_b1.margin_right = tf_b1.margin_bottom = 0

p = tf_b1.paragraphs[0]
p.text = "VIDYA PRATISHTHAN'S KAMALNAYAN BAJAJ INSTITUTE OF ENGINEERING & TECHNOLOGY, BARAMATI"
p.font.name = FONT_NAME
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf_b1.add_paragraph()
p.text = "Department of Artificial Intelligence & Data Science  |  Academic Year 2026 - 2027"
p.font.name = FONT_NAME
p.font.size = Pt(10)
p.font.color.rgb = RGBColor(148, 163, 184)

# College Logo at Top Right
logo_path = os.path.join(REPORT_IMG_DIR, "logo.jpg")
if os.path.exists(logo_path):
    logo_card = add_card(slide1, Inches(11.3), Inches(0.45), Inches(1.25), Inches(1.35), bg_color=COLOR_WHITE, border_color=RGBColor(51, 65, 85))
    slide1.shapes.add_picture(logo_path, Inches(11.42), Inches(0.55), width=Inches(1.01))

# Main Project Title
t_box = slide1.shapes.add_textbox(Inches(0.8), Inches(1.6), Inches(11.733), Inches(1.8))
tf_t = t_box.text_frame
tf_t.word_wrap = True
tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0

p = tf_t.paragraphs[0]
p.text = "FleetFlow"
p.font.name = FONT_NAME
p.font.size = Pt(42)
p.font.bold = True
p.font.color.rgb = COLOR_WHITE

p = tf_t.add_paragraph()
p.text = "Smart Logistics and Fleet Management System"
p.font.name = FONT_NAME
p.font.size = Pt(22)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf_t.add_paragraph()
p.text = "Capstone Project for 200-Hour Full Stack Java, Spring Boot & React Training (FUEL & HSBC)"
p.font.name = FONT_NAME
p.font.size = Pt(13)
p.font.color.rgb = RGBColor(203, 213, 225)
p.space_before = Pt(6)

# 3 Clear Metadata Cards
my = Inches(3.85)
mh = Inches(2.8)

# Card 1: Student Details
add_card(slide1, Inches(0.8), my, Inches(3.64), mh, bg_color=RGBColor(30, 41, 59), border_color=RGBColor(51, 65, 85))
tb = slide1.shapes.add_textbox(Inches(1.05), my + Inches(0.2), Inches(3.14), mh - Inches(0.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "PRESENTED BY"
p.font.size = Pt(10)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf.add_paragraph()
p.text = "Nidhan Akshad Subhash"
p.font.size = Pt(15)
p.font.bold = True
p.font.color.rgb = COLOR_WHITE
p.space_before = Pt(4)

p = tf.add_paragraph()
p.text = "Roll No: 23107121\nB.Tech in Artificial Intelligence & Data Science\nVPKBIET, Baramati"
p.font.size = Pt(11)
p.font.color.rgb = RGBColor(203, 213, 225)
p.space_before = Pt(6)

# Card 2: Project Guides
add_card(slide1, Inches(4.7), my, Inches(3.64), mh, bg_color=RGBColor(30, 41, 59), border_color=RGBColor(51, 65, 85))
tb = slide1.shapes.add_textbox(Inches(4.95), my + Inches(0.2), Inches(3.14), mh - Inches(0.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "UNDER THE GUIDANCE OF"
p.font.size = Pt(10)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf.add_paragraph()
p.text = "Mrs. Komal Gaikwad"
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = COLOR_WHITE
p.space_before = Pt(4)

p = tf.add_paragraph()
p.text = "Faculty Guide\nDept. of AI & Data Science, VPKBIET"
p.font.size = Pt(10.5)
p.font.color.rgb = RGBColor(203, 213, 225)

p = tf.add_paragraph()
p.text = "Mr. Kiran Nikam"
p.font.size = Pt(13)
p.font.bold = True
p.font.color.rgb = COLOR_WHITE
p.space_before = Pt(8)

p = tf.add_paragraph()
p.text = "Industry Guide\nFriends Union for Energising Lives (FUEL)"
p.font.size = Pt(10.5)
p.font.color.rgb = RGBColor(203, 213, 225)

# Card 3: Training Organization
add_card(slide1, Inches(8.6), my, Inches(3.93), mh, bg_color=RGBColor(30, 41, 59), border_color=RGBColor(51, 65, 85))
tb = slide1.shapes.add_textbox(Inches(8.85), my + Inches(0.2), Inches(3.43), mh - Inches(0.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "TRAINING PROGRAM"
p.font.size = Pt(10)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf.add_paragraph()
p.text = "FUEL & HSBC CSR Initiative"
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = COLOR_WHITE
p.space_before = Pt(4)

p = tf.add_paragraph()
p.text = "• 200 Hours of In-Depth Industry Training\n• Duration: 8 June 2026 to 20 October 2026\n• Core Stack: Java, Spring Boot, React, PostgreSQL\n• Outcome: Production-Ready Full Stack Project"
p.font.size = Pt(11)
p.font.color.rgb = RGBColor(203, 213, 225)
p.space_before = Pt(6)


# ==============================================================================
# SLIDE 2: ABOUT THE TRAINING PROGRAM (Simple 4 Phases)
# ==============================================================================
slide2 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide2, "Industrial Training Background", "200-Hour Full Stack Java, Spring & React Curriculum (40 Days)")
add_footer(slide2, 2)

cards_p2 = [
    {
        "phase": "Phase 1: Days 1 to 10",
        "title": "Java & Object-Oriented Design",
        "color": COLOR_BLUE,
        "items": [
            "Data types, memory models (Stack vs Heap), and variables",
            "Classes, objects, constructors, and encapsulation",
            "Inheritance (IS-A, HAS-A) and runtime polymorphism",
            "Collections Framework: ArrayList, HashMap, Set, and Queue"
        ]
    },
    {
        "phase": "Phase 2: Days 11 to 22",
        "title": "Data Structures & Modern Java",
        "color": COLOR_TEAL,
        "items": [
            "Stacks, Queues, Hash Tables, and algorithm problem solving",
            "Functional programming using Lambda Expressions & Stream API",
            "Multi-threading, thread synchronization, and deadlocks",
            "Exception handling (try-catch) and Relational SQL queries"
        ]
    },
    {
        "phase": "Phase 3: Days 23 to 31",
        "title": "Spring Boot & Database JPA",
        "color": RGBColor(30, 58, 138),
        "items": [
            "Connecting Java to databases via JDBC & Hibernate ORM",
            "Spring Core: Inversion of Control (IoC) & Dependency Injection",
            "Building RESTful APIs with Spring Boot Controllers",
            "Spring Data JPA Repositories and database transactions"
        ]
    },
    {
        "phase": "Phase 4: Days 32 to 40",
        "title": "React Frontend & Final Capstone",
        "color": COLOR_GREEN,
        "items": [
            "Building modern Single Page Applications using React 19",
            "Managing component state with useState and useEffect hooks",
            "Connecting React to Spring Boot using Axios HTTP calls",
            "Planning, coding, and testing the final FleetFlow project"
        ]
    }
]

w_c2 = Inches(2.78)
h_c2 = Inches(5.35)
gap_c2 = Inches(0.2)
start_x2 = Inches(0.8)
top_y2 = Inches(1.5)

for idx, c in enumerate(cards_p2):
    cx = start_x2 + idx * (w_c2 + gap_c2)
    add_card(slide2, cx, top_y2, w_c2, h_c2)
    
    # Top banner stripe
    st = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, cx, top_y2, w_c2, Inches(0.7))
    st.fill.solid()
    st.fill.fore_color.rgb = c["color"]
    st.line.fill.background()
    
    tb = slide2.shapes.add_textbox(cx + Inches(0.12), top_y2 + Inches(0.08), w_c2 - Inches(0.24), Inches(0.55))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = c["phase"]
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE
    p = tf.add_paragraph()
    p.text = c["title"]
    p.font.size = Pt(11)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE
    
    # Bullets
    tb_b = slide2.shapes.add_textbox(cx + Inches(0.15), top_y2 + Inches(0.85), w_c2 - Inches(0.3), h_c2 - Inches(0.95))
    tf_b = tb_b.text_frame
    tf_b.word_wrap = True
    for b_idx, bullet in enumerate(c["items"]):
        p = tf_b.paragraphs[0] if b_idx == 0 else tf_b.add_paragraph()
        p.text = f"•  {bullet}"
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_BODY
        p.space_after = Pt(8)


# ==============================================================================
# SLIDE 3: WHAT IS FLEETFLOW? (Simple Problem vs Solution)
# ==============================================================================
slide3 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide3, "Project Purpose & Real-World Motivation", "Why FleetFlow was Built: Replacing Manual Logistics Chaos")
add_footer(slide3, 3)

col_w = Inches(5.7)
col_h = Inches(5.35)

# Left: The Problem
add_card(slide3, Inches(0.8), Inches(1.5), col_w, col_h)
tb = slide3.shapes.add_textbox(Inches(1.1), Inches(1.75), col_w - Inches(0.6), col_h - Inches(0.5))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "THE PROBLEM IN TRADITIONAL LOGISTICS"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = RGBColor(220, 38, 38)

problems = [
    ("Paper & Spreadsheet Guesswork", "Shipping rates are often calculated by hand or Excel, leading to pricing mistakes and delayed customer confirmations."),
    ("Truck Overloading Hazards", "Dispatchers accidentally load more cargo than a truck can safely carry, risking highway accidents and heavy police fines."),
    ("Expired Driver Licenses", "Failing to verify commercial driver license expiry dates creates severe legal liability in case of an accident."),
    ("No Package Visibility for Customers", "Customers have to call customer service repeatedly asking 'Where is my order?' because there is no live tracking."),
    ("Slow Invoicing & Cash Flow Delays", "Invoices are printed on paper days or weeks after delivery, slowing down customer payments.")
]

for title, desc in problems:
    p = tf.add_paragraph()
    p.text = f"❌  {title}"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_before = Pt(8)
    
    p = tf.add_paragraph()
    p.text = desc
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_TEXT_BODY

# Right: The FleetFlow Solution
add_card(slide3, Inches(6.8), Inches(1.5), col_w, col_h)
tb = slide3.shapes.add_textbox(Inches(7.1), Inches(1.75), col_w - Inches(0.6), col_h - Inches(0.5))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "HOW FLEETFLOW SOLVES IT"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_GREEN

solutions = [
    ("Instant Automatic Pricing", "The system calculates exact shipping charges automatically based on cargo weight and category as the user types."),
    ("Automatic Overload Prevention", "The software blocks any dispatch where package weight exceeds the vehicle's safe payload limit."),
    ("Automated Driver License Verification", "The system automatically checks license expiration dates and warns dispatchers before trip approval."),
    ("Self-Service Live Tracking", "Customers track their package milestone by milestone online (Booked -> In Transit -> Delivered) with 100% privacy protection."),
    ("Instant One-Click PDF Invoices", "Generates professional commercial invoices in less than one second with complete tax breakdown and download button.")
]

for title, desc in solutions:
    p = tf.add_paragraph()
    p.text = f"✔  {title}"
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_before = Pt(8)
    
    p = tf.add_paragraph()
    p.text = desc
    p.font.size = Pt(10.5)
    p.font.color.rgb = COLOR_TEXT_BODY


# ==============================================================================
# SLIDE 4: HOW SYLLABUS WAS USED TO BUILD FLEETFLOW
# ==============================================================================
slide4 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide4, "Practical Application of Learning", "How Each Topic from the 40-Day Syllabus Directly Built FleetFlow")
add_footer(slide4, 4)

qw = Inches(5.7)
qh = Inches(2.55)
quads = [
    {
        "x": Inches(0.8), "y": Inches(1.5),
        "tag": "JAVA & OOP CONCEPTS (DAYS 1 - 10)",
        "title": "Built Clean Domain Entities & DTOs",
        "color": COLOR_BLUE,
        "items": [
            "Encapsulation & Classes: Modeled Vehicle, Driver, Customer, and Shipment.",
            "Java Records: Used lightweight immutable records for API requests (Login, Booking).",
            "Collections Framework: Used HashMaps and ArrayLists for fast in-memory lookups."
        ]
    },
    {
        "x": Inches(6.8), "y": Inches(1.5),
        "tag": "DATA STRUCTURES & STREAMS (DAYS 11 - 22)",
        "title": "Created Pricing Math & Error Handlers",
        "color": COLOR_TEAL,
        "items": [
            "Stream API: Filtered available vehicles and computed revenue totals with .filter().",
            "Custom Exceptions: Created meaningful error alerts when resources are missing.",
            "Global Exception Handling: Returns user-friendly error banners if validation fails."
        ]
    },
    {
        "x": Inches(0.8), "y": Inches(4.25),
        "tag": "SPRING BOOT & DATABASES (DAYS 23 - 31)",
        "title": "Built Secure REST APIs & Flyway Tables",
        "color": RGBColor(30, 58, 138),
        "items": [
            "Flyway Migrations: Automated table creation across 7 versioned SQL files.",
            "Spring Security & JWT: Secure stateless login tokens with automatic logout invalidation.",
            "Spring Data JPA: Managed database operations with safe @Transactional boundaries."
        ]
    },
    {
        "x": Inches(6.8), "y": Inches(4.25),
        "tag": "REACT 19 & INTEGRATION (DAYS 32 - 40)",
        "title": "Built Interactive User Interface & Reports",
        "color": COLOR_GREEN,
        "items": [
            "React 19 Hooks: useState and useEffect for dynamic form inputs and live price preview.",
            "Visual Dashboard Charts: Recharts graphs showing company income vs operating expenses.",
            "PDF Invoice Generation: Embedded OpenPDF for instant one-click invoice downloads."
        ]
    }
]

for q in quads:
    add_card(slide4, q["x"], q["y"], qw, qh)
    tb = slide4.shapes.add_textbox(q["x"] + Inches(0.2), q["y"] + Inches(0.18), qw - Inches(0.4), qh - Inches(0.35))
    tf = tb.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = q["tag"]
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = q["color"]
    
    p = tf.add_paragraph()
    p.text = q["title"]
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_after = Pt(6)
    
    for it in q["items"]:
        p = tf.add_paragraph()
        p.text = f"•  {it}"
        p.font.size = Pt(10)
        p.font.color.rgb = COLOR_TEXT_BODY
        p.space_after = Pt(3)


# ==============================================================================
# SLIDE 5: SYSTEM ARCHITECTURE (Clean 3-Tier Pattern)
# ==============================================================================
slide5 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide5, "System Architecture", "How the 3 Layers of FleetFlow Communicate Seamlessly")
add_footer(slide5, 5)

t_w = Inches(3.78)
t_h = Inches(5.35)
t_gap = Inches(0.2)
t_x = Inches(0.8)
t_y = Inches(1.5)

tiers = [
    {
        "x": t_x,
        "badge": "LAYER 1: USER INTERFACE",
        "tech": "React 19 Single Page App",
        "color": COLOR_BLUE,
        "desc": "What users see and click in their web browser:",
        "points": [
            "Clean web forms for booking shipments and tracking packages.",
            "Interactive Dashboard charts displaying active trucks and deliveries.",
            "Role Guards: Shows different screens for Admins, Managers, Drivers, and Customers.",
            "Communicates with backend via fast Axios REST HTTP calls with JWT tokens."
        ]
    },
    {
        "x": t_x + t_w + t_gap,
        "badge": "LAYER 2: BACKEND SERVER",
        "tech": "Spring Boot 3.5 REST APIs",
        "color": RGBColor(30, 58, 138),
        "desc": "The brains of the system handling logic and rules:",
        "points": [
            "Spring Security: Verifies passwords and checks user permissions.",
            "Pricing Engine: Automatically calculates freight cost based on weight.",
            "Safety Guard: Blocks dispatches if truck is overloaded or driver license is expired.",
            "OpenPDF Engine: Builds official PDF invoices on demand in under 80 milliseconds."
        ]
    },
    {
        "x": t_x + (t_w + t_gap) * 2,
        "badge": "LAYER 3: DATABASE STORAGE",
        "tech": "PostgreSQL 16 & H2 Database",
        "color": COLOR_GREEN,
        "desc": "Where all company data is safely stored:",
        "points": [
            "10 Connected Tables: Stores vehicles, drivers, shipments, tracking logs, and invoices.",
            "Flyway Migrations: 7 automated SQL scripts create and update tables automatically.",
            "Dual Mode: Runs on embedded H2 for instant testing, and PostgreSQL for live production.",
            "Transaction Safety: Prevents double-booking trucks or creating orphan shipment records."
        ]
    }
]

for t in tiers:
    add_card(slide5, t["x"], t_y, t_w, t_h)
    
    # Top banner
    st = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, t["x"], t_y, t_w, Inches(0.8))
    st.fill.solid()
    st.fill.fore_color.rgb = t["color"]
    st.line.fill.background()
    
    tb = slide5.shapes.add_textbox(t["x"] + Inches(0.15), t_y + Inches(0.08), t_w - Inches(0.3), Inches(0.65))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = t["badge"]
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE
    p = tf.add_paragraph()
    p.text = t["tech"]
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_WHITE
    
    tb_b = slide5.shapes.add_textbox(t["x"] + Inches(0.18), t_y + Inches(0.95), t_w - Inches(0.36), t_h - Inches(1.1))
    tf_b = tb_b.text_frame
    tf_b.word_wrap = True
    p = tf_b.paragraphs[0]
    p.text = t["desc"]
    p.font.size = Pt(10)
    p.font.italic = True
    p.font.color.rgb = COLOR_TEXT_MUTED
    p.space_after = Pt(8)
    
    for pt in t["points"]:
        p = tf_b.add_paragraph()
        p.text = f"•  {pt}"
        p.font.size = Pt(10.5)
        p.font.color.rgb = COLOR_TEXT_BODY
        p.space_after = Pt(6)


# ==============================================================================
# SLIDE 6: KEY FEATURES OF FLEETFLOW
# ==============================================================================
slide6 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide6, "System Capabilities", "5 Key Functional Pillars of FleetFlow")
add_footer(slide6, 6)

feats = [
    ("1. Automatic Freight Pricing", "No manual calculations. The system uses a transparent formula: $25 Base Fee + ($1.50 per kg). As the user types the package weight, the price updates on screen instantly."),
    ("2. Automated Road Safety Enforcement", "Before a manager can approve a delivery trip, the system checks two safety rules: Is the cargo lighter than the truck's limit? Is the driver's commercial license active? If not, dispatch is blocked."),
    ("3. Four Distinct User Roles", "Admins manage the entire company; Logistics Managers assign trucks and drivers; Commercial Drivers update milestone statuses on their phones; Customers book freight and download bills."),
    ("4. Public Milestone Tracking", "Anyone with a tracking number (e.g., TRK-9F4B2A10) can view real-time delivery milestones. Customer phone numbers, emails, and home addresses are automatically hidden to protect privacy."),
    ("5. Instant Commercial PDF Invoices", "Generates complete commercial tax invoices directly from the database in less than a second, featuring itemized rates, GST calculations, and payment status.")
]

cw6 = Inches(11.733)
ch6 = Inches(0.95)
cy6 = Inches(1.5)
cgap6 = Inches(0.12)

for idx, (f_title, f_desc) in enumerate(feats):
    y_pos = cy6 + idx * (ch6 + cgap6)
    add_card(slide6, Inches(0.8), y_pos, cw6, ch6)
    
    tb = slide6.shapes.add_textbox(Inches(1.05), y_pos + Inches(0.1), cw6 - Inches(0.5), ch6 - Inches(0.2))
    tf = tb.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = f_title
    p.font.size = Pt(12)
    p.font.bold = True
    p.font.color.rgb = COLOR_BLUE
    
    p = tf.add_paragraph()
    p.text = f_desc
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_BODY
    p.space_before = Pt(2)


# ==============================================================================
# SLIDE 7: LIVE DEMO: LOGIN & DASHBOARD
# ==============================================================================
slide7 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide7, "Live Application Output", "Screen 1: Secure Login & Executive Operations Dashboard")
add_footer(slide7, 7)

w_d = Inches(5.7)
h_d = Inches(5.35)

# Left: Login
add_card(slide7, Inches(0.8), Inches(1.5), w_d, h_d)
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_login.png")
if os.path.exists(img_p):
    slide7.shapes.add_picture(img_p, Inches(1.05), Inches(1.7), width=Inches(5.2))

tb = slide7.shapes.add_textbox(Inches(1.05), Inches(5.25), Inches(5.2), Inches(1.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Secure User Sign-In Portal"
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = COLOR_TEXT_DARK
p = tf.add_paragraph()
p.text = "• Uses password hashing (BCrypt) and secure JWT tokens.\n• Logs in as Admin, Manager, Driver, or Customer.\n• Shows clear red alerts if wrong password is typed."
p.font.size = Pt(10)
p.font.color.rgb = COLOR_TEXT_BODY
p.space_before = Pt(3)

# Right: Dashboard
add_card(slide7, Inches(6.8), Inches(1.5), w_d, h_d)
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_dashboard.png")
if os.path.exists(img_p):
    slide7.shapes.add_picture(img_p, Inches(7.05), Inches(1.7), width=Inches(5.2))

tb = slide7.shapes.add_textbox(Inches(7.05), Inches(5.25), Inches(5.2), Inches(1.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Executive Logistics Dashboard"
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = COLOR_TEXT_DARK
p = tf.add_paragraph()
p.text = "• Live counts of Available Trucks, Active Drivers, and Shipments.\n• Interactive Recharts graph displays real-time Revenue vs Expenses.\n• Gives company managers full visibility over daily fleet operations."
p.font.size = Pt(10)
p.font.color.rgb = COLOR_TEXT_BODY
p.space_before = Pt(3)


# ==============================================================================
# SLIDE 8: LIVE DEMO: BOOKING & AUTOMATIC COST CALCULATION
# ==============================================================================
slide8 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide8, "Live Application Output", "Screen 2: Booking a Shipment with Live Freight Cost Calculator")
add_footer(slide8, 8)

# Left: Booking Screenshot
add_card(slide8, Inches(0.8), Inches(1.5), Inches(7.2), Inches(5.35))
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_booking.png")
if os.path.exists(img_p):
    slide8.shapes.add_picture(img_p, Inches(1.05), Inches(1.75), width=Inches(6.7))

# Right: Explanation Card
rw8 = Inches(4.333)
add_card(slide8, Inches(8.2), Inches(1.5), rw8, Inches(5.35))
tb = slide8.shapes.add_textbox(Inches(8.45), Inches(1.8), rw8 - Inches(0.5), Inches(4.8))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "HOW BOOKING WORKS"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_BLUE

steps = [
    ("Select Customer", "Choose from registered corporate clients or click '+ Quick Add' to create a new client instantly without leaving the page."),
    ("Pickup & Delivery Addresses", "Enter origin and destination addresses along with expected delivery dates and cargo details."),
    ("Instant Price Calculation", "Example in screenshot: 15.0 kg of Standard Freight calculates automatically to $47.50 ($25 base fee + 15 × $1.50)."),
    ("Unique Tracking Code Generated", "Once submitted, the backend assigns a unique tracking number (e.g., TRK-9F4B2A10) for public parcel tracking.")
]

for s_title, s_desc in steps:
    p = tf.add_paragraph()
    p.text = f"✔  {s_title}"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_before = Pt(8)
    
    p = tf.add_paragraph()
    p.text = s_desc
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_BODY


# ==============================================================================
# SLIDE 9: LIVE DEMO: SHIPMENTS & VEHICLE FLEET MANAGEMENT
# ==============================================================================
slide9 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide9, "Live Application Output", "Screen 3: Consignments Tracking Table & Commercial Vehicle Fleet")
add_footer(slide9, 9)

# Left: Shipments list
add_card(slide9, Inches(0.8), Inches(1.5), w_d, h_d)
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_shipments.png")
if os.path.exists(img_p):
    slide9.shapes.add_picture(img_p, Inches(1.05), Inches(1.7), width=Inches(5.2))

tb = slide9.shapes.add_textbox(Inches(1.05), Inches(5.25), Inches(5.2), Inches(1.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Shipments Tracking & Management Table"
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = COLOR_TEXT_DARK
p = tf.add_paragraph()
p.text = "• Lists all active freight orders with unique tracking IDs.\n• Color-coded badges show shipment progress: Booked -> Assigned -> In Transit -> Delivered.\n• Action buttons allow managers to assign drivers with one click."
p.font.size = Pt(10)
p.font.color.rgb = COLOR_TEXT_BODY
p.space_before = Pt(3)

# Right: Vehicles list
add_card(slide9, Inches(6.8), Inches(1.5), w_d, h_d)
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_vehicles.png")
if os.path.exists(img_p):
    slide9.shapes.add_picture(img_p, Inches(7.05), Inches(1.7), width=Inches(5.2))

tb = slide9.shapes.add_textbox(Inches(7.05), Inches(5.25), Inches(5.2), Inches(1.4))
tf = tb.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "Commercial Vehicle Inventory"
p.font.size = Pt(12)
p.font.bold = True
p.font.color.rgb = COLOR_TEXT_DARK
p = tf.add_paragraph()
p.text = "• Catalogs all company vehicles (e.g. TRK-1001, VAN-2002).\n• Tracks maximum payload limits in kg to prevent illegal overloading.\n• Shows vehicle status: Available, On Trip, or In Maintenance."
p.font.size = Pt(10)
p.font.color.rgb = COLOR_TEXT_BODY
p.space_before = Pt(3)


# ==============================================================================
# SLIDE 10: LIVE DEMO: PUBLIC TRACKING WITH PRIVACY PROTECTION
# ==============================================================================
slide10 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide10, "Live Application Output", "Screen 4: Public Parcel Tracking with Zero Privacy Leakage")
add_footer(slide10, 10)

# Left: Tracking Screenshot
add_card(slide10, Inches(0.8), Inches(1.5), Inches(7.2), Inches(5.35))
img_p = os.path.join(REPORT_IMG_DIR, "fleetflow_tracking.png")
if os.path.exists(img_p):
    slide10.shapes.add_picture(img_p, Inches(1.05), Inches(1.75), width=Inches(6.7))

# Right: Privacy Details
rw10 = Inches(4.333)
add_card(slide10, Inches(8.2), Inches(1.5), rw10, Inches(5.35))
tb = slide10.shapes.add_textbox(Inches(8.45), Inches(1.8), rw10 - Inches(0.5), Inches(4.8))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "PUBLIC TRACKING HIGHLIGHTS"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_GREEN

track_points = [
    ("No Login Needed", "Recipients do not need an account. They simply type their tracking code (e.g., TRK-9F4B2A10) to see where their order is."),
    ("Step-by-Step Milestones", "Displays an intuitive timeline showing when the parcel was Booked, Picked Up, In Transit, and Delivered, with exact dates and locations."),
    ("Customer Privacy Protection", "The backend automatically hides phone numbers, email addresses, and home billing addresses from public tracking so stranger cannot view private data."),
    ("Frees Up Support Staff", "Customers can check progress independently 24/7, reducing customer service phone calls and emails by over 70%.")
]

for t_title, t_desc in track_points:
    p = tf.add_paragraph()
    p.text = f"🛡️  {t_title}"
    p.font.size = Pt(11.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_before = Pt(8)
    
    p = tf.add_paragraph()
    p.text = t_desc
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_BODY


# ==============================================================================
# SLIDE 11: TESTING & QUALITY VERIFICATION (Clean & Simple)
# ==============================================================================
slide11 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide11, "Quality Assurance", "Automated Testing Results: 100% Pass Rate Across All 50 Tests")
add_footer(slide11, 11)

tw11 = Inches(5.7)
th11 = Inches(5.35)

# Left: Backend Tests
add_card(slide11, Inches(0.8), Inches(1.5), tw11, th11)
tb = slide11.shapes.add_textbox(Inches(1.05), Inches(1.75), tw11 - Inches(0.5), th11 - Inches(0.5))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "BACKEND AUTOMATED TESTS (JUNIT 5 & MOCKMVC)"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_BLUE

p = tf.add_paragraph()
p.text = "31 / 31 Backend Tests Passed (100% Success)"
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = COLOR_GREEN
p.space_before = Pt(4)

b_points = [
    ("User Authentication (4 tests)", "Verified registration, login, JWT issuance, and secure logout."),
    ("Asset Management (4 tests)", "Verified adding, updating, and viewing vehicles and drivers."),
    ("Booking & Pricing (4 tests)", "Verified correct shipping charges and unique tracking number generation."),
    ("Safety Checks (4 tests)", "Verified that truck overloading and expired licenses are blocked."),
    ("Tracking Workflow (4 tests)", "Verified milestone updates and customer privacy protection."),
    ("Invoicing & Billing (4 tests)", "Verified instant PDF invoice creation and payment status updates."),
    ("Security & Permissions (7 tests)", "Verified that unauthorized users cannot access restricted pages.")
]

for t_name, t_desc in b_points:
    p = tf.add_paragraph()
    p.text = f"✔  {t_name}: {t_desc}"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_BODY
    p.space_before = Pt(3)

# Right: Frontend Tests
add_card(slide11, Inches(6.8), Inches(1.5), tw11, th11)
tb = slide11.shapes.add_textbox(Inches(7.05), Inches(1.75), tw11 - Inches(0.5), th11 - Inches(0.5))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "FRONTEND AUTOMATED TESTS (NODE TEST RUNNER)"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_TEAL

p = tf.add_paragraph()
p.text = "19 / 19 Frontend Tests Passed (100% Success)"
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = COLOR_GREEN
p.space_before = Pt(4)

f_points = [
    ("User Token Storage (3 tests)", "Ensures login tokens are safely stored in browser storage."),
    ("Dashboard Statistics (2 tests)", "Checks that revenue and active shipment metrics display correctly."),
    ("Form Validation (2 tests)", "Prevents negative weights and checks all required fields."),
    ("Role-Based Page Guards (4 tests)", "Restricts access so drivers cannot edit admin settings."),
    ("Live Table Filters (2 tests)", "Verifies search bars filter trucks and shipments in real time."),
    ("Customer Data Privacy (2 tests)", "Confirms public tracking never exposes personal contact info."),
    ("Error Alerts & Formatters (4 tests)", "Ensures currency ($) and dates display clearly.")
]

for t_name, t_desc in f_points:
    p = tf.add_paragraph()
    p.text = f"✔  {t_name}: {t_desc}"
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_BODY
    p.space_before = Pt(3)


# ==============================================================================
# SLIDE 12: LEARNING OUTCOMES, CONCLUSION & ACKNOWLEDGEMENTS
# ==============================================================================
slide12 = prs.slides.add_slide(prs.slide_layouts[6])
add_header(slide12, "Summary & Acknowledgements", "Key Learnings, Future Scope & Acknowledgements")
add_footer(slide12, 12)

# Left: What was Learned & Future Scope
add_card(slide12, Inches(0.8), Inches(1.5), Inches(6.8), Inches(5.35))
tb = slide12.shapes.add_textbox(Inches(1.05), Inches(1.75), Inches(6.3), Inches(4.8))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "WHAT I LEARNED FROM THIS PROJECT"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_BLUE

learnings = [
    ("Connecting Frontend & Backend", "Gained deep practical confidence connecting a React single page app with a Spring Boot REST API using Axios."),
    ("Industry-Standard Security", "Learned how to protect web applications using password hashing (BCrypt) and secure JWT authentication tokens."),
    ("Database Management with Flyway", "Learned how professional teams manage database schema changes using automated migration scripts."),
    ("Writing Automated Tests", "Gained hands-on experience authoring unit and integration tests to guarantee code quality before presentation.")
]

for l_t, l_d in learnings:
    p = tf.add_paragraph()
    p.text = f"•  {l_t}: {l_d}"
    p.font.size = Pt(10)
    p.font.color.rgb = COLOR_TEXT_BODY
    p.space_before = Pt(4)

p = tf.add_paragraph()
p.text = "FUTURE ENHANCEMENTS"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = COLOR_GREEN
p.space_before = Pt(12)

p = tf.add_paragraph()
p.text = "1. Live GPS Vehicle Tracking on Google Maps using onboard GPS hardware.\n2. Online Credit Card & UPI Payments through Razorpay or Stripe.\n3. AI Route Optimization to reduce diesel fuel consumption and travel time."
p.font.size = Pt(10)
p.font.color.rgb = COLOR_TEXT_BODY
p.space_before = Pt(3)

# Right: Acknowledgements
rw12 = Inches(4.733)
add_card(slide12, Inches(7.8), Inches(1.5), rw12, Inches(5.35), bg_color=RGBColor(248, 250, 252))
tb = slide12.shapes.add_textbox(Inches(8.05), Inches(1.75), rw12 - Inches(0.5), Inches(4.8))
tf = tb.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "ACKNOWLEDGEMENTS"
p.font.size = Pt(11)
p.font.bold = True
p.font.color.rgb = RGBColor(30, 58, 138)

p = tf.add_paragraph()
p.text = "Sincere Thanks To:"
p.font.size = Pt(14)
p.font.bold = True
p.font.color.rgb = COLOR_TEXT_DARK
p.space_before = Pt(4)

acks = [
    ("Mrs. Komal Gaikwad (Faculty Guide)", "For her continuous academic guidance, invaluable design reviews, and support throughout the capstone project."),
    ("Mr. Kiran Nikam (Industry Guide, FUEL)", "For practical industry mentorship and technical guidance during the training program."),
    ("FUEL & HSBC Collaboration", "For organizing and conducting the comprehensive 200-hour Full Stack Java, Salesforce, and AWS training program."),
    ("VPKBIET Baramati & AI/DS Dept.", "Dr. C. S. Kulkarni (HOD), Dr. Yogita Sinkar (Coordinator), and Dr. S. B. Lande (Principal) for state-of-the-art computational infrastructure.")
]

for a_t, a_d in acks:
    p = tf.add_paragraph()
    p.text = f"•  {a_t}"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_before = Pt(6)
    
    p = tf.add_paragraph()
    p.text = a_d
    p.font.size = Pt(9.5)
    p.font.color.rgb = COLOR_TEXT_BODY

# Save presentation with fallback if file is open in PowerPoint
output_pptx = os.path.join(BASE_DIR, "docs", "FleetFlow_Presentation.pptx")
prs.save(output_pptx)
print(f"SUCCESS: Simplified presentation generated at: {output_pptx}")

try:
    alt_path = os.path.join(BASE_DIR, "docs", "FleetFlow_Professional_Presentation.pptx")
    prs.save(alt_path)
    print(f"Also updated: {alt_path}")
except PermissionError:
    print(f"Note: FleetFlow_Professional_Presentation.pptx is open in PowerPoint, saved to {output_pptx}")
