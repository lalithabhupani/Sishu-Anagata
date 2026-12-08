/* =========================================================
   SISHU ANAGATA
   EXERCISE & MOVEMENT
   Evidence-informed rule-based recommendation engine
========================================================= */


/* =========================================================
   EXERCISE DATA
========================================================= */

const exerciseData = {

    walking: {
        title: "Walking",

        description:
            "A comfortable low-impact activity that can support general fitness and daily movement.",

        steps: [
            "Start at an easy pace and gradually settle into a comfortable rhythm.",
            "Keep your posture relaxed and choose a familiar, stable walking surface.",
            "You should be able to talk comfortably while exercising.",
            "Slow down or stop if you feel uncomfortable or unwell."
        ],

        caution:
            "Stay hydrated, avoid overheating, and adjust the pace or duration to your comfort."
    },


    stretching: {
        title: "Gentle Stretching",

        description:
            "Slow, comfortable stretching can support mobility and relaxation during pregnancy.",

        steps: [
            "Choose a stable and comfortable space.",
            "Move slowly into a gentle stretch without forcing the movement.",
            "Breathe normally throughout the stretch.",
            "Return slowly and rest before moving to another stretch."
        ],

        caution:
            "Avoid bouncing or forcing a stretch. Stop if the movement causes pain or discomfort."
    },


    pelvic: {
        title: "Pelvic Floor Exercises",

        description:
            "Pelvic-floor exercises can strengthen the muscles that support the bladder and pelvic organs.",

        steps: [
            "Sit comfortably and relax the rest of your body.",
            "Gently tighten the pelvic-floor muscles as if trying to stop passing urine or gas.",
            "Hold briefly, then completely relax the muscles.",
            "Breathe normally and repeat comfortably."
        ],

        caution:
            "Do not regularly practise pelvic-floor exercises by stopping urine flow during actual urination."
    },


    yoga: {
        title: "Prenatal Yoga",

        description:
            "Pregnancy-appropriate yoga can combine gentle movement, stretching and breathing for relaxation and mobility.",

        steps: [
            "Choose a pregnancy-specific yoga routine or qualified prenatal instructor.",
            "Use gentle, comfortable movements and breathing.",
            "Modify or avoid positions that feel uncomfortable.",
            "After 16 weeks, avoid prolonged exercise lying flat on your back."
        ],

        caution:
            "Use prenatal-specific guidance. Stop if you feel dizzy, painful or unwell."
    }

};


/* =========================================================
   RULE ENGINE
========================================================= */


/*
    Returns the pregnancy stage.

    These ranges are used by OUR recommendation logic,
    not presented as medical cut-offs.
*/

function getPregnancyStage(week) {

    if (week <= 13) {
        return "early";
    }

    if (week <= 20) {
        return "mid";
    }

    if (week <= 27) {
        return "late-mid";
    }

    if (week <= 32) {
        return "early-late";
    }

    if (week <= 36) {
        return "late";
    }

    return "term";
}


/*
    Trimester is still calculated separately.
*/

function getTrimester(week) {

    if (week <= 13) {
        return "first";
    }

    if (week <= 27) {
        return "second";
    }

    return "third";
}


/* =========================================================
   STAGE INFORMATION
========================================================= */

const stageRules = {

    early: {

        title: "Early Pregnancy",

        focus:
            "Gentle movement and gradual activity are the focus at this stage.",

        duration: {
            beginner: "5–10 min",
            moderate: "10–20 min",
            active: "15–25 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ]
    },


    mid: {

        title: "Early Second Trimester",

        focus:
            "Continue comfortable movement while adapting activity to your changing body.",

        duration: {
            beginner: "10–15 min",
            moderate: "15–25 min",
            active: "20–30 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "pelvic",
            "stretching",
            "yoga"
        ]
    },


    "late-mid": {

        title: "Later Second Trimester",

        focus:
            "Comfort, hydration and steady moderate movement become increasingly important.",

        duration: {
            beginner: "10–15 min",
            moderate: "15–25 min",
            active: "20–30 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "pelvic",
            "stretching",
            "yoga"
        ]
    },


    "early-late": {

        title: "Early Third Trimester",

        focus:
            "Choose comfortable, lower-impact movement and adapt duration as needed.",

        duration: {
            beginner: "10–15 min",
            moderate: "15–20 min",
            active: "15–25 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ]
    },


    late: {

        title: "Late Third Trimester",

        focus:
            "Comfort-focused movement is prioritized as pregnancy progresses.",

        duration: {
            beginner: "5–10 min",
            moderate: "10–15 min",
            active: "15–20 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "pelvic",
            "stretching",
            "yoga"
        ]
    },


    term: {

        title: "Near Term",

        focus:
            "Gentle movement can be continued as comfortable, with attention to body signals.",

        duration: {
            beginner: "5–10 min",
            moderate: "10–15 min",
            active: "10–20 min"
        },

        allowed: [
            "walking",
            "stretching",
            "pelvic",
            "yoga"
        ],

        priority: [
            "walking",
            "pelvic",
            "stretching",
            "yoga"
        ]
    }

};


/* =========================================================
   ACTIVITY RULES
========================================================= */

const activityRules = {

    beginner: {

        label: "beginner-friendly",

        description:
            "Starting gradually is recommended when you are new to regular exercise.",

        maxExercises: 3
    },


    moderate: {

        label: "moderate",

        description:
            "A balanced routine can include several comfortable forms of movement.",

        maxExercises: 4
    },


    active: {

        label: "already-active",

        description:
            "Maintain familiar activity at a comfortable level rather than suddenly increasing intensity.",

        maxExercises: 4
    }

};


/* =========================================================
   GET RECOMMENDATION
========================================================= */

function getRecommendation(
    week,
    activity,
    preference
) {

    const stage =
        getPregnancyStage(week);

    const rules =
        stageRules[stage];

    const activityRule =
        activityRules[activity];


    if (!rules || !activityRule) {
        return null;
    }


    let selected;


    /* -----------------------------------------------------
       Preference = specific exercise
    ----------------------------------------------------- */

    if (
        preference !== "all" &&
        rules.allowed.includes(preference)
    ) {

        selected = [
            preference
        ];

    }


    /* -----------------------------------------------------
       Preference = all
    ----------------------------------------------------- */

    else {

        selected =
            rules.priority
                .slice(
                    0,
                    activityRule.maxExercises
                );

    }


    /*
       After 16 weeks, yoga is still available,
       but the user is specifically warned about
       prolonged flat-on-back positions.
    */

    let positionNote = "";

    if (week > 16) {

        positionNote =
            "After 16 weeks, avoid prolonged exercise lying flat on your back.";

    }


    return {

        stage,

        stageTitle:
            rules.title,

        focus:
            rules.focus,

        activityLabel:
            activityRule.label,

        duration:
            rules.duration[activity],

        exercises:
            selected,

        positionNote

    };

}


/* =========================================================
   CREATE CARD
========================================================= */

function cardHtml(
    item,
    key,
    recommendation
) {

    const duration =
        key === "walking"
            ? recommendation.duration
            : key === "stretching"
                ? "5–10 min"
                : key === "pelvic"
                    ? "5–10 min"
                    : "10–15 min";


    return `

        <article class="exercise-card">

            <div
                class="exercise-image-wrap exercise-image-${key}"
            >
            </div>


            <div class="exercise-card-body">

                <h3>
                    ${escapeHtml(item.title)}
                </h3>


                <p class="exercise-description">
                    ${escapeHtml(item.description)}
                </p>


                <ul class="exercise-bullets">

                    <li>
                        <span class="bullet-check">✓</span>

                        <span>
                            ${escapeHtml(
                                key === "walking"
                                    ? "Comfortable pace"
                                    : key === "stretching"
                                        ? "Slow and gentle movement"
                                        : key === "pelvic"
                                            ? "Gentle muscle engagement"
                                            : "Pregnancy-appropriate poses"
                            )}
                        </span>
                    </li>


                    <li>
                        <span class="bullet-check">✓</span>

                        <span>
                            ${escapeHtml(
                                key === "walking"
                                    ? "Stay hydrated"
                                    : key === "stretching"
                                        ? "Breathe comfortably"
                                        : key === "pelvic"
                                            ? "Relax between repetitions"
                                            : "Focus on breathing"
                            )}
                        </span>
                    </li>


                    <li>
                        <span class="bullet-check">✓</span>

                        <span>
                            ${escapeHtml(
                                key === "walking"
                                    ? "Listen to your body"
                                    : key === "stretching"
                                        ? "Avoid bouncing"
                                        : key === "pelvic"
                                            ? "Breathe normally"
                                            : "Modify movements as needed"
                            )}
                        </span>
                    </li>


                    <li>
                        <span class="bullet-check">✓</span>

                        <span>
                            ${escapeHtml(duration)}
                        </span>
                    </li>

                </ul>


                <button
                    class="exercise-step-btn"
                    type="button"
                    data-exercise="${escapeHtml(key)}"
                >

                    View Steps

                    <span>›</span>

                </button>

            </div>

        </article>

    `;
}


/* =========================================================
   RENDER RECOMMENDATIONS
========================================================= */

function renderRecommendations() {

    const weekElement =
        document.getElementById(
            "gestationalWeek"
        );

    const trimesterElement =
        document.getElementById(
            "trimester"
        );

    const activityElement =
        document.getElementById(
            "activityLevel"
        );

    const preferenceElement =
        document.getElementById(
            "exercisePreference"
        );

    const cards =
        document.getElementById(
            "exerciseCards"
        );

    const description =
        document.getElementById(
            "routineDescription"
        );

    const status =
        document.getElementById(
            "recommendationStatus"
        );


    if (
        !weekElement ||
        !activityElement ||
        !preferenceElement ||
        !cards
    ) {
        return;
    }


    const week =
        Number(
            weekElement.value
        );


    const activity =
        activityElement.value;


    const preference =
        preferenceElement.value;


    /* Validate week */

    if (
        !week ||
        week < 6 ||
        week > 40
    ) {

        cards.innerHTML = "";

        if (description) {

            description.textContent =
                "Please select a pregnancy week between 6 and 40.";

        }

        return;

    }


    /* Calculate trimester */

    if (trimesterElement) {

        trimesterElement.value =
            getTrimester(week);

    }


    /* Get rules */

    const recommendation =
        getRecommendation(
            week,
            activity,
            preference
        );


    if (!recommendation) {
        return;
    }


    /* -----------------------------------------------------
       Create cards
    ----------------------------------------------------- */

    cards.innerHTML =
        recommendation.exercises
            .map(
                key =>
                    cardHtml(
                        exerciseData[key],
                        key,
                        recommendation
                    )
            )
            .join("");


    /* -----------------------------------------------------
       Description
    ----------------------------------------------------- */

    let text =
        `${recommendation.stageTitle}: ${recommendation.focus}`;


    if (recommendation.positionNote) {

        text +=
            ` ${recommendation.positionNote}`;

    }


    if (description) {

        description.textContent =
            text;

    }


    /* -----------------------------------------------------
       Status
    ----------------------------------------------------- */

    if (status) {

        status.textContent =
            `Recommendations updated for week ${week}.`;

    }


    /* -----------------------------------------------------
       Modal buttons
    ----------------------------------------------------- */

    cards
        .querySelectorAll(
            ".exercise-step-btn"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                function () {

                    openExerciseModal(
                        this.dataset.exercise
                    );

                }
            );

        });

}


/* =========================================================
   MODAL
========================================================= */

function openExerciseModal(key) {

    const item =
        exerciseData[key];


    if (!item) {
        return;
    }


    const modal =
        document.getElementById(
            "exerciseModal"
        );


    const title =
        document.getElementById(
            "modalTitle"
        );


    const intro =
        document.getElementById(
            "modalIntro"
        );


    const steps =
        document.getElementById(
            "modalSteps"
        );


    const caution =
        document.getElementById(
            "modalCaution"
        );


    if (
        !modal ||
        !title ||
        !intro ||
        !steps ||
        !caution
    ) {
        return;
    }


    title.textContent =
        item.title;


    intro.textContent =
        item.description;


    steps.innerHTML =
        item.steps
            .map(
                (step, index) => `

                    <div class="modal-step">

                        <span>
                            ${index + 1}
                        </span>

                        <p>
                            ${escapeHtml(step)}
                        </p>

                    </div>

                `
            )
            .join("");


    caution.textContent =
        item.caution;


    modal.hidden =
        false;


    document.body.classList.add(
        "modal-open"
    );

}


/* =========================================================
   CLOSE MODAL
========================================================= */

function closeExerciseModal() {

    const modal =
        document.getElementById(
            "exerciseModal"
        );


    if (!modal) {
        return;
    }


    modal.hidden =
        true;


    document.body.classList.remove(
        "modal-open"
    );

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHtml(value) {

    const div =
        document.createElement(
            "div"
        );

    div.textContent =
        value ?? "";

    return div.innerHTML;
}


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        const week =
            document.getElementById(
                "gestationalWeek"
            );

        const trimester =
            document.getElementById(
                "trimester"
            );

        const recommendButton =
            document.getElementById(
                "recommendButton"
            );

        const closeModal =
            document.getElementById(
                "closeModal"
            );

        const modal =
            document.getElementById(
                "exerciseModal"
            );


        if (
            !week ||
            !recommendButton ||
            !closeModal ||
            !modal
        ) {
            return;
        }


        /* Week changes */

        week.addEventListener(
            "change",
            function () {

                if (trimester) {

                    trimester.value =
                        getTrimester(
                            Number(
                                week.value
                            )
                        );

                }

            }
        );


        /* Recommendation */

        recommendButton.addEventListener(
            "click",
            renderRecommendations
        );


        /* Close modal */

        closeModal.addEventListener(
            "click",
            closeExerciseModal
        );


        /* Backdrop */

        modal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target.matches(
                        "[data-close-modal]"
                    )
                ) {

                    closeExerciseModal();

                }

            }
        );


        /* Escape */

        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape" &&
                    !modal.hidden
                ) {

                    closeExerciseModal();

                }

            }
        );


        /* Initial recommendations */

        renderRecommendations();

    }
);