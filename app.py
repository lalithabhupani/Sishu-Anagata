import hashlib

import os

import secrets

import tempfile
import re

import numpy as np
import joblib
import tensorflow as tf

from ultrasound.fada_engine import analyze_ultrasound

from ultrasound.chatbot import explain_term

from ocr.ocr_engine import extract_text

from ocr.parameter_extractor import extract_parameters

from ocr.validator import validate_parameters

from cryptography.fernet import Fernet

try:

    import resend

except ImportError:

    resend = None

from datetime import datetime, timedelta, timezone

from functools import wraps



from dotenv import load_dotenv

from flask import (

    Flask, abort, flash, redirect, render_template,

    request, session, url_for, jsonify, send_file

)

from flask_limiter import Limiter

from flask_limiter.util import get_remote_address

from flask_mail import Mail, Message

from flask_sqlalchemy import SQLAlchemy

from flask_wtf.csrf import CSRFProtect

from werkzeug.security import check_password_hash, generate_password_hash



load_dotenv()

if resend is not None:

    resend.api_key = os.getenv("RESEND_API_KEY", "")

app = Flask(__name__)

# =========================================================
# CARE & INSIGHTS - PREGNANCY MODEL
# =========================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

PREGNANCY_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "final_federated_pregnancy_model_fixed.keras"
)

PREGNANCY_SCALER_PATH = os.path.join(
    MODEL_DIR,
    "final_scaler.pkl"
)

PREGNANCY_ENCODER_PATH = os.path.join(
    MODEL_DIR,
    "final_label_encoder.pkl"
)

MODEL_FIELDS = [
    "age",
    "bmi",
    "previous_miscarriage",
    "previous_pregnancies",
    "systolic_bp",
    "diastolic_bp",
    "heart_rate",
    "body_temp",
    "crl",
    "hb",
    "glucose",
    "tsh",
    "hcg",
    "progesterone",
    "gestational_week",
    "sac_size",
    "crl_us",
    "heartbeat",
    "bleeding",
    "abdominal_pain",
    "vomiting",
    "dizziness"
]

BINARY_FIELDS = {
    "previous_miscarriage",
    "heartbeat",
    "bleeding",
    "abdominal_pain",
    "vomiting",
    "dizziness"
}

pregnancy_model = None
pregnancy_scaler = None
pregnancy_label_encoder = None
pregnancy_model_error = None





# -----------------------------

# Core configuration

# -----------------------------

app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "")

if not app.config["SECRET_KEY"]:

    raise RuntimeError("SECRET_KEY is missing. Create a .env file before starting the app.")



app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(

    "DATABASE_URL", "sqlite:///sishu_anagata.db"

)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Secure storage for encrypted health records

HEALTH_RECORDS_FOLDER = os.path.join(

    app.instance_path,

    "encrypted_health_records"

)



os.makedirs(HEALTH_RECORDS_FOLDER, exist_ok=True)

# Session hardening

app.config["SESSION_COOKIE_HTTPONLY"] = True

app.config["SESSION_COOKIE_SAMESITE"] = "Lax"

app.config["SESSION_COOKIE_SECURE"] = (

    os.getenv("SESSION_COOKIE_SECURE", "false").lower() == "true"

)

app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(hours=2)



# Mail

app.config["MAIL_SERVER"] = os.getenv("MAIL_SERVER", "smtp.gmail.com")

app.config["MAIL_PORT"] = int(os.getenv("MAIL_PORT", "587"))

app.config["MAIL_USE_TLS"] = os.getenv("MAIL_USE_TLS", "true").lower() == "true"

app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME", "")

app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD", "")

app.config["MAIL_DEFAULT_SENDER"] = os.getenv(

    "MAIL_DEFAULT_SENDER", app.config["MAIL_USERNAME"]

)



db = SQLAlchemy(app)

mail = Mail(app)

csrf = CSRFProtect(app)



ENCRYPTION_KEY = os.getenv("HEALTH_RECORD_ENCRYPTION_KEY", "")



if not ENCRYPTION_KEY:

    raise RuntimeError(

        "HEALTH_RECORD_ENCRYPTION_KEY is missing from the .env file."

    )



fernet = Fernet(ENCRYPTION_KEY.encode())



# Rate limits help slow brute-force attempts and verification abuse.

limiter = Limiter(

    key_func=get_remote_address,

    app=app,

    default_limits=["300 per hour"],

    storage_uri="memory://",

)





class User(db.Model):

    id = db.Column(db.Integer, primary_key=True)

    full_name = db.Column(db.String(120), nullable=False)

    email = db.Column(db.String(255), unique=True, nullable=False, index=True)

    contact = db.Column(db.String(20), nullable=False)

    address = db.Column(db.String(300), nullable=False)

    password_hash = db.Column(db.String(255), nullable=False)

    is_verified = db.Column(db.Boolean, default=False, nullable=False)



    # Store only a hash of the verification token.

    verification_token_hash = db.Column(db.String(64), nullable=True)

    token_expires_at = db.Column(db.DateTime(timezone=True), nullable=True)



    created_at = db.Column(

        db.DateTime(timezone=True),

        default=lambda: datetime.now(timezone.utc),

        nullable=False,

    )

class HealthRecord(db.Model):

    __tablename__ = "health_records"



    id = db.Column(db.Integer, primary_key=True)



    user_id = db.Column(

        db.Integer,

        db.ForeignKey("user.id"),

        nullable=False,

        index=True

    )



    record_type = db.Column(

        db.String(50),

        nullable=False

    )



    original_filename = db.Column(

        db.String(255),

        nullable=False

    )



    encrypted_filename = db.Column(

        db.String(255),

        nullable=False

    )



    description = db.Column(

        db.String(500),

        nullable=True

    )



    uploaded_at = db.Column(

        db.DateTime(timezone=True),

        default=lambda: datetime.now(timezone.utc),

        nullable=False

    )



    user = db.relationship(

        "User",

        backref=db.backref("health_records", lazy=True)

    )





class JournalEntry(db.Model):

    __tablename__ = "journal_entries"



    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False, index=True)

    entry_text = db.Column(db.Text, nullable=False)

    mood = db.Column(db.String(50), nullable=True)

    created_at = db.Column(db.DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)



    user = db.relationship("User", backref=db.backref("journal_entries", lazy=True))



def utcnow():

    return datetime.now(timezone.utc)





def token_hash(token):

    return hashlib.sha256(token.encode("utf-8")).hexdigest()





def login_required(view):

    @wraps(view)

    def wrapped(*args, **kwargs):

        if "user_id" not in session:

            flash("Please log in to continue.", "info")

            return redirect(url_for("login"))

        return view(*args, **kwargs)



    return wrapped





def send_verification_email(user):

    raw_token = secrets.token_urlsafe(48)



    user.verification_token_hash = token_hash(raw_token)

    user.token_expires_at = utcnow() + timedelta(minutes=30)

    db.session.commit()



    base_url = os.getenv("APP_BASE_URL", "").rstrip("/")

    if not base_url:

        raise RuntimeError("APP_BASE_URL is missing")



    verify_url = f"{base_url}/verify/{raw_token}"



    html = render_template(

        "email_verification.html",

        user=user,

        verify_url=verify_url,

    )



    # Production on Render: use Resend when RESEND_API_KEY is configured.

    if resend is not None and resend.api_key:

        params = {

            "from": os.getenv(

                "MAIL_DEFAULT_SENDER",

                "onboarding@resend.dev"

            ),

            "to": [user.email],

            "subject": "Verify your Sishu Anagata account",

            "html": html,

        }

        resend.Emails.send(params)

        return



    # Local development: fall back to Gmail SMTP / Flask-Mail.

    if not app.config.get("MAIL_USERNAME") or not app.config.get("MAIL_PASSWORD"):

        raise RuntimeError(

            "Email is not configured. Set RESEND_API_KEY for production or "

            "MAIL_USERNAME and MAIL_PASSWORD for local SMTP."

        )



    msg = Message(

        subject="Verify your Sishu Anagata account",

        recipients=[user.email],

        html=html,

    )

    mail.send(msg)





@app.after_request

def add_security_headers(response):

    # Basic browser-side hardening.

    response.headers["X-Content-Type-Options"] = "nosniff"

    response.headers["X-Frame-Options"] = "DENY"

    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

    response.headers["Permissions-Policy"] = (

        "camera=(), microphone=(), geolocation=()"

    )

    response.headers["Content-Security-Policy"] = (

        "default-src 'self'; "

        "style-src 'self' https://fonts.googleapis.com; "

        "font-src 'self' https://fonts.gstatic.com; "

        "script-src 'self'; "

        "img-src 'self' data:; "

        "frame-ancestors 'none'; "

        "base-uri 'self'; "

        "form-action 'self'"

    )



    # Only tell browsers to force HTTPS when the app is configured for it.

    if app.config["SESSION_COOKIE_SECURE"]:

        response.headers["Strict-Transport-Security"] = (

            "max-age=31536000; includeSubDomains"

        )



    return response





@app.route("/")

def home():

    return render_template("home.html")





@app.route("/about")

def about():

    return render_template("about.html")





@app.route("/demo")

def demo():

    return render_template("demo.html", demo_video_url=os.getenv("DEMO_VIDEO_URL", "").strip())





@app.route("/contact", methods=["GET", "POST"])

@limiter.limit("5 per 15 minutes", methods=["POST"])

def contact():

    contact_email = os.getenv("CONTACT_EMAIL", "sishuanagata@gmail.com").strip()

    if request.method == "POST":

        name = request.form.get("name", "").strip()

        email = request.form.get("email", "").strip()

        message = request.form.get("message", "").strip()

        if not name or not email or not message:

            flash("Please complete all contact fields.", "error")

            return render_template("contact.html", contact_email=contact_email)

        if not contact_email:

            flash("Contact email is not configured yet.", "error")

            return render_template("contact.html", contact_email=contact_email)

        try:

            msg = Message(

                subject=f"Sishu Anagata contact message from {name}",

                recipients=[contact_email],

                reply_to=email,

                body=f"Name: {name}\nEmail: {email}\n\n{message}",

            )

            mail.send(msg)

            flash("Your message has been sent successfully.", "success")

            return redirect(url_for("contact"))

        except Exception:

            flash("We could not send your message right now. Please try again later.", "error")

    return render_template("contact.html", contact_email=contact_email)





@app.route("/register", methods=["GET", "POST"])

@limiter.limit("5 per 10 minutes", methods=["POST"])

def register():

    if "user_id" in session:

        return redirect(url_for("account"))



    if request.method == "POST":

        full_name = request.form.get("full_name", "").strip()

        email = request.form.get("email", "").strip().lower()

        contact = request.form.get("contact", "").strip()

        address = request.form.get("address", "").strip()

        password = request.form.get("password", "")

        confirm_password = request.form.get("confirm_password", "")



        # Required fields

        if not full_name or not email or not contact or not address or not password:

            flash("Please fill in all required fields.", "error")

            return render_template("register.html")



        # Name validation

        if len(full_name) > 120:

            flash("Please use a shorter name.", "error")

            return render_template("register.html")



        # Email validation

        if "@" not in email or "." not in email.rsplit("@", 1)[-1]:

            flash("Please enter a valid email address.", "error")

            return render_template("register.html")



        # Contact validation

        if len(contact) < 10 or len(contact) > 15:

            flash("Please enter a valid contact number.", "error")

            return render_template("register.html")



        # Address validation

        if len(address) > 300:

            flash("Please use a shorter address.", "error")

            return render_template("register.html")



        # Password validation

        if len(password) < 8:

            flash("Password must contain at least 8 characters.", "error")

            return render_template("register.html")



        # Confirm password

        if password != confirm_password:

            flash("Passwords do not match.", "error")

            return render_template("register.html")



        # Check existing account

        existing = User.query.filter_by(email=email).first()



        if existing:

            if existing.is_verified:

                flash(

                    "An account with this email already exists. Please log in.",

                    "info"

                )

                return redirect(url_for("login"))



            # Update existing unverified account

            existing.full_name = full_name

            existing.contact = contact

            existing.address = address

            existing.password_hash = generate_password_hash(password)



            try:

                send_verification_email(existing)



                flash(

                    "A new verification email has been sent. Please check your inbox.",

                    "success"

                )



            except Exception:

                db.session.rollback()



                flash(

                    "We could not send the verification email. Check the mail settings.",

                    "error"

                )



            return redirect(url_for("login"))



        # Create new account

        user = User(

            full_name=full_name,

            email=email,

            contact=contact,

            address=address,

            password_hash=generate_password_hash(password)

        )



        db.session.add(user)

        db.session.commit()



        # Send verification email

        try:

            send_verification_email(user)



        except Exception:

            db.session.delete(user)

            db.session.commit()



            flash(

                "We could not send the verification email. "

                "Your account was not activated.",

                "error"

            )



            return render_template("register.html")



        flash(

            "Account created. Check your email and verify it within 30 minutes.",

            "success"

        )



        return redirect(url_for("login"))



    return render_template("register.html")



@app.route("/verify/<token>")

@limiter.limit("20 per hour")

def verify(token):

    if len(token) > 200:

        abort(404)



    user = User.query.filter_by(verification_token_hash=token_hash(token)).first()



    if not user:

        flash("This verification link is invalid or has already been used.", "error")

        return redirect(url_for("login"))



    expires = user.token_expires_at



    # SQLite may return timezone-aware DateTime columns as naive datetimes.

    if expires and expires.tzinfo is None:

        expires = expires.replace(tzinfo=timezone.utc)



    if not expires or expires < utcnow():

        user.verification_token_hash = None

        user.token_expires_at = None

        db.session.commit()

        flash("This verification link has expired. Request a new one.", "error")

        return redirect(url_for("login"))



    user.is_verified = True

    user.verification_token_hash = None

    user.token_expires_at = None

    db.session.commit()



    flash("Email verified successfully. You can now log in.", "success")

    return redirect(url_for("login"))





@app.route("/resend-verification", methods=["POST"])

@limiter.limit("3 per 15 minutes")

def resend_verification():

    email = request.form.get("email", "").strip().lower()

    user = User.query.filter_by(email=email).first()



    # Intentionally generic response to avoid revealing registered emails.

    if user and not user.is_verified:

        try:

            send_verification_email(user)

        except Exception:

            db.session.rollback()



    flash(

        "If the account needs verification, a new email has been sent.",

        "info",

    )

    return redirect(url_for("login"))





@app.route("/login", methods=["GET", "POST"])

@limiter.limit("10 per 10 minutes", methods=["POST"])

def login():

    if "user_id" in session:

        return redirect(url_for("account"))



    if request.method == "POST":

        email = request.form.get("email", "").strip().lower()

        password = request.form.get("password", "")



        user = User.query.filter_by(email=email).first()



        if not user or not check_password_hash(user.password_hash, password):

            # Same message for unknown user and wrong password.

            flash("Invalid email or password.", "error")

            return render_template("login.html")



        if not user.is_verified:

            flash("Please verify your email before logging in.", "error")

            return render_template("login.html", unverified_email=user.email)



        session.clear()

        session.permanent = True

        session["user_id"] = user.id



        # Keep only the minimum display information in the session.

        session["user_name"] = user.full_name

        flash(f"Welcome back, {user.full_name}.", "success")



        return redirect(url_for("account"))



    return render_template("login.html")





# Intentionally NO dashboard is created yet.

# This is the private post-login account landing page.

@app.route("/account")

@login_required

def account():

    user = User.query.get(session["user_id"])

    if not user:

        session.clear()

        return redirect(url_for("login"))



    return render_template("account.html", user=user)



@app.route("/care-insights")

def care_insights():



    if not session.get("user_id"):

        return redirect(

            url_for("login")

        )



    return render_template(

        "care_insights.html"

    )

# =========================================================

# CARE & INSIGHTS - OCR EXTRACTION

# =========================================================



@app.route("/api/extract", methods=["POST"])

@login_required

def api_extract():



    uploaded_file = request.files.get("file")



    if not uploaded_file:

        return jsonify({

            "success": False,

            "error": "No file was uploaded."

        }), 400



    if not uploaded_file.filename:

        return jsonify({

            "success": False,

            "error": "Please select a file."

        }), 400



    filename = uploaded_file.filename.lower()



    allowed_extensions = {

        ".pdf",

        ".png",

        ".jpg",

        ".jpeg",

        ".bmp",

        ".tiff",

        ".webp"

    }



    extension = os.path.splitext(filename)[1]



    if extension not in allowed_extensions:

        return jsonify({

            "success": False,

            "error": "Unsupported file type. Please upload a PDF or image."

        }), 400



    temp_path = None



    try:



        # -------------------------------------------------

        # SAVE UPLOADED FILE TEMPORARILY

        # -------------------------------------------------



        with tempfile.NamedTemporaryFile(

            delete=False,

            suffix=extension

        ) as temp_file:



            uploaded_file.save(temp_file.name)

            temp_path = temp_file.name

                # -------------------------------------------------

        # SAVE ENCRYPTED COPY TO HEALTH HISTORY

        # -------------------------------------------------



        original_filename = uploaded_file.filename



        with open(temp_path, "rb") as source_file:

            original_data = source_file.read()



        # Encrypt the original report

        encrypted_data = fernet.encrypt(original_data)



        encrypted_filename = secrets.token_hex(32) + ".enc"



        encrypted_path = os.path.join(

            HEALTH_RECORDS_FOLDER,

            encrypted_filename

        )



        with open(encrypted_path, "wb") as encrypted_file:

            encrypted_file.write(encrypted_data)



        # Save record information

        health_record = HealthRecord(

            user_id=session["user_id"],

            record_type="Pregnancy Report",

            original_filename=original_filename,

            encrypted_filename=encrypted_filename,

            description="Uploaded through Care & Insights"

        )



        db.session.add(health_record)

        db.session.commit()

        # -------------------------------------------------

        # STEP 1: OCR

        # -------------------------------------------------



        ocr_text = extract_text(temp_path)



        if not ocr_text or not ocr_text.strip():



            return jsonify({

                "success": False,

                "error": "No readable text was found in the uploaded report."

            }), 422



        # -------------------------------------------------

        # STEP 2: EXTRACT PARAMETERS

        # -------------------------------------------------



        parameters = extract_parameters(ocr_text)



        # -------------------------------------------------

        # STEP 3: VALIDATE

        # -------------------------------------------------



        validation = validate_parameters(parameters)



        # -------------------------------------------------

        # RETURN RESULT TO JAVASCRIPT

        # -------------------------------------------------



        return jsonify({

            "success": True,

            "ocr_text": ocr_text,

            "parameters": parameters,

            "validation": validation

        })



    except Exception as e:



        app.logger.exception("OCR extraction failed")



        return jsonify({

            "success": False,

            "error": str(e)

        }), 500



    finally:



        if temp_path and os.path.exists(temp_path):



            try:

                os.remove(temp_path)

            except OSError:

                pass

@app.route("/api/predict-pregnancy", methods=["POST"])
@csrf.exempt
@login_required
def predict_pregnancy():

    try:
        data = request.get_json()

        if not data:
            return jsonify({
                "success": False,
                "error": "No prediction data received."
            }), 400

        values = []

        for field in MODEL_FIELDS:

            if field not in data:
                return jsonify({
                    "success": False,
                    "error": f"Missing field: {field}"
                }), 400

            value = data[field]

            if field in BINARY_FIELDS:
                if str(value).lower() in ["yes", "true", "1", "present"]:
                    value = 1
                else:
                    value = 0
            else:
                try:
                    value = float(value)
                except (ValueError, TypeError):
                    return jsonify({
            "success": False,
            "error": f"Invalid value for {field}: {value}"
        }), 400

            values.append(value)

        # Load federated model
        model = tf.keras.models.load_model(
            PREGNANCY_MODEL_PATH,
            compile=False
        )

        scaler = joblib.load(PREGNANCY_SCALER_PATH)
        encoder = joblib.load(PREGNANCY_ENCODER_PATH)

        X = np.array(values, dtype=np.float32).reshape(1, -1)

        X_scaled = scaler.transform(X)

        prediction = model.predict(X_scaled, verbose=0)

        probabilities = prediction[0]

        class_index = int(np.argmax(probabilities))

        predicted_class = encoder.inverse_transform(
            [class_index]
        )[0]

        class_names = [str(c) for c in encoder.classes_]
        class_probabilities = {
            cls_name: round(float(prob) * 100, 2)
            for cls_name, prob in zip(class_names, probabilities)
        }

        return jsonify({
            "success": True,
            "risk": str(predicted_class),
            "predicted_class": str(predicted_class),
            "class_index": class_index,
            "probabilities": [
                float(x) for x in probabilities
            ],
            "class_probabilities": class_probabilities,
            "class_names": class_names
        })

    except Exception as e:

        app.logger.exception("Pregnancy prediction failed")

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

# ULTRASOUND AI

# =========================================================

#===========================================

@app.route("/ultrasound", methods=["GET", "POST"])

@login_required

def ultrasound():



    result = None

    image_data = None



    if request.method == "POST":



        uploaded_file = request.files.get(

            "ultrasound_image"

        )





        if not uploaded_file or not uploaded_file.filename:



            flash(

                "Please select an ultrasound image.",

                "error"

            )



            return redirect(

                url_for("ultrasound")

            )





        extension = os.path.splitext(

            uploaded_file.filename.lower()

        )[1]





        allowed_extensions = {

            ".jpg",

            ".jpeg",

            ".png"

        }





        if extension not in allowed_extensions:



            flash(

                "Please upload a JPG, JPEG or PNG image.",

                "error"

            )



            return redirect(

                url_for("ultrasound")

            )





        temp_path = None





        try:



            # =============================================

            # SAVE TEMPORARY IMAGE

            # =============================================



            with tempfile.NamedTemporaryFile(

                delete=False,

                suffix=extension

            ) as temp_file:



                uploaded_file.save(

                    temp_file.name

                )



                temp_path = temp_file.name





            # =============================================

            # AI ANALYSIS

            # =============================================



            import time
            start_time = time.perf_counter()
            result = analyze_ultrasound(temp_path)
            elapsed = time.perf_counter() - start_time
            app.logger.info("FADA processing time: %.2f seconds",elapsed)# Determine the display status from FADA's response
            if result and result.get("success"):
                data = result.get("data", {})

                assessment = str(
                    data.get("normality_assessment", "")
                ).strip().lower()

                quality = str(
                    data.get("image_quality", "")
                ).strip().lower()

                inconclusive_terms = [
                    "unable to assess",
                    "inconclusive",
                    "uncertain",
                    "not visible",
                    "insufficient",
                    "unclear"
                ]

                review_terms = [
                    "abnormal",
                    "suspicious",
                    "potential concern",
                    "requires review",
                    "concerning"
                ]

                normal_terms = [
                    "normal",
                    "no obvious concern",
                    "no abnormality",
                    "no apparent abnormality"
                ]

                if (
                    not assessment
                    or any(term in assessment for term in inconclusive_terms)
                    or any(term in quality for term in ["poor", "inadequate", "unusable"])
                ):
                    data["assessment_status"] = "inconclusive"

                elif any(term in assessment for term in review_terms):
                    data["assessment_status"] = "review"

                elif any(term in assessment for term in normal_terms):
                    data["assessment_status"] = "no_obvious_concern"

                else:
                    data["assessment_status"] = "inconclusive"

                result["data"] = data

                

            



                # -------------------------------------------------

        # SAVE ENCRYPTED ULTRASOUND TO HEALTH HISTORY

        # -------------------------------------------------



            original_filename = uploaded_file.filename



            uploaded_file.seek(0)

            original_data = uploaded_file.read()



            # Encrypt the original ultrasound image

            encrypted_data = fernet.encrypt(original_data)



            encrypted_filename = secrets.token_hex(32) + ".enc"



            encrypted_path = os.path.join(

                HEALTH_RECORDS_FOLDER,

                encrypted_filename

            )



            with open(encrypted_path, "wb") as encrypted_file:

                encrypted_file.write(encrypted_data)



            # Save record information

            health_record = HealthRecord(

                user_id=session["user_id"],

                record_type="Ultrasound",

                original_filename=original_filename,

                encrypted_filename=encrypted_filename,

                description="Uploaded through Ultrasound"

            )



            db.session.add(health_record)

            db.session.commit()

            # =============================================

            # IMAGE PREVIEW

            # =============================================



            uploaded_file.seek(0)



            import base64



            encoded_image = base64.b64encode(

                uploaded_file.read()

            ).decode("utf-8")





            mime_type = {

                ".jpg": "image/jpeg",

                ".jpeg": "image/jpeg",

                ".png": "image/png"

            }[extension]





            image_data = (

                f"data:{mime_type};base64,"

                f"{encoded_image}"

            )





        except Exception as e:



            app.logger.exception(

                "Ultrasound analysis failed"

            )



            result = {



                "success": False,



                "error": str(e)



            }





        finally:



            if (

                temp_path

                and os.path.exists(temp_path)

            ):



                try:



                    os.remove(

                        temp_path

                    )



                except OSError:



                    pass





    return render_template(



        "ultrasound.html",



        result=result,



        image_data=image_data



    )









@app.route("/ultrasound/chat", methods=["POST"])

@login_required

def ultrasound_chat():

    question = request.form.get("question", "").strip()



    if not question:

        return jsonify({

            "success": False,

            "answer": "Please enter a term or question."

        }), 400



    if len(question) > 300:

        return jsonify({

            "success": False,

            "answer": "Please keep your question under 300 characters."

        }), 400



    return explain_term(question)





@app.route("/cravings")

@login_required

def cravings():

    return render_template("cravings.html")

@app.route("/exercise")

@login_required

def exercise():

    return render_template("exercise.html")



@app.route("/mood")

@login_required

def mood():

    return render_template("mood.html")







@app.route("/journal", methods=["POST"])

@login_required

def save_journal():

    entry_text = request.form.get("entry_text", "").strip()

    mood = request.form.get("mood", "").strip()

    if not entry_text:

        return jsonify({"success": False, "message": "Journal entry cannot be empty."}), 400

    if len(entry_text) > 1000:

        return jsonify({"success": False, "message": "Journal entry is too long."}), 400

    entry = JournalEntry(user_id=session["user_id"], entry_text=entry_text, mood=mood or None)

    db.session.add(entry)

    db.session.commit()

    return jsonify({"success": True, "message": "Journal entry saved successfully."})





@app.route("/journal/history/data", methods=["GET"])

@login_required

def journal_history_data():

    entries = (JournalEntry.query

               .filter_by(user_id=session["user_id"])

               .order_by(JournalEntry.created_at.desc())

               .all())

    return jsonify([

        {"id": e.id, "entry_text": e.entry_text, "mood": e.mood, "created_at": e.created_at.isoformat()}

        for e in entries

    ])

@app.route("/health-history/upload", methods=["POST"])

@login_required

def upload_health_record():



    uploaded_file = request.files.get("health_record")

    record_type = request.form.get("record_type", "").strip()

    description = request.form.get("description", "").strip()



    if not uploaded_file or not uploaded_file.filename:

        flash("Please select a file to upload.", "error")

        return redirect(url_for("profile"))



    if record_type not in {"Ultrasound", "Pregnancy Report", "Medical Report"}:

        flash("Please select a valid record type.", "error")

        return redirect(url_for("profile"))



    allowed_extensions = {

        ".pdf",

        ".jpg",

        ".jpeg",

        ".png"

    }



    original_filename = uploaded_file.filename

    extension = os.path.splitext(original_filename)[1].lower()



    if extension not in allowed_extensions:

        flash(

            "Only PDF, JPG, JPEG and PNG files are allowed.",

            "error"

        )

        return redirect(url_for("profile"))



    if len(description) > 500:

        flash("Description is too long.", "error")

        return redirect(url_for("profile"))



    try:

        # Read the uploaded file

        file_data = uploaded_file.read()



        # Limit file size to 10 MB

        if len(file_data) > 10 * 1024 * 1024:

            flash("File size must be less than 10 MB.", "error")

            return redirect(url_for("profile"))



        # Encrypt the file

        encrypted_data = fernet.encrypt(file_data)



        # Generate a random storage filename

        encrypted_filename = (

            secrets.token_hex(32) + ".enc"

        )



        encrypted_path = os.path.join(

            HEALTH_RECORDS_FOLDER,

            encrypted_filename

        )



        # Save encrypted file

        with open(encrypted_path, "wb") as encrypted_file:

            encrypted_file.write(encrypted_data)



        # Save record information in database

        record = HealthRecord(

            user_id=session["user_id"],

            record_type=record_type,

            original_filename=original_filename,

            encrypted_filename=encrypted_filename,

            description=description or None

        )



        db.session.add(record)

        db.session.commit()



        flash(

            "Your health record was uploaded and securely stored.",

            "success"

        )



    except Exception:

        db.session.rollback()



        # Remove encrypted file if database saving failed

        if "encrypted_path" in locals() and os.path.exists(encrypted_path):

            try:

                os.remove(encrypted_path)

            except OSError:

                pass



        app.logger.exception("Health record upload failed")



        flash(

            "We could not store your health record. Please try again.",

            "error"

        )



    return redirect(url_for("profile"))

@app.route("/health-history/<int:record_id>/view")

@login_required

def view_health_record(record_id):



    record = HealthRecord.query.filter_by(

        id=record_id,

        user_id=session["user_id"]

    ).first()



    if not record:

        abort(404)



    encrypted_path = os.path.join(

        HEALTH_RECORDS_FOLDER,

        record.encrypted_filename

    )



    if not os.path.isfile(encrypted_path):

        flash("The requested health record could not be found.", "error")

        return redirect(url_for("profile"))



    try:

        with open(encrypted_path, "rb") as encrypted_file:

            encrypted_data = encrypted_file.read()



        # Decrypt only for the authenticated owner

        decrypted_data = fernet.decrypt(encrypted_data)



        from io import BytesIO



        return send_file(

            BytesIO(decrypted_data),

            download_name=record.original_filename,

            as_attachment=False

        )



    except Exception:

        app.logger.exception("Health record decryption failed")

        flash("We could not open this health record.", "error")

        return redirect(url_for("profile"))

@app.route("/health-history/<int:record_id>/delete", methods=["POST"])

@login_required

def delete_health_record(record_id):



    record = HealthRecord.query.filter_by(

        id=record_id,

        user_id=session["user_id"]

    ).first()



    if not record:

        abort(404)



    encrypted_path = os.path.join(

        HEALTH_RECORDS_FOLDER,

        record.encrypted_filename

    )



    try:

        if os.path.isfile(encrypted_path):

            os.remove(encrypted_path)



        db.session.delete(record)

        db.session.commit()



        flash("Health record deleted successfully.", "success")



    except Exception:

        db.session.rollback()

        app.logger.exception("Health record deletion failed")

        flash("We could not delete the health record.", "error")



    return redirect(url_for("profile"))

@app.route("/profile")

@login_required

def profile():

    user = User.query.get(session["user_id"])

    if not user:

        session.clear()

        return redirect(url_for("login"))



    return render_template("profile.html", user=user)





@app.route("/logout", methods=["POST"])

@login_required

def logout():

    session.clear()

    flash("You have been logged out securely.", "success")

    return redirect(url_for("home"))





@app.errorhandler(404)

def not_found(_):

    return render_template("404.html"), 404





@app.errorhandler(429)

def too_many_requests(_):

    return render_template("429.html"), 429





with app.app_context():

    db.create_all()





if __name__ == "__main__":

    # Development only. Use HTTPS + a production WSGI server for deployment.

    app.run(debug=False)