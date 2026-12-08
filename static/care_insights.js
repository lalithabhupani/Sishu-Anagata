/* =========================================================
   SISHU ANAGATA — CARE & INSIGHTS
   Uses:
     POST /api/extract
     POST /api/predict-pregnancy
   ========================================================= */

const MODEL_FIELDS = [
    "age", "bmi", "previous_miscarriage", "previous_pregnancies",
    "systolic_bp", "diastolic_bp", "heart_rate", "body_temp",
    "crl", "hb", "glucose", "tsh", "hcg", "progesterone",
    "gestational_week", "sac_size", "crl_us", "heartbeat",
    "bleeding", "abdominal_pain", "vomiting", "dizziness"
];

const FIELD_META = {
    age: ["Age", "years", "maternal"],
    bmi: ["BMI", "", "maternal"],
    previous_miscarriage: ["Previous Miscarriage", "yes/no", "maternal"],
    previous_pregnancies: ["Previous Pregnancies", "count", "maternal"],
    systolic_bp: ["Systolic BP", "mmHg", "clinical"],
    diastolic_bp: ["Diastolic BP", "mmHg", "clinical"],
    heart_rate: ["Heart Rate", "bpm", "clinical"],
    body_temp: ["Body Temperature", "°C", "clinical"],
    crl: ["CRL", "mm", "fetal"],
    hb: ["Hemoglobin (Hb)", "g/dL", "clinical"],
    glucose: ["Glucose", "mg/dL", "clinical"],
    tsh: ["TSH", "mIU/L", "clinical"],
    hcg: ["hCG", "", "clinical"],
    progesterone: ["Progesterone", "", "clinical"],
    gestational_week: ["Gestational Week", "weeks", "fetal"],
    sac_size: ["Gestational Sac Size", "mm", "fetal"],
    crl_us: ["CRL — Ultrasound", "mm", "fetal"],
    heartbeat: ["Heartbeat", "yes/no", "fetal"],
    bleeding: ["Bleeding", "yes/no", "clinical"],
    abdominal_pain: ["Abdominal Pain", "yes/no", "clinical"],
    vomiting: ["Vomiting", "yes/no", "clinical"],
    dizziness: ["Dizziness", "yes/no", "clinical"]
};

const FIELD_ALIASES = {
    age: ["age", "maternal_age"],
    bmi: ["bmi", "body_mass_index"],
    previous_miscarriage: [
        "previous_miscarriage",
        "miscarriage_history",
        "prior_miscarriage"
    ],
    previous_pregnancies: [
        "previous_pregnancies",
        "pregnancies",
        "gravida"
    ],
    systolic_bp: [
        "systolic_bp",
        "systolic_blood_pressure",
        "sbp"
    ],
    diastolic_bp: [
        "diastolic_bp",
        "diastolic_blood_pressure",
        "dbp"
    ],
    heart_rate: [
        "heart_rate",
        "pulse",
        "fhr",
        "fetal_heart_rate"
    ],
    body_temp: [
        "body_temp",
        "temperature",
        "body_temperature"
    ],
    crl: [
        "crl",
        "crown_rump_length"
    ],
    hb: [
        "hb",
        "hemoglobin",
        "haemoglobin"
    ],
    glucose: [
        "glucose",
        "fasting_glucose",
        "blood_glucose"
    ],
    tsh: ["tsh"],
    hcg: [
        "hcg",
        "beta_hcg",
        "beta_hcg_level"
    ],
    progesterone: ["progesterone"],
    gestational_week: [
        "gestational_week",
        "gestational_age",
        "pregnancy_week",
        "week"
    ],
    sac_size: [
        "sac_size",
        "gestational_sac_size",
        "gs"
    ],
    crl_us: [
        "crl_us",
        "ultrasound_crl"
    ],
    heartbeat: [
        "heartbeat",
        "fetal_heartbeat"
    ],
    bleeding: [
        "bleeding",
        "vaginal_bleeding"
    ],
    abdominal_pain: ["abdominal_pain"],
    vomiting: [
        "vomiting",
        "severe_vomiting"
    ],
    dizziness: ["dizziness"]
};

const REFERENCE_RANGES = {
    hb: {
        min: 11,
        max: 15,
        unit: "g/dL"
    },

    glucose: {
        min: 70,
        max: 100,
        unit: "mg/dL"
    },

    tsh: {
        min: 0.4,
        max: 4.0,
        unit: "mIU/L"
    },

    systolic_bp: {
        min: 90,
        max: 140,
        unit: "mmHg"
    },

    diastolic_bp: {
        min: 60,
        max: 90,
        unit: "mmHg"
    },

    heart_rate: {
        min: 60,
        max: 100,
        unit: "bpm"
    },

    body_temp: {
        min: 36.1,
        max: 37.5,
        unit: "°C"
    }
};

let extractedParameters = {};
let ocrText = "";
let predictionResult = null;

const $ = (id) => document.getElementById(id);


/* =========================================================
   PAGE INITIALIZATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const fileInput = $("reportFile");
    const chooseBtn = $("chooseFileBtn");
    const extractBtn = $("extractButton");
    const uploadZone = $("uploadZone");
    const removeBtn = $("removeFile");

    chooseBtn?.addEventListener("click", () => {
        fileInput?.click();
    });

    fileInput?.addEventListener("change", () => {

        if (fileInput.files?.length) {
            setSelectedFile(fileInput.files[0]);
        }

    });

    removeBtn?.addEventListener("click", clearSelectedFile);

    uploadZone?.addEventListener("dragover", (e) => {

        e.preventDefault();

        uploadZone.classList.add("dragover");

    });

    uploadZone?.addEventListener("dragleave", () => {

        uploadZone.classList.remove("dragover");

    });

    uploadZone?.addEventListener("drop", (e) => {

        e.preventDefault();

        uploadZone.classList.remove("dragover");

        const file = e.dataTransfer.files?.[0];

        if (file) {

            const dt = new DataTransfer();

            dt.items.add(file);

            if (fileInput) {
                fileInput.files = dt.files;
            }

            setSelectedFile(file);
        }

    });

    extractBtn?.addEventListener(
        "click",
        extractReport
    );

    $("predictButton")?.addEventListener(
        "click",
        predictPregnancy
    );

    $("parameterSearch")?.addEventListener(
        "input",
        renderResultsTable
    );

    $("categoryFilter")?.addEventListener(
        "change",
        renderResultsTable
    );

    $("viewDetailsBtn")?.addEventListener(
        "click",
        () => {

            $("detailsSection")?.scrollIntoView({
                behavior: "smooth"
            });

        }
    );

    $("downloadSummaryBtn")?.addEventListener(
        "click",
        downloadSummary
    );

});


/* =========================================================
   FILE SELECTION
   ========================================================= */

function setSelectedFile(file) {

    if ($("fileName")) {
        $("fileName").textContent = file.name;
    }

    $("selectedFile")?.classList.remove("hidden");

    if ($("extractButton")) {
        $("extractButton").disabled = false;
    }

    if ($("uploadStatus")) {
        $("uploadStatus").textContent = "";
    }

}


function clearSelectedFile() {

    if ($("reportFile")) {
        $("reportFile").value = "";
    }

    $("selectedFile")?.classList.add("hidden");

    if ($("extractButton")) {
        $("extractButton").disabled = true;
    }

}


/* =========================================================
   OCR EXTRACTION
   ========================================================= */

async function extractReport() {

    const file = $("reportFile")?.files?.[0];

    if (!file) {

        setStatus(
            "Please choose a report first.",
            true
        );

        return;
    }

    if (file.size > 10 * 1024 * 1024) {

        setStatus(
            "File is larger than 10 MB.",
            true
        );

        return;
    }

    showOnly("processingSection");

    animateProcessing();

    const formData = new FormData();

    formData.append(
        "file",
        file
    );

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

const response = await fetch("/api/extract", {
    method: "POST",
    headers: {
        "X-CSRFToken": csrfToken
    },
    body: formData
});

        const data = await readJson(response);

        if (!response.ok || !data.success) {

            throw new Error(
                data.error ||
                data.message ||
                "OCR extraction failed."
            );

        }

        ocrText = data.ocr_text || "";

        extractedParameters =
            normalizeParameters(
                data.parameters || {}
            );

        buildFields();

        renderOcrText();

        $("reviewSection")?.classList.remove(
            "hidden"
        );

        $("reviewSection")?.scrollIntoView({
            behavior: "smooth"
        });

    }

    catch (error) {

        showOnly("uploadSection");

        setStatus(
            error.message,
            true
        );

    }

}


/* =========================================================
   PROCESSING ANIMATION
   ========================================================= */

function animateProcessing() {

    const steps = [
        "p1",
        "p2",
        "p3",
        "p4",
        "p5"
    ];

    const percentages = [
        15,
        35,
        55,
        75,
        90
    ];

    steps.forEach((id) => {

        $(id)?.classList.remove(
            "done"
        );

    });

    steps.forEach(
        (id, index) => {

            setTimeout(
                () => {

                    $(id)?.classList.add(
                        "done"
                    );

                    const item = $(id);

                    if (item) {

                        const span =
                            item.querySelector(
                                "span"
                            );

                        if (span) {
                            span.textContent = "✓";
                        }

                    }

                    if ($("progressFill")) {

                        $("progressFill").style.width =
                            `100%`;

                    }

                    if ($("progressPercent")) {

                        $("progressPercent").textContent =
                            `100%`;

                    }

                },
                350 + index * 500
            );

        }
    );

}


/* =========================================================
   NORMALIZE OCR PARAMETERS
   ========================================================= */

function normalizeParameters(raw) {

    const result = {};

    for (const field of MODEL_FIELDS) {

        const aliases =
            FIELD_ALIASES[field] ||
            [field];

        for (const key of aliases) {

            if (
                Object.prototype.hasOwnProperty.call(
                    raw,
                    key
                ) &&
                raw[key] !== null &&
                raw[key] !== undefined &&
                String(raw[key]).trim() !== ""
            ) {

                result[field] =
                    raw[key];

                break;
            }

        }

    }

    return result;

}


/* =========================================================
   BUILD 22 PARAMETER INPUTS
   ========================================================= */

function buildFields() {

    const grid = $("fieldsGrid");

    if (!grid) {
        return;
    }

    grid.innerHTML = "";

    MODEL_FIELDS.forEach(
        (field) => {

            const meta =
                FIELD_META[field];

            const value =
                extractedParameters[field] ??
                "";

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "field-card";

            card.dataset.category =
                meta[2];

            const label =
                document.createElement(
                    "label"
                );

            label.textContent =
                `${meta[0]}${
                    meta[1]
                        ? ` (${meta[1]})`
                        : ""
                }`;

            const input =
                document.createElement(
                    "input"
                );

            input.type = "text";

            input.id =
                `field-${field}`;

            input.value =
                value;

            input.placeholder =
                meta[1] === "yes/no"
                    ? "Yes / No"
                    : "Enter value";

            input.addEventListener(
                "input",
                () => {

                    extractedParameters[field] =
                        input.value.trim();

                }
            );

            const source =
                document.createElement(
                    "span"
                );

            source.className =
                "source";

            source.textContent =
                value === ""
                    ? "Manual entry required"
                    : "Extracted by OCR";

            card.append(
                label,
                input,
                source
            );

            grid.appendChild(card);

        }
    );

}


/* =========================================================
   PREGNANCY MODEL PREDICTION
   ========================================================= */

async function predictPregnancy() {

    const payload = {};

    for (const field of MODEL_FIELDS) {

        const input =
            $(`field-${field}`);

        payload[field] =
            input
                ? input.value.trim()
                : "";

    }

    const missing =
        MODEL_FIELDS.filter(
            (field) =>
                !payload[field]
        );

    if (missing.length) {

        if ($("predictionStatus")) {

            $("predictionStatus").textContent =
                `Please complete: ${
                    missing
                        .map(
                            (f) =>
                                FIELD_META[f][0]
                        )
                        .join(", ")
                }`;

            $("predictionStatus").style.color =
                "#a83a50";

        }

        return;
    }

    if ($("predictButton")) {
        $("predictButton").disabled = true;
    }

    if ($("predictionStatus")) {

        $("predictionStatus").textContent =
            "Running the trained pregnancy model...";

        $("predictionStatus").style.color =
            "#9d0d58";

    }

    try {

        const response =
            await fetch(
                "/api/predict-pregnancy",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Accept":
                            "application/json"
                    },

                    credentials:
                        "same-origin",

                    body:
                        JSON.stringify(
                            payload
                        )
                }
            );

        const data =
            await readJson(
                response
            );

        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.error ||
                data.message ||
                "Prediction failed."
            );

        }

        predictionResult =
            data;

        renderRiskOverview();

        renderResultsTable();

        renderRecommendations();

        renderFinalView();

        $("overviewSection")?.classList.remove(
            "hidden"
        );

        $("detailsSection")?.classList.remove(
            "hidden"
        );

        $("recommendationsSection")?.classList.remove(
            "hidden"
        );

        $("finalSection")?.classList.remove(
            "hidden"
        );

        $("overviewSection")?.scrollIntoView({
            behavior: "smooth"
        });

    }

    catch (error) {

        if ($("predictionStatus")) {

            $("predictionStatus").textContent =
                error.message;

            $("predictionStatus").style.color =
                "#a83a50";

        }

    }

    finally {

        if ($("predictButton")) {
            $("predictButton").disabled = false;
        }

    }

}


/* =========================================================
   READ JSON RESPONSE
   ========================================================= */

async function readJson(response) {

    const text =
        await response.text();

    try {

        return JSON.parse(text);

    }

    catch {

        throw new Error(
            `Server returned ${
                response.status
            }, but not JSON. Check the Flask terminal.`
        );

    }

}


/* =========================================================
   MODEL PROBABILITIES
   ========================================================= */

const MODEL_CLASS_DEFINITIONS = {
    "Healthy Early Pregnancy": "Parameters align with standard early gestational baseline ranges. Continue scheduled prenatal check-ups.",
    "High Risk": "Multiple clinical parameters (e.g. maternal blood pressure, glucose, or vital signs) fall outside standard intervals.",
    "Hormonal Risk": "Endocrine values (e.g. hCG, progesterone, or TSH) show deviations that warrant clinical endocrine evaluation.",
    "Miscarriage Risk": "Gestational markers (such as sac size, CRL, bleeding, or pain) indicate early pregnancy risk factors requiring prompt sonographic and obstetric consultation."
};

function getModelProbabilities() {
    if (predictionResult?.class_probabilities && typeof predictionResult.class_probabilities === "object") {
        return Object.entries(predictionResult.class_probabilities).map(([name, value]) => ({
            name,
            value: Number(value) || 0
        }));
    }

    const defaultClasses = [
        "Healthy Early Pregnancy",
        "High Risk",
        "Hormonal Risk",
        "Miscarriage Risk"
    ];

    const rawProbabilities = predictionResult?.probabilities;
    if (Array.isArray(rawProbabilities) && rawProbabilities.length === 4) {
        return defaultClasses.map((name, idx) => ({
            name,
            value: Math.round((Number(rawProbabilities[idx]) || 0) * 1000) / 10
        }));
    }

    if (predictionResult?.risk) {
        return [{
            name: String(predictionResult.risk),
            value: 100
        }];
    }

    return [];
}

/* =========================================================
   RISK OVERVIEW
   ========================================================= */

function renderRiskOverview() {
    const probs = getModelProbabilities();
    const sortedProbs = [...probs].sort((a, b) => b.value - a.value);
    const top = sortedProbs[0];

    renderRiskBars($("riskBars"), sortedProbs);
    renderRiskBars($("finalRiskBars"), sortedProbs);

    const categoryExpl = top && MODEL_CLASS_DEFINITIONS[top.name]
        ? MODEL_CLASS_DEFINITIONS[top.name]
        : "Automated screening evaluation based on extracted parameters.";

    const riskSummaryHtml = top
        ? `<div class="prediction-highlight">
            <span class="prediction-kicker">MODEL SCREENING OUTPUT</span>
            <h4>${escapeHtml(top.name)} <small>(${top.value.toFixed(1)}% likelihood)</small></h4>
            <p>${categoryExpl}</p>
            <div class="clinical-reminder-box">
              <strong>Clinical Correlation Required:</strong> This model output is a statistical screening calculation based on entered/extracted parameters. It is <em>not</em> a medical diagnosis. Please review all original lab sheets with your obstetrician.
            </div>
           </div>`
        : "<p>The federated pregnancy screening model completed evaluation of the provided parameters.</p>";

    if ($("reportSummary")) {
        $("reportSummary").innerHTML = riskSummaryHtml;
    }

    if ($("finalSummary")) {
        $("finalSummary").innerHTML = riskSummaryHtml;
    }

    if ($("parameterCount")) {
        $("parameterCount").textContent = MODEL_FIELDS.length;
    }
}


/* =========================================================
   RISK BARS
   ========================================================= */

function renderRiskBars(
    container,
    probs
) {

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const list =
        probs.slice(0, 5);

    list.forEach(
        (item) => {

            const value =
                Math.max(
                    0,
                    Math.min(
                        100,
                        item.value
                    )
                );

            const statusClass =
                value >= 60
                    ? "attention"
                    : value >= 25
                        ? "monitor"
                        : "low";

            const wrapper =
                document.createElement(
                    "div"
                );

            wrapper.className =
                "risk-item";

            wrapper.innerHTML = `
                <div class="risk-column">
                    <div
                        class="risk-bar ${statusClass}"
                        style="height:${Math.max(
                            28,
                            value * 1.15
                        )}px"
                    >
                        <span class="risk-value">
                            ${value.toFixed(1)}%
                        </span>
                    </div>
                </div>

                <span class="risk-label">
                    ${escapeHtml(item.name)}
                </span>
            `;

            container.appendChild(
                wrapper
            );

        }
    );

}


/* =========================================================
   DETAILED RESULTS TABLE
   ========================================================= */

function renderResultsTable() {

    const body =
        $("resultsBody");

    if (!body) {
        return;
    }

    const query =
        (
            $("parameterSearch")?.value ||
            ""
        )
            .toLowerCase()
            .trim();

    const category =
        $("categoryFilter")?.value ||
        "all";

    body.innerHTML = "";

    MODEL_FIELDS

        .filter(
            (field) => {

                const label =
                    FIELD_META[field][0]
                        .toLowerCase();

                const fieldCategory =
                    FIELD_META[field][2];

                return (
                    (
                        !query ||
                        label.includes(
                            query
                        ) ||
                        field.includes(
                            query
                        )
                    ) &&
                    (
                        category === "all" ||
                        category === fieldCategory
                    )
                );

            }
        )

        .forEach(
            (field) => {

                const value =
                    extractedParameters[field] ??
                    "";

                const meta =
                    FIELD_META[field];

                const status =
                    getParameterStatus(
                        field,
                        value
                    );

                const row =
                    document.createElement(
                        "tr"
                    );

                row.innerHTML = `
                    <td>
                        <strong>
                            ${escapeHtml(meta[0])}
                        </strong>
                    </td>

                    <td>
                        ${escapeHtml(
                            String(
                                value ||
                                "Not provided"
                            )
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            meta[1]
                        )}
                    </td>

                    <td>
                        ${escapeHtml(
                            status.reference
                        )}
                    </td>

                    <td>
                        <span
                            class="status-badge status-${status.className}"
                        >
                            ${escapeHtml(
                                status.label
                            )}
                        </span>
                    </td>
                `;

                body.appendChild(
                    row
                );

            }
        );

}


/* =========================================================
   PARAMETER STATUS
   ========================================================= */

function getParameterStatus(
    field,
    value
) {

    const range =
        REFERENCE_RANGES[field];

    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    ) {

        return {
            label: "Missing",
            className: "unknown",
            reference: "—"
        };

    }

    if (!range) {

        return {
            label: "Recorded",
            className: "normal",
            reference: "—"
        };

    }

    const number =
        parseFloat(
            String(value).replace(
                /[^0-9.+-]/g,
                ""
            )
        );

    if (!Number.isFinite(number)) {

        return {
            label: "Recorded",
            className: "normal",
            reference: "—"
        };

    }

    if (
        number < range.min ||
        number > range.max
    ) {

        return {
            label: "Review",
            className: "attention",
            reference:
                `${range.min} – ${range.max} ${range.unit}`
        };

    }

    return {
        label: "Within range",
        className: "normal",
        reference:
            `${range.min} – ${range.max} ${range.unit}`
    };

}


/* =========================================================
   RECOMMENDATIONS
   ========================================================= */

function renderRecommendations() {

    const list =
        $("recommendationsList");

    if (!list) {
        return;
    }

    list.innerHTML = "";

    const recs = [];

    const hb =
        parseFloat(
            extractedParameters.hb
        );

    const tsh =
        parseFloat(
            extractedParameters.tsh
        );

    const glucose =
        parseFloat(
            extractedParameters.glucose
        );

    if (
        Number.isFinite(hb) &&
        hb < 11
    ) {

        recs.push({

            icon: "●",

            title:
                "Blood & Iron Health",

            text:
                "Your recorded hemoglobin is below the reference range used on this page. Discuss iron status and appropriate dietary or clinical follow-up with your healthcare provider."

        });

    }

    if (
        Number.isFinite(tsh) &&
        (
            tsh < 0.4 ||
            tsh > 4
        )
    ) {

        recs.push({

            icon: "◌",

            title:
                "Thyroid",

            text:
                "The recorded TSH is outside the reference range used for this report view. Please discuss the result with your healthcare provider."

        });

    }

    if (
        Number.isFinite(glucose) &&
        (
            glucose < 70 ||
            glucose > 100
        )
    ) {

        recs.push({

            icon: "◆",

            title:
                "Blood Sugar",

            text:
                "The recorded glucose value is outside the reference range used on this page. Review the value with your healthcare provider."

        });

    }

    recs.push({

        icon: "♥",

        title:
            "Nutrition",

        text:
            "Maintain a balanced diet and follow the nutrition guidance already provided by your healthcare team."

    });

    recs.push({

        icon: "◉",

        title:
            "Follow-up",

        text:
            "Discuss values marked for review with your healthcare provider, especially when they are accompanied by symptoms."

    });

    recs.forEach(
        (rec) => {

            const div =
                document.createElement(
                    "div"
                );

            div.className =
                "recommendation";

            div.innerHTML = `
                <div class="rec-icon">
                    ${rec.icon}
                </div>

                <div>
                    <h3>
                        ${escapeHtml(
                            rec.title
                        )}
                    </h3>

                    <p>
                        ${escapeHtml(
                            rec.text
                        )}
                    </p>
                </div>

                <div class="rec-arrow">
                    ›
                </div>
            `;

            list.appendChild(
                div
            );

        }
    );

}


/* =========================================================
   FINAL VIEW
   ========================================================= */

function renderFinalView() {

    const observations =
        $("observationsList");

    const quick =
        $("quickRecommendations");

    if (!observations || !quick) {
        return;
    }

    observations.innerHTML = "";

    quick.innerHTML = "";

    const statusFields =
        MODEL_FIELDS

            .map(
                (field) => ({
                    field,
                    status:
                        getParameterStatus(
                            field,
                            extractedParameters[field]
                        )
                })
            )

            .filter(
                (x) =>
                    x.status.className ===
                    "attention"
            );

    if (statusFields.length) {

        statusFields
            .slice(0, 5)
            .forEach(
                ({ field }) => {

                    addListItem(
                        observations,
                        `${FIELD_META[field][0]} was marked for review.`
                    );

                }
            );

    } else {

        addListItem(
            observations,
            "No configured reference-range flags were detected on this page."
        );

    }

    addListItem(
        observations,
        "Report values were organized from the OCR response."
    );

    addListItem(
        observations,
        "The pregnancy risk class comes from the trained model response."
    );

    addListItem(
        quick,
        "Review all extracted values before relying on the summary."
    );

    addListItem(
        quick,
        "Keep regular check-ups with your healthcare provider."
    );

    addListItem(
        quick,
        "Discuss any abnormal result or concerning symptom promptly."
    );

}


/* =========================================================
   LIST ITEM
   ========================================================= */

function addListItem(
    parent,
    text
) {

    const li =
        document.createElement(
            "li"
        );

    li.textContent =
        text;

    parent.appendChild(
        li
    );

}


/* =========================================================
   OCR TEXT
   ========================================================= */

function renderOcrText() {

    if ($("ocrText")) {

        $("ocrText").textContent =
            ocrText ||
            "No OCR text was returned.";

    }

}


/* =========================================================
   SHOW SECTION
   ========================================================= */

function showOnly(sectionId) {

    [
        "processingSection"
    ].forEach(
        (id) => {

            $(id)?.classList.add(
                "hidden"
            );

        }
    );

    $(sectionId)?.classList.remove(
        "hidden"
    );

}


/* =========================================================
   STATUS MESSAGE
   ========================================================= */

function setStatus(
    message,
    error = false
) {

    const el =
        $("uploadStatus");

    if (!el) {
        return;
    }

    el.textContent =
        message;

    el.style.color =
        error
            ? "#a83a50"
            : "#9d0d58";

}


/* =========================================================
   DOWNLOAD SUMMARY
   ========================================================= */

function downloadSummary() {

    const risk =
        predictionResult?.risk ||
        "Not available";

    const lines = [

        "SISHU ANAGATA — CARE & INSIGHTS",

        "",

        `Predicted class: ${risk}`,

        "",

        "PARAMETERS"

    ];

    MODEL_FIELDS.forEach(
        (field) => {

            const meta =
                FIELD_META[field];

            lines.push(
                `${meta[0]}: ${
                    extractedParameters[field] ??
                    "Not provided"
                } ${
                    meta[1] || ""
                }`
            );

        }
    );

    lines.push(
        "",
        "OCR TEXT",
        ocrText || "Not available"
    );

    lines.push(
        "",
        "Note: This summary is a supportive software output and does not replace professional medical advice."
    );

    const blob =
        new Blob(
            [
                lines.join("\n")
            ],
            {
                type:
                    "text/plain;charset=utf-8"
            }
        );

    const url =
        URL.createObjectURL(
            blob
        );

    const a =
        document.createElement(
            "a"
        );

    a.href = url;

    a.download =
        "Sishu_Anagata_Care_Insights_Summary.txt";

    document.body.appendChild(a);

    a.click();

    a.remove();

    URL.revokeObjectURL(
        url
    );

}


/* =========================================================
   HTML ESCAPE
   ========================================================= */

function escapeHtml(value) {

    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}