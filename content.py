"""Single source of truth for the marketing site's copy-level configuration.

Everything that is likely to change (release status, store links, contact
details, FAQ answers) lives here, so the templates never hard-code it. Only describe capabilities the
app actually ships — see the Flutter client (lib/features/*) before adding
anything to FEATURES or FAQ.
"""

# --- Release status -------------------------------------------------------
# The app is public on Google Play (Android) and the Microsoft Store (Windows).
# The status badge and every "get the app" button read from here.
RELEASE = {
    "label": "Available for Android and Windows",
}

APP_LINKS = {
    "play_store": "https://play.google.com/store/apps/details?id=com.schoolinstat.app",
    # No region or language in the link: the store picks the visitor's own.
    "microsoft_store": "https://apps.microsoft.com/detail/9NZ9ZQK3G16C",
}

CONTACT_EMAIL = "eliud.marierie@gmail.com"

SITE = {
    "name": "School in Stats",
    "title": "School in Stats — Simplify Marks Processing and Academic Reports",
    "description": (
        "School in Stats is a marks app for teachers. Enter marks once and get "
        "totals, means, positions, CBC performance levels, class mark sheets and "
        "student reports — even when you're offline."
    ),
    "tagline": "Spend less time processing marks. More time teaching.",
}

TRUST_POINTS = [
    ("users", "Built for teachers"),
    ("wifi-off", "Works offline"),
    ("award", "CBC performance levels"),
    ("file-text", "PDF & Excel reports"),
    ("languages", "English & Kiswahili"),
]

# The routine most teachers do by hand today. `auto` marks the steps
# School in Stats takes over.
MANUAL_WORKFLOW = [
    ("Collect marks", False),
    ("Enter marks", False),
    ("Calculate totals", True),
    ("Work out averages", True),
    ("Assign grades", True),
    ("Rank positions", True),
    ("Prepare reports", True),
    ("Recheck everything", True),
]

HOW_IT_WORKS = [
    ("layers", "Set up your class", "Create your class and its streams — up to eight per class."),
    ("user-plus", "Add students and subjects", "List your learners once. They stay organised by stream."),
    ("edit", "Enter marks", "Pick an exam and a subject, then type in each learner's score."),
    ("calculator", "Let the app do the maths", "Totals, means, positions and performance levels are worked out for you."),
    ("file-text", "Generate reports", "Produce a class mark sheet or student reports, ready to print or share."),
]

FEATURES = [
    ("layers", "Classes and streams",
     "Organise your school into classes, and each class into streams, the way your timetable already works."),
    ("users", "Student records",
     "Keep every learner's details and marks together, organised by stream."),
    ("edit", "Quick marks entry",
     "Enter scores subject by subject for each exam, with every learner listed in one place."),
    ("calculator", "Automatic calculations",
     "Totals, means and class positions are calculated for you — no formulas, no rechecking."),
    ("award", "CBC performance levels",
     "Marks are mapped to performance levels from EE1 to BE2, with points, in line with CBC reporting."),
    ("bar-chart", "Class analytics",
     "See the class mean, pass rate, subject performance, grade distribution and learners who need support."),
    ("sheet", "Class mark sheets",
     "A full class mark list with totals, positions, subject means and a rating key, plus boys-only and girls-only mark sheets."),
    ("file-text", "Student reports",
     "An assessment summary report for each learner, ready to print or share with parents."),
    ("download", "Excel and PDF",
     "Generate results as a PDF to print or share, and as an Excel file when you need to work with them elsewhere."),
    ("wifi-off", "Works offline",
     "Keep entering marks without internet. Your changes sync once you're back online."),
    ("user-plus", "Work with other teachers",
     "Invite subject teachers to a stream so they can enter marks for their own subjects."),
    ("languages", "English and Kiswahili",
     "Use the app in the language you're most comfortable with."),
]

CBC_LEVELS = [
    ("EE1", "90–99", "4.0", "Exceeding expectation"),
    ("EE2", "75–89", "3.5", "Exceeding expectation"),
    ("ME1", "58–74", "3.0", "Meeting expectation"),
    ("ME2", "41–57", "2.5", "Meeting expectation"),
    ("AE1", "31–40", "2.0", "Approaching expectation"),
    ("AE2", "21–30", "1.5", "Approaching expectation"),
    ("BE1", "11–20", "1.0", "Below expectation"),
    ("BE2", "1–10", "0.5", "Below expectation"),
]

FOR_TEACHERS = [
    "No more adding up columns and recalculating averages by hand",
    "Marks, learners and subjects organised in one place",
    "Mark sheets and student reports without retyping a single mark",
    "Keep working when the network drops",
    "Share the workload — subject teachers enter their own marks",
]

FOR_SCHOOLS = [
    ("check-square", "Consistency",
     "Every class is processed with the same performance levels and the same calculations."),
    ("eye", "Visibility",
     "Class and stream analytics show how each subject and learner is performing."),
    ("clock", "Efficiency",
     "Less time spent on repetitive marks processing at the end of every exam."),
    ("layers", "Organisation",
     "School, classes, streams, subjects and learners, structured the same way throughout."),
]

TRUST = [
    ("lock", "Secure sign-in",
     "Sign in with email and password, or with your Google account on Android."),
    ("shield", "Controlled access",
     "Class teachers own their streams. Invited teachers can only enter marks for the stream they were invited to."),
    ("heart", "Your data isn't sold",
     "School data is shared only with the school that owns the account and the providers needed to run the service."),
    ("trash", "Deletion on request",
     "You can ask us to delete your account and its data at any time."),
]

FAQ = [
    ("What is School in Stats?",
     "School in Stats is a marks app for teachers. You enter your learners' marks, and it calculates "
     "totals, means, positions and CBC performance levels, shows class analytics, and generates class "
     "mark sheets and student reports."),
    ("Who is it designed for?",
     "Class teachers, subject teachers and the people who manage marks in a school — heads of "
     "department, academic coordinators and administrators."),
    ("Can I use it without internet?",
     "Yes. Marks you enter are saved on your phone, so you can keep working without a connection. "
     "When you're back online, your changes sync automatically. You need a connection to create your "
     "account and sign in."),
    ("Can I generate reports?",
     "Yes. You can generate a full class mark list, boys-only and girls-only mark sheets, and a junior "
     "school assessment summary report for each learner — as PDFs to print or share, and as Excel."),
    ("Can I manage more than one class?",
     "Yes. A school can have several classes, and each class can have up to eight streams."),
    ("Is it suitable for primary and junior schools?",
     "Yes. School in Stats uses CBC performance levels (EE1 to BE2), and the student report is laid out "
     "as a junior school assessment summary."),
    ("Can other teachers enter marks for my class?",
     "Yes. A class teacher can invite subject teachers to a stream. Invited teachers can create exams "
     "and enter marks for that stream only."),
    ("Where can I get the app?",
     "School in Stats is on Google Play, for Android phones and tablets, and on the Microsoft Store, "
     "for Windows computers. Search for School in Stats in either store, or use the buttons on this page."),
    ("How much does it cost?",
     "Setting up classes, entering marks and previewing reports is free. Downloading a mark sheet or "
     "student reports costs a small fee per document, paid with M-Pesa, and the app shows the price "
     "before you pay. For a plan that covers your whole school, contact us."),
    ("How is my data handled?",
     "Your school's data is used only to run the app. We don't sell personal information, and you can "
     "ask us to delete your account and data at any time. See our Privacy Policy for details."),
]
