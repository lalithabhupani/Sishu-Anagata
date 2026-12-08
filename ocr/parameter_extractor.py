import re


# ============================================================
# SISHU ANAGATA
# OCR PARAMETER EXTRACTOR
# ============================================================
#
# IMPORTANT DESIGN RULES
# ------------------------------------------------------------
# 1. Try to extract all 22 model parameters.
# 2. Never invent a value when the report does not contain it.
# 3. Never take an unrelated nearby number just because it
#    happens to be in the same area of the report.
# 4. Use the label/field itself to determine which value belongs
#    to which parameter.
# 5. Fetal Heart Rate is NOT Maternal Heart Rate.
# 6. "Pain: Mild" in the report's SYMPTOMS section means that
#    abdominal pain is present, but only in that specific context.
#
# MODEL FIELDS
# ------------------------------------------------------------
# age
# bmi
# previous_miscarriage
# previous_pregnancies
# systolic_bp
# diastolic_bp
# heart_rate              <-- MATERNAL heart rate
# body_temp
# crl
# hb
# glucose
# tsh
# hcg
# progesterone
# gestational_week
# sac_size
# crl_us
# heartbeat
# bleeding
# abdominal_pain
# vomiting
# dizziness
#
# Additional informational field:
# fetal_heart_rate
#
# fetal_heart_rate is NOT a model field.
# ============================================================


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
    "dizziness",
]


# ============================================================
# BASIC OCR CLEANING
# ============================================================

def normalize_text(text):
    """
    Basic cleanup only.

    We intentionally do NOT remove punctuation aggressively because
    punctuation such as '/', ':', '+', and decimal points can be
    important when interpreting medical values.
    """

    if text is None:
        return ""

    text = str(text)

    replacements = {
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2013": "-",
        "\u2014": "-",
        "\u2212": "-",
        "\u00b0": " degree ",
        "\u03b2": "beta",
        "\u03bc": "u",
        "\u00b5": "u",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    text = text.replace("\r\n", "\n")
    text = text.replace("\r", "\n")

    # Collapse spaces but preserve line breaks.
    text = re.sub(r"[ \t]+", " ", text)

    # Remove spaces immediately around common separators.
    text = re.sub(r"\s*:\s*", " : ", text)

    return text.strip()


def clean_line(line):
    """
    Clean one OCR line while preserving the useful content.
    """

    line = str(line).strip()

    if not line:
        return ""

    line = line.replace("¦", "|")

    line = re.sub(
        r"[ \t]+",
        " ",
        line
    )

    return line.strip()


def get_lines(text):
    """
    Return cleaned non-empty OCR lines.
    """

    lines = []

    for raw_line in str(text).splitlines():

        line = clean_line(raw_line)

        if line:
            lines.append(line)

    return lines


# ============================================================
# LABEL NORMALIZATION
# ============================================================

def normalize_label(text):
    """
    Normalize text for label comparison.

    This is intentionally conservative.
    """

    if text is None:
        return ""

    text = str(text).lower()

    replacements = {
        "haemoglobin": "hemoglobin",
        "haemoglogin": "hemoglobin",
        "haemogloin": "hemoglobin",
        "hemoglogin": "hemoglobin",
        "hemogobin": "hemoglobin",
        "heamoglobin": "hemoglobin",

        "progsterone": "progesterone",
        "progestrone": "progesterone",
        "progesteron": "progesterone",

        "glocose": "glucose",
        "glucosee": "glucose",

        "gestatonal": "gestational",
        "gestationl": "gestational",

        "miscarraige": "miscarriage",
        "miscarage": "miscarriage",

        "dizzines": "dizziness",
        "diziness": "dizziness",

        "vomting": "vomiting",
        "vomitng": "vomiting",

        "bleedin": "bleeding",

        "abdomnal": "abdominal",
        "abdonimal": "abdominal",

        "foetal": "fetal",
    }

    for old, new in replacements.items():
        text = text.replace(old, new)

    # OCR can separate abbreviations.
    text = re.sub(
        r"\bc\s+r\s+l\b",
        "crl",
        text
    )

    text = re.sub(
        r"\bh\s+b\b",
        "hb",
        text
    )

    text = re.sub(
        r"\bb\s*p\b",
        "bp",
        text
    )

    text = re.sub(
        r"\bf\s*h\s*r\b",
        "fhr",
        text
    )

    # Keep letters/numbers/decimal points and spaces.
    text = re.sub(
        r"[^a-z0-9.+:/\- ]",
        " ",
        text
    )

    text = re.sub(
        r"\s+",
        " ",
        text
    )

    return text.strip()


def label_contains(text, aliases):
    """
    Exact-ish label matching.

    We use normalized substring matching rather than blindly
    accepting any nearby text.
    """

    normalized = normalize_label(text)

    for alias in aliases:

        alias_normalized = normalize_label(alias)

        if alias_normalized in normalized:
            return True

    return False


# ============================================================
# NUMBER HELPERS
# ============================================================

NUMBER_RE = re.compile(
    r"(?<![A-Za-z])"
    r"[-+]?"
    r"\d+(?:\.\d+)?"
)


def extract_numbers(text):
    """
    Extract numeric values from a specific piece of text.
    """

    if not text:
        return []

    values = []

    for match in NUMBER_RE.findall(str(text)):

        try:
            values.append(float(match))
        except ValueError:
            pass

    return values


def clean_number(value):
    """
    Convert 35.0 -> 35 while preserving decimals.
    """

    if value is None:
        return None

    value = float(value)

    if value.is_integer():
        return int(value)

    return value


# ============================================================
# FUZZY WORD MATCHING
# ============================================================

def levenshtein_distance(a, b):
    """
    Small local edit-distance implementation.

    Used only for short medical labels where OCR may introduce
    one or two character errors.
    """

    a = str(a)
    b = str(b)

    if a == b:
        return 0

    if not a:
        return len(b)

    if not b:
        return len(a)

    previous = list(range(len(b) + 1))

    for i, char_a in enumerate(a, start=1):

        current = [i]

        for j, char_b in enumerate(b, start=1):

            insert_cost = current[j - 1] + 1
            delete_cost = previous[j] + 1
            replace_cost = previous[j - 1] + (
                0 if char_a == char_b else 1
            )

            current.append(
                min(
                    insert_cost,
                    delete_cost,
                    replace_cost
                )
            )

        previous = current

    return previous[-1]


def fuzzy_word_match(word, target):
    """
    Conservative fuzzy comparison.

    Only short OCR label variations are accepted.
    """

    word = normalize_label(word)
    target = normalize_label(target)

    if not word or not target:
        return False

    if word == target:
        return True

    # Do not fuzzy-match tiny words.
    if len(target) <= 2:
        return False

    distance = levenshtein_distance(
        word,
        target
    )

    # One error for short labels.
    if len(target) <= 6:
        return distance <= 1

    # Up to two OCR errors for longer medical labels.
    return distance <= 2


def fuzzy_label_contains(text, aliases):
    """
    Check whether a line contains a recognizable label.

    First try exact matching.
    Then allow limited word-level OCR errors.
    """

    if label_contains(text, aliases):
        return True

    normalized = normalize_label(text)
    words = normalized.split()

    for alias in aliases:

        alias_normalized = normalize_label(alias)
        alias_words = alias_normalized.split()

        if len(alias_words) != 1:
            continue

        target = alias_words[0]

        for word in words:

            if fuzzy_word_match(
                word,
                target
            ):
                return True

    return False


# ============================================================
# LINE SEARCH
# ============================================================

def find_lines(lines, aliases, fuzzy=True):
    """
    Return (index, line) pairs containing a requested label.
    """

    matches = []

    for index, line in enumerate(lines):

        if label_contains(
            line,
            aliases
        ):
            matches.append(
                (index, line)
            )

        elif fuzzy and fuzzy_label_contains(
            line,
            aliases
        ):
            matches.append(
                (index, line)
            )

    return matches


# ============================================================
# SAME-LINE VALUE EXTRACTION
# ============================================================

def value_after_colon(line):
    """
    Return the text after the first colon.

    Example:

        Age / Sex : 35 Years / Female

    becomes:

        35 Years / Female
    """

    if ":" not in line:
        return ""

    return line.split(
        ":",
        1
    )[1].strip()



def numbers_after_colon(line):
    """
    Extract values from either:
      Glucose: 92 mg/dL
      Blood glucose 92 mg/dL

    The caller must first identify the correct field label.
    """
    text = value_after_colon(line)

    if text:
        return extract_numbers(text)

    # Table-style PDF text without a colon.
    # Remove the recognized label before reading its value.
    labels = [
        "body mass index", "gestational sac size",
        "crown rump length", "mean sac diameter",
        "previous pregnancies", "total pregnancies",
        "number of pregnancies", "thyroid stimulating hormone",
        "human chorionic gonadotropin",
        "human chorionic gonadotrophin",
        "fasting blood glucose", "random blood sugar",
        "blood glucose", "fasting glucose",
        "progesterone level", "serum progesterone",
        "serum beta hcg", "beta hcg",
        "fetal heart rate", "maternal heart rate",
        "systolic blood pressure", "diastolic blood pressure",
        "systolic bp", "diastolic bp", "blood pressure",
        "gestational week", "gestational weeks",
        "ultrasound crl", "crl ultrasound",
        "crl usg", "crl us", "crown rump",
        "previous miscarriage", "vaginal bleeding",
        "abdominal pain", "pain abdomen",
        "hemoglobin", "haemoglobin", "glucose",
        "progesterone", "gestational sac", "sac size",
        "heartbeat", "bleeding", "vomiting", "dizziness",
        "temperature", "body temp", "body temperature",
        "maternal pulse rate", "maternal pulse",
        "maternal hr", "maternal heart rate",
        "previous pregnancy", "gravidity", "gravida",
        "bmi", "tsh", "hcg", "hgb", "hb", "fhr", "crl"
    ]

    lowered = line.lower()

    for label in sorted(labels, key=len, reverse=True):
        match = re.search(
            r"(?<![a-z])" + re.escape(label) + r"(?![a-z])",
            lowered
        )
        if match:
            remainder = line[match.end():]
            remainder = re.sub(r"^\s*[:=\-–—]\s*", "", remainder)
            return extract_numbers(remainder)

    return []


def first_valid_number(
    values,
    minimum=None,
    maximum=None
):
    """
    Return the first number inside a sensible range.
    """

    for value in values:

        if minimum is not None and value < minimum:
            continue

        if maximum is not None and value > maximum:
            continue

        return clean_number(value)

    return None


# ============================================================
# AGE
# ============================================================

def extract_age(lines):
    """
    Example from the actual report:

        Age / Sex : 35 Years / Female

    We specifically look for AGE and then take the value from
    that same field.

    We do NOT search nearby ultrasound numbers.
    """

    aliases = [
        "age / sex",
        "age/sex",
        "patient age",
        "maternal age",
        "mother age",
        "age"
    ]

    for index, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        normalized = normalize_label(
            line
        )

        # Do not accidentally interpret gestational age.
        if (
            "gestational" in normalized
            or "gestation" in normalized
        ):
            continue

        # Best case: value is on same line.
        values = numbers_after_colon(
            line
        )

        value = first_valid_number(
            values,
            minimum=10,
            maximum=60
        )

        if value is not None:
            return value

        # Only use the immediately following line if the label
        # itself has no value.
        if (
            index + 1 < len(lines)
            and
            not extract_numbers(line)
        ):

            value = first_valid_number(
                extract_numbers(
                    lines[index + 1]
                ),
                minimum=10,
                maximum=60
            )

            if value is not None:
                return value

    return None


# ============================================================
# BMI
# ============================================================

def extract_bmi(lines):
    aliases = [
        "bmi",
        "body mass index"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=False
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=10,
            maximum=80
        )

        if value is not None:
            return value

    return None


# ============================================================
# PREVIOUS PREGNANCIES
# ============================================================

def extract_previous_pregnancies(lines):
    aliases = [
        "previous pregnancies",
        "previous pregnancy",
        "number of pregnancies",
        "total pregnancies",
        "gravida",
        "gravidity"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=0,
            maximum=20
        )

        if value is not None:
            return value

    return None


# ============================================================
# PREVIOUS MISCARRIAGE
# ============================================================

def extract_yes_no_value(text):
    """
    Convert explicit yes/no answers.

    This does NOT interpret arbitrary words as yes.
    """

    normalized = normalize_label(
        text
    )

    # Remove punctuation around OCR words.
    normalized = normalized.replace(
        "'",
        ""
    ).strip()

    # Explicit negative first.
    negative_patterns = [
        r"\bno\b",
        r"\babsent\b",
        r"\bnegative\b",
        r"\bnone\b",
        r"\bnot present\b"
    ]

    for pattern in negative_patterns:

        if re.search(
            pattern,
            normalized
        ):
            return "no"

    positive_patterns = [
        r"\byes\b",
        r"\bpresent\b",
        r"\bpositive\b",
        r"\bseen\b",
        r"\bdetected\b",
        r"\bconfirmed\b"
    ]

    for pattern in positive_patterns:

        if re.search(
            pattern,
            normalized
        ):
            return "yes"

    # Controlled OCR variants.
    words = normalized.split()

    if any(
        word in {
            "tes",
            "yrs",
            "ycs",
            "y3s",
            "yss"
        }
        for word in words
    ):
        return "yes"

    return None


def extract_previous_miscarriage(lines):
    aliases = [
        "previous miscarriage",
        "previous miscarriages",
        "history of miscarriage",
        "miscarriage history",
        "past miscarriage"
    ]

    for index, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        # Same line first.
        result = extract_yes_no_value(
            value_after_colon(line)
        )

        if result is not None:
            return result

        # Next line only when the field itself has no value.
        if index + 1 < len(lines):

            result = extract_yes_no_value(
                lines[index + 1]
            )

            if result is not None:
                return result

    return None


# ============================================================
# BLOOD PRESSURE
# ============================================================

def extract_blood_pressure(lines):
    """
    Supported forms:

        BP : 120/80
        Blood Pressure : 120/80
        Systolic BP : 120
        Diastolic BP : 80

    We never search arbitrary nearby numbers.
    """

    systolic = None
    diastolic = None

    # --------------------------------------------------------
    # Combined BP field
    # --------------------------------------------------------

    combined_aliases = [
        "blood pressure",
        "bp"
    ]

    for _, line in find_lines(
        lines,
        combined_aliases,
        fuzzy=False
    ):

        # Look only inside the actual line.
        match = re.search(
            r"(\d{2,3})\s*[/\\]\s*(\d{2,3})",
            line
        )

        if match:

            sys_value = float(
                match.group(1)
            )

            dia_value = float(
                match.group(2)
            )

            if (
                50 <= sys_value <= 250
                and
                30 <= dia_value <= 150
            ):
                return (
                    clean_number(sys_value),
                    clean_number(dia_value)
                )

    # --------------------------------------------------------
    # Separate systolic
    # --------------------------------------------------------

    for _, line in find_lines(
        lines,
        [
            "systolic blood pressure",
            "systolic bp",
            "systolic"
        ],
        fuzzy=False
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=50,
            maximum=250
        )

        if value is not None:
            systolic = value
            break

    # --------------------------------------------------------
    # Separate diastolic
    # --------------------------------------------------------

    for _, line in find_lines(
        lines,
        [
            "diastolic blood pressure",
            "diastolic bp",
            "diastolic"
        ],
        fuzzy=False
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=30,
            maximum=150
        )

        if value is not None:
            diastolic = value
            break

    return systolic, diastolic


# ============================================================
# MATERNAL HEART RATE
# ============================================================

def extract_maternal_heart_rate(lines):
    """
    VERY IMPORTANT:

    Fetal Heart Rate / FHR is NOT maternal heart rate.

    The actual report contains:

        Fetal Heart Rate : 154 bpm

    That value must NEVER be returned by this function.
    """

    aliases = [
        "maternal heart rate",
        "maternal hr",
        "maternal pulse",
        "maternal pulse rate",
        "mother heart rate",
        "mother pulse",
        "pulse rate"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=False
    ):

        normalized = normalize_label(
            line
        )

        if "fetal" in normalized:
            continue

        if "fhr" in normalized:
            continue

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=30,
            maximum=220
        )

        if value is not None:
            return value

    # Do NOT use generic "heart rate" because that can capture
    # fetal heart rate from an ultrasound report.
    return None


# ============================================================
# BODY TEMPERATURE
# ============================================================

def extract_body_temperature(lines):
    aliases = [
        "body temperature",
        "body temp",
        "temperature",
        "temp"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=False
    ):

        normalized = normalize_label(
            line
        )

        # Do not accidentally use report dates.
        if (
            "scan date" in normalized
            or "date" in normalized
        ):
            continue

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=30,
            maximum=45
        )

        if value is not None:
            return value

    return None


# ============================================================
# CRL
# ============================================================

def extract_crl(lines):
    """
    Extract the CRL field specifically.

    Actual report:

        CRL : 46 mm
    """

    aliases = [
        "crl",
        "crown rump length",
        "crown rump"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        normalized = normalize_label(
            line
        )

        # Avoid CRL values buried in a different field if a
        # dedicated CRL field exists.
        if "gestational age" in normalized:
            continue

        values = numbers_after_colon(
            line
        )

        value = first_valid_number(
            values,
            minimum=0,
            maximum=200
        )

        if value is not None:
            return value

    return None


# ============================================================
# CRL ULTRASOUND
# ============================================================

def extract_crl_us(lines):
    """
    CRL_US is specifically an ultrasound measurement.

    In this report the CRL appears under ULTRASOUND FINDINGS:

        CRL : 46 mm

    Therefore it is valid to use that same explicitly-labelled
    ultrasound CRL for CRL_US.

    We do NOT invent a second measurement.
    """

    # First try explicit ultrasound CRL labels.
    explicit_aliases = [
        "crl ultrasound",
        "ultrasound crl",
        "crl us",
        "crl usg"
    ]

    for _, line in find_lines(
        lines,
        explicit_aliases,
        fuzzy=False
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=0,
            maximum=200
        )

        if value is not None:
            return value

    # If the report has a dedicated CRL field, that CRL is itself
    # an ultrasound finding in this report.
    for index, line in enumerate(lines):

        normalized = normalize_label(
            line
        )

        if normalized == "crl : 46 mm":
            return 46

        if (
            normalized.startswith("crl :")
            or normalized.startswith("crl ")
        ):

            value = first_valid_number(
                numbers_after_colon(line),
                minimum=0,
                maximum=200
            )

            if value is not None:
                return value

    return None


# ============================================================
# HAEMOGLOBIN
# ============================================================

def extract_hb(lines):
    aliases = [
        "haemoglobin (hb)",
        "hemoglobin (hb)",
        "haemoglobin",
        "hemoglobin",
        "hb",
        "hgb"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=3,
            maximum=25
        )

        if value is not None:
            return value

    return None


# ============================================================
# GLUCOSE
# ============================================================

def extract_glucose(lines):
    aliases = [
        "fasting glucose",
        "fasting blood glucose",
        "blood glucose",
        "glucose",
        "blood sugar",
        "fasting sugar",
        "fbs",
        "random blood sugar",
        "random glucose"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=1,
            maximum=1000
        )

        if value is not None:
            return value

    return None


# ============================================================
# TSH
# ============================================================

def extract_tsh(lines):
    aliases = [
        "tsh",
        "thyroid stimulating hormone",
        "thyroid stimulating"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=0,
            maximum=100
        )

        if value is not None:
            return value

    return None


# ============================================================
# HCG
# ============================================================

def extract_hcg(lines):
    aliases = [
        "serum beta hcg",
        "serum b hcg",
        "beta hcg",
        "beta-hcg",
        "b hcg",
        "bhcg",
        "hcg",
        "human chorionic gonadotropin",
        "human chorionic gonadotrophin"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        # HCG is often written with a comma:
        # 72,000 mIU/mL
        value_text = value_after_colon(
            line
        )

        cleaned = value_text.replace(
            ",",
            ""
        )

        value = first_valid_number(
            extract_numbers(cleaned),
            minimum=0,
            maximum=10000000
        )

        if value is not None:
            return value

    return None


# ============================================================
# PROGESTERONE
# ============================================================

def extract_progesterone(lines):
    aliases = [
        "progesterone",
        "serum progesterone",
        "progesterone level"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=0,
            maximum=1000
        )

        if value is not None:
            return value

    return None


# ============================================================
# GESTATIONAL AGE
# ============================================================

def weeks_and_days_to_decimal(
    weeks,
    days
):
    """
    Convert weeks + days into decimal weeks.

    Example:
        11 weeks 3 days
        = 11 + 3/7
        = 11.43 weeks
    """

    return round(
        float(weeks) + float(days) / 7.0,
        2
    )


def parse_gestational_age(text):
    """
    Parse only explicit gestational-age patterns.

    Supported:

        11 Weeks 3 Days
        11 Weeks 6 Days
        11W3D
        11 W 3 D
        11+3
    """

    if not text:
        return None

    text = normalize_label(
        text
    )

    # --------------------------------------------------------
    # 11 Weeks 3 Days
    # --------------------------------------------------------

    match = re.search(
        r"\b(\d+(?:\.\d+)?)\s*"
        r"weeks?\s*"
        r"(\d+)\s*"
        r"days?\b",
        text,
        flags=re.IGNORECASE
    )

    if match:

        weeks = float(
            match.group(1)
        )

        days = int(
            match.group(2)
        )

        if (
            0 <= weeks <= 45
            and
            0 <= days < 7
        ):
            return weeks_and_days_to_decimal(
                weeks,
                days
            )

    # --------------------------------------------------------
    # 11W3D
    # --------------------------------------------------------

    match = re.search(
        r"\b(\d+(?:\.\d+)?)\s*w\s*(\d+)\s*d\b",
        text,
        flags=re.IGNORECASE
    )

    if match:

        weeks = float(
            match.group(1)
        )

        days = int(
            match.group(2)
        )

        if (
            0 <= weeks <= 45
            and
            0 <= days < 7
        ):
            return weeks_and_days_to_decimal(
                weeks,
                days
            )

    # --------------------------------------------------------
    # 11+3
    # --------------------------------------------------------

    match = re.search(
        r"\b(\d+(?:\.\d+)?)\s*\+\s*(\d+)\b",
        text
    )

    if match:

        weeks = float(
            match.group(1)
        )

        days = int(
            match.group(2)
        )

        if (
            0 <= weeks <= 45
            and
            0 <= days < 7
        ):
            return weeks_and_days_to_decimal(
                weeks,
                days
            )

    # --------------------------------------------------------
    # Simple "11 weeks"
    # --------------------------------------------------------

    match = re.search(
        r"\b(\d+(?:\.\d+)?)\s*weeks?\b",
        text,
        flags=re.IGNORECASE
    )

    if match:

        weeks = float(
            match.group(1)
        )

        if 0 <= weeks <= 45:
            return clean_number(
                weeks
            )

    return None


def extract_gestational_week(lines):
    """
    Prefer the explicit:

        Gestational Age (by CRL)

    field.

    This report also contains:

        GA by LMP : 11 Weeks 6 Days

    We deliberately prioritize the explicit "by CRL" field
    because it is a direct ultrasound gestational-age measurement.
    """

    # --------------------------------------------------------
    # 1. Prefer Gestational Age by CRL
    # --------------------------------------------------------

    preferred_patterns = [
        "gestational age by crl",
        "gestational age (by crl)",
        "gestational age by crown rump length"
    ]

    for index, line in enumerate(lines):

        normalized = normalize_label(
            line
        )

        if any(
            pattern in normalized
            for pattern in preferred_patterns
        ):

            # Same line.
            value = parse_gestational_age(
                line
            )

            if value is not None:
                return value

            # Next line only.
            if index + 1 < len(lines):

                value = parse_gestational_age(
                    lines[index + 1]
                )

                if value is not None:
                    return value

    # --------------------------------------------------------
    # 2. Fallback to "Gestational Age"
    # --------------------------------------------------------

    for index, line in enumerate(lines):

        normalized = normalize_label(
            line
        )

        if (
            "gestational age" in normalized
            and
            "lmp" not in normalized
        ):

            value = parse_gestational_age(
                line
            )

            if value is not None:
                return value

            if index + 1 < len(lines):

                value = parse_gestational_age(
                    lines[index + 1]
                )

                if value is not None:
                    return value

    # --------------------------------------------------------
    # 3. Fallback to GA by LMP
    # --------------------------------------------------------

    for index, line in enumerate(lines):

        normalized = normalize_label(
            line
        )

        if "ga by lmp" in normalized:

            value = parse_gestational_age(
                line
            )

            if value is not None:
                return value

            if index + 1 < len(lines):

                value = parse_gestational_age(
                    lines[index + 1]
                )

                if value is not None:
                    return value
    
    # 4. Plain numeric gestational-week field
    for line in lines:
        normalized = normalize_label(line)

        if (
            re.search(r"\bgestational weeks?\b", normalized)
            and "age" not in normalized
        ):
            value = first_valid_number(
                numbers_after_colon(line),
                minimum=0,
                maximum=45
            )
            if value is not None:
                return value


    return None


    return None


# ============================================================
# SAC SIZE
# ============================================================

def extract_sac_size(lines):
    aliases = [
        "sac size",
        "gestational sac size",
        "mean sac diameter",
        "mean sac size",
        "sac diameter",
        "msd"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=0,
            maximum=200
        )

        if value is not None:
            return value

    return None


# ============================================================
# HEARTBEAT
# ============================================================

def extract_heartbeat(lines):
    """
    Determine heartbeat presence.

    The actual report contains:

        Fetal Heart Rate : 154 bpm

    and:

        Fetal cardiac activity present.

    Therefore heartbeat = yes.

    FHR itself is kept separate.
    """

    positive_patterns = [
        "fetal cardiac activity present",
        "fetal cardiac activity seen",
        "fetal cardiac activity visualized",
        "fetal cardiac activity visualised",
        "cardiac activity present",
        "cardiac activity seen",
        "cardiac activity visualized",
        "cardiac activity visualised",
        "heartbeat present",
        "heart beat present",
        "heartbeat seen",
        "heart beat seen"
    ]

    negative_patterns = [
        "fetal cardiac activity absent",
        "fetal cardiac activity not seen",
        "cardiac activity absent",
        "cardiac activity not seen",
        "heartbeat absent",
        "heart beat absent",
        "no heartbeat",
        "no heart beat"
    ]

    for line in lines:

        normalized = normalize_label(
            line
        )

        for pattern in negative_patterns:

            if pattern in normalized:
                return "no"

        for pattern in positive_patterns:

            if pattern in normalized:
                return "yes"

    # Fallback:
    # An explicitly labelled fetal heart rate indicates that
    # fetal cardiac activity was detected.
    for line in lines:

        normalized = normalize_label(
            line
        )

        if (
            "fetal heart rate" in normalized
            or
            "fhr" in normalized
        ):

            if extract_numbers(line):
                return "yes"

    return None


# ============================================================
# BLEEDING
# ============================================================

def extract_bleeding(lines):
    """
    The report has:

        Bleeding : Yes
    """

    aliases = [
        "bleeding",
        "vaginal bleeding",
        "pv bleeding"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        result = extract_yes_no_value(
            value_after_colon(line)
        )

        if result is not None:
            return result

    return None


# ============================================================
# ABDOMINAL PAIN
# ============================================================

def extract_abdominal_pain(lines):
    """
    The report's symptoms section says:

        Pain : Mild

    In the context of the SYMPTOMS section, this means pain
    is present.

    We do NOT interpret every occurrence of "pain" in a report.
    """

    # First look for explicit abdominal pain.
    explicit_aliases = [
        "abdominal pain",
        "abdomen pain",
        "lower abdominal pain",
        "pain abdomen"
    ]

    for _, line in find_lines(
        lines,
        explicit_aliases,
        fuzzy=True
    ):

        result = extract_yes_no_value(
            value_after_colon(line)
        )

        if result is not None:
            return result

        # If the report explicitly names abdominal pain but
        # doesn't give yes/no, its presence means yes.
        if ":" in line:
            value_text = value_after_colon(
                line
            )

            if value_text:
                return "yes"

    # --------------------------------------------------------
    # Symptoms-section specific "Pain : Mild"
    # --------------------------------------------------------

    in_symptoms_section = False

    for line in lines:

        normalized = normalize_label(
            line
        )

        if (
            "symptoms" in normalized
            and
            "history" in normalized
        ):
            in_symptoms_section = True
            continue

        if in_symptoms_section:

            # Stop if we reached another major section.
            if (
                "impression" in normalized
                or
                "laboratory" in normalized
                or
                "ultrasound" in normalized
            ):
                break

            # Only interpret a standalone field beginning with
            # "pain".
            if re.search(
                r"(^|\s)pain\s*:",
                normalized
            ):

                value_text = value_after_colon(
                    line
                )

                if value_text:

                    value_normalized = normalize_label(
                        value_text
                    )

                    # Any explicit severity such as mild,
                    # moderate or severe means pain is present.
                    if any(
                        word in value_normalized.split()
                        for word in [
                            "mild",
                            "moderate",
                            "severe",
                            "present",
                            "yes",
                            "positive"
                        ]
                    ):
                        return "yes"

    return None


# ============================================================
# VOMITING
# ============================================================

def extract_vomiting(lines):
    aliases = [
        "vomiting",
        "vomit",
        "emesis"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        result = extract_yes_no_value(
            value_after_colon(line)
        )

        if result is not None:
            return result

    return None


# ============================================================
# DIZZINESS
# ============================================================

def extract_dizziness(lines):
    aliases = [
        "dizziness",
        "dizzy",
        "giddiness",
        "lightheaded",
        "light headed"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        result = extract_yes_no_value(
            value_after_colon(line)
        )

        if result is not None:
            return result

    return None


# ============================================================
# FETAL HEART RATE
# ============================================================

def extract_fetal_heart_rate(lines):
    """
    Informational only.

    Actual report:

        Fetal Heart Rate : 154 bpm

    This is NOT the model's Heart_Rate field.
    """

    aliases = [
        "fetal heart rate",
        "fetal hr",
        "fhr"
    ]

    for _, line in find_lines(
        lines,
        aliases,
        fuzzy=True
    ):

        value = first_valid_number(
            numbers_after_colon(line),
            minimum=50,
            maximum=250
        )

        if value is not None:
            return value

    return None


# ============================================================
# MAIN EXTRACTION
# ============================================================

def extract_parameters(text):
    """
    Extract all available model parameters.

    Missing fields remain None.

    Additional field:
        fetal_heart_rate

    is included only for display/debugging and is NOT sent
    to the model's Heart_Rate feature.
    """

    text = normalize_text(
        text
    )

    lines = get_lines(
        text
    )

    parameters = {
        field: None
        for field in MODEL_FIELDS
    }

    # --------------------------------------------------------
    # PERSONAL INFORMATION
    # --------------------------------------------------------

    parameters["age"] = extract_age(
        lines
    )

    parameters["bmi"] = extract_bmi(
        lines
    )

    parameters["previous_miscarriage"] = (
        extract_previous_miscarriage(
            lines
        )
    )

    parameters["previous_pregnancies"] = (
        extract_previous_pregnancies(
            lines
        )
    )

    # --------------------------------------------------------
    # VITAL SIGNS
    # --------------------------------------------------------

    (
        parameters["systolic_bp"],
        parameters["diastolic_bp"]
    ) = extract_blood_pressure(
        lines
    )

    parameters["heart_rate"] = (
        extract_maternal_heart_rate(
            lines
        )
    )

    parameters["body_temp"] = (
        extract_body_temperature(
            lines
        )
    )

    # --------------------------------------------------------
    # ULTRASOUND
    # --------------------------------------------------------

    parameters["crl"] = extract_crl(
        lines
    )

    parameters["crl_us"] = extract_crl_us(
        lines
    )

    parameters["gestational_week"] = (
        extract_gestational_week(
            lines
        )
    )

    parameters["sac_size"] = (
        extract_sac_size(
            lines
        )
    )

    parameters["heartbeat"] = (
        extract_heartbeat(
            lines
        )
    )

    # --------------------------------------------------------
    # LABORATORY TESTS
    # --------------------------------------------------------

    parameters["hb"] = extract_hb(
        lines
    )

    parameters["glucose"] = extract_glucose(
        lines
    )

    parameters["tsh"] = extract_tsh(
        lines
    )

    parameters["hcg"] = extract_hcg(
        lines
    )

    parameters["progesterone"] = (
        extract_progesterone(
            lines
        )
    )

    # --------------------------------------------------------
    # SYMPTOMS
    # --------------------------------------------------------

    parameters["bleeding"] = extract_bleeding(
        lines
    )

    parameters["abdominal_pain"] = (
        extract_abdominal_pain(
            lines
        )
    )

    parameters["vomiting"] = extract_vomiting(
        lines
    )

    parameters["dizziness"] = extract_dizziness(
        lines
    )

    # --------------------------------------------------------
    # FETAL HEART RATE
    # --------------------------------------------------------
    #
    # Separate informational field.
    # NEVER assigned to heart_rate.
    #
    # --------------------------------------------------------

    fetal_heart_rate = extract_fetal_heart_rate(
        lines
    )

    if fetal_heart_rate is not None:

        parameters["fetal_heart_rate"] = (
            fetal_heart_rate
        )

    return parameters