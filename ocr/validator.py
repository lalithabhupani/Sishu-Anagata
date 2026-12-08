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


def validate_parameters(parameters):

    missing_fields = []

    for field in MODEL_FIELDS:

        value = parameters.get(field)

        if value is None or str(value).strip() == "":
            missing_fields.append(field)

    return {
        "valid": len(missing_fields) == 0,
        "missing_fields": missing_fields,
        "total_fields": len(MODEL_FIELDS),
        "filled_fields": len(MODEL_FIELDS) - len(missing_fields)
    }