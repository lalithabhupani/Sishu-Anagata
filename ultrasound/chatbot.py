from flask import jsonify

GLOSSARY = {
    "lateral ventricle": "The lateral ventricles are fluid-filled spaces inside the brain. They contain cerebrospinal fluid and may be visible in some fetal ultrasound views.",
    "ventricle": "A ventricle is a fluid-filled space in the brain. Fetal brain ultrasound images can show ventricles depending on the imaging view.",
    "thalami": "The thalami are paired structures located deep within the brain and can be visible in standard fetal brain ultrasound views.",
    "thalamus": "The thalamus is a deep brain structure. The thalami can be seen in certain fetal ultrasound views.",
    "third ventricle": "The third ventricle is a small fluid-filled space in the center of the brain and may be visible in some fetal brain views.",
    "vermis": "The vermis is the central part of the cerebellum at the back of the brain and may be visible in posterior fossa views.",
    "cerebellum": "The cerebellum is a structure at the back of the brain involved in coordination and balance and can be assessed in fetal brain ultrasound views.",
    "cerebral hemispheres": "The cerebral hemispheres are the two large sides of the brain and can be visible in fetal head ultrasound images.",
    "imaging plane": "The imaging plane describes the direction or section through which the ultrasound image was obtained, such as transverse or sagittal.",
    "transverse": "A transverse plane is a cross-sectional view. It can be used to examine structures such as the fetal head.",
    "sagittal": "A sagittal plane is a lengthwise view that divides a structure into left and right portions.",
    "coronal": "A coronal plane is a front-to-back section that shows structures from another anatomical direction.",
    "biometric measurements": "Biometric measurements are measurable fetal or anatomical values used during ultrasound assessment.",
    "biometric measurement": "A biometric measurement is a measurable fetal or anatomical value obtained from an ultrasound image or examination.",
    "gestational age": "Gestational age describes how far a pregnancy has progressed, usually expressed in weeks and days.",
    "image quality": "Image quality describes how clearly the relevant anatomy can be seen in an ultrasound image.",
    "anatomical structures": "Anatomical structures are body structures that can be identified in an ultrasound image.",
    "observations": "Observations are descriptions of visible information identified from the uploaded image.",
    "normality assessment": "A normality assessment here means an image-based observation from the model. It is not a medical diagnosis.",
    "fetal heart rate": "Fetal heart rate is the baby's heartbeat rate. A reliable value should come from the appropriate clinical measurement or report.",
    "fhr": "FHR stands for fetal heart rate.",
    "crl": "CRL stands for Crown-Rump Length, a fetal measurement commonly used in early pregnancy ultrasound.",
    "crown-rump length": "Crown-Rump Length is a measurement from the top of the fetal head to the bottom of the torso, commonly used in early pregnancy.",
    "gestational sac": "The gestational sac is an early pregnancy structure visible on ultrasound. Its appearance changes as pregnancy develops.",
    "sac size": "Sac size refers to a measurement of the gestational sac when it is visible and measurable.",
    "ultrasound": "Ultrasound is an imaging method that uses sound waves to create images of structures inside the body.",
    "fetus": "The fetus is the developing baby during pregnancy after the early embryonic stage.",
    "fetal": "Fetal means relating to the fetus.",
    "anatomy": "Anatomy refers to the body's structures and how they are arranged."
}


def explain_term(question):
    q = " ".join(question.lower().strip().split())

    if not q:
        return jsonify({
            "success": False,
            "answer": "Please enter a term or question."
        }), 400

    matches = [
        (term, answer)
        for term, answer in GLOSSARY.items()
        if term in q
    ]

    if matches:
        _, answer = max(matches, key=lambda x: len(x[0]))
        return jsonify({"success": True, "answer": answer})

    return jsonify({
        "success": True,
        "answer": (
            "I can explain terms such as lateral ventricle, thalami, "
            "third ventricle, vermis, cerebellum, imaging plane, "
            "gestational age, CRL, FHR and biometric measurements. "
            "Please ask about one of these terms."
        )
    })
