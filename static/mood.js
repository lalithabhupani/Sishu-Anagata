/* =========================================================
   SISHU ANAGATA
   MOOD & WELLNESS
========================================================= */


/* =========================================================
   WELLNESS SUPPORT CARDS
========================================================= */

const cardsData = [

    {
        id: 1,

        title: "Clear Mind",

        icon: "🌿",

        message:
            "Take a 60-second mind reset.",

        tip:
            "Pause for a moment, take a slow breath, and give yourself a little space to settle your thoughts."
    },


    {
        id: 2,

        title: "Motivation",

        icon: "☀️",

        message:
            "Take one small step forward.",

        tip:
            "Choose one simple thing you would like to do today. Small steps can still make a difference."
    },


    {
        id: 3,

        title: "Support",

        icon: "💗",

        message:
            "Reach out to someone you trust.",

        tip:
            "A simple conversation with someone you feel comfortable with can help you feel supported."
    },


    {
        id: 4,

        title: "More Energy",

        icon: "⚡",

        message:
            "Move a little. Feel a little brighter.",

        tip:
            "If it feels comfortable for you, try some gentle movement or stretching to refresh yourself."
    },


    {
        id: 5,

        title: "Positive Moment",

        icon: "🌸",

        message:
            "Hold on to one happy thought.",

        tip:
            "Think of one small moment today that made you smile or brought you a little happiness."
    },


    {
        id: 6,

        title: "Connection",

        icon: "🫶",

        message:
            "Share a moment with someone close.",

        tip:
            "Send a message, have a conversation, or simply spend some time with someone you care about."
    }

];


/* =========================================================
   CREATE CARD
========================================================= */

function createCard(cardData) {

    const container =
        document.createElement("article");


    container.className =
        "card-container";


    container.setAttribute(
        "data-id",
        cardData.id
    );


    container.setAttribute(
        "tabindex",
        "0"
    );


    container.setAttribute(
        "role",
        "button"
    );


    container.setAttribute(
        "aria-label",
        `${cardData.title}. Click to discover a wellness suggestion.`
    );


    container.innerHTML = `

        <div class="card">

            <div class="card-front">

                <div
                    class="card-icon"
                    aria-hidden="true">

                    ${cardData.icon}

                </div>


                <h3>
                    ${cardData.title}
                </h3>


                <div class="flip-hint">
                    Tap to discover
                </div>

            </div>


            <div class="card-back">

                <div
                    class="card-icon"
                    aria-hidden="true">

                    ${cardData.icon}

                </div>


                <h4>
                    ${cardData.title}
                </h4>


                <p class="wellness-card-message">

                    ${cardData.message}

                </p>


                <div class="why-text">

                    ${cardData.tip}

                </div>


                <div class="flip-hint">

                    Tap to flip back

                </div>

            </div>

        </div>

    `;


    const toggleCard = () => {

        const card =
            container.querySelector(".card");


        if (!card) {
            return;
        }


        const flipped =
            card.classList.toggle(
                "flipped"
            );


        container.setAttribute(
            "aria-pressed",
            String(flipped)
        );

    };


    container.addEventListener(
        "click",
        toggleCard
    );


    container.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                toggleCard();

            }

        }
    );


    return container;
}


/* =========================================================
   INITIALIZE CARDS
========================================================= */

function initializeCards() {

    const grid =
        document.getElementById(
            "cardsGrid"
        );


    if (!grid) {
        return;
    }


    grid.innerHTML = "";


    cardsData.forEach(
        (cardData) => {

            grid.appendChild(
                createCard(cardData)
            );

        }
    );

}


/* =========================================================
   DAILY MOOD CHECK-IN
========================================================= */

function initializeMoodCheckin() {

    const buttons =
        document.querySelectorAll(
            ".mood-option"
        );


    const status =
        document.getElementById(
            "checkinStatus"
        );


    if (
        !buttons.length ||
        !status
    ) {

        return;

    }


    buttons.forEach(
        (button) => {

            button.addEventListener(
                "click",
                () => {

                    buttons.forEach(
                        (item) => {

                            item.classList.remove(
                                "selected"
                            );

                        }
                    );


                    button.classList.add(
                        "selected"
                    );


                    status.textContent =
                        `Today: ${button.dataset.mood}`;

                }
            );

        }
    );

}


/* =========================================================
   BREATHING EXERCISE
========================================================= */

function initializeBreathing() {

    const button =
        document.getElementById(
            "breathingButton"
        );


    const orb =
        document.getElementById(
            "breathingOrb"
        );


    const text =
        document.getElementById(
            "breathingText"
        );


    if (
        !button ||
        !orb ||
        !text
    ) {

        return;

    }


    let timer = null;

    let endAt = 0;

    let running = false;


    button.addEventListener(
        "click",
        () => {


            /* STOP */

            if (running) {

                running = false;

                clearInterval(
                    timer
                );


                orb.classList.remove(
                    "breathing"
                );


                text.textContent =
                    "Ready";


                button.textContent =
                    "Start 2-minute calm";


                return;

            }


            /* START */

            running = true;


            endAt =
                Date.now() +
                120000;


            orb.classList.add(
                "breathing"
            );


            button.textContent =
                "Stop calm exercise";


            const update =
                () => {

                    const remaining =
                        Math.max(
                            0,
                            endAt -
                            Date.now()
                        );


                    if (!remaining) {

                        clearInterval(
                            timer
                        );


                        running = false;


                        orb.classList.remove(
                            "breathing"
                        );


                        text.textContent =
                            "Complete";


                        button.textContent =
                            "Start again";


                        return;

                    }


                    const seconds =
                        Math.ceil(
                            remaining /
                            1000
                        );


                    const elapsed =
                        120000 -
                        remaining;


                    const phase =
                        Math.floor(
                            elapsed /
                            4000
                        ) % 2 === 0
                            ? "Inhale"
                            : "Exhale";


                    const minutes =
                        Math.floor(
                            seconds / 60
                        );


                    const secs =
                        String(
                            seconds % 60
                        ).padStart(
                            2,
                            "0"
                        );


                    text.textContent =
                        `${phase} ${minutes}:${secs}`;

                };


            update();


            timer =
                setInterval(
                    update,
                    250
                );

        }
    );

}


/* =========================================================
   JOURNAL
========================================================= */

function initializeJournal() {

    const text =
        document.getElementById(
            "journalText"
        );


    const count =
        document.getElementById(
            "charCount"
        );


    const save =
        document.getElementById(
            "saveJournal"
        );


    const status =
        document.getElementById(
            "journalStatus"
        );


    if (
        !text ||
        !count ||
        !save ||
        !status
    ) {

        return;

    }


    /* CHARACTER COUNT */

    text.addEventListener(
        "input",
        () => {

            count.textContent =
                `${text.value.length} / 1000`;

        }
    );


    /* SAVE */

    save.addEventListener(
        "click",
        async () => {

            const entryText =
                text.value.trim();


            if (!entryText) {

                status.textContent =
                    "Write something first.";

                return;

            }


            save.disabled = true;

            save.textContent =
                "Saving...";


            try {

                const formData =
                    new FormData();


                formData.append(
                    "entry_text",
                    entryText
                );


                const selectedMood =
                    document.querySelector(
                        ".mood-option.selected"
                    );


                formData.append(
                    "mood",
                    selectedMood
                        ? selectedMood.dataset.mood
                        : ""
                );


                const csrfToken =
                    document
                        .querySelector(
                            'meta[name="csrf-token"]'
                        )
                        ?.getAttribute(
                            "content"
                        );


                const headers = {};


                if (csrfToken) {

                    headers[
                        "X-CSRFToken"
                    ] = csrfToken;

                }


                const response =
                    await fetch(
                        "/journal",
                        {
                            method: "POST",

                            headers: headers,

                            body: formData,

                            credentials:
                                "same-origin"
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        "Unable to save journal entry."
                    );

                }


                status.textContent =
                    "Entry saved successfully.";


                text.value = "";


                count.textContent =
                    "0 / 1000";


                /*
                   If history is already open,
                   refresh it immediately.
                */

                const journeyContent =
                    document.getElementById(
                        "journeyContent"
                    );


                if (
                    journeyContent &&
                    !journeyContent.hidden
                ) {

                    loadJournalHistory();

                }


            } catch (error) {

                console.error(
                    error
                );


                status.textContent =
                    "Could not save the entry. Please try again.";

            } finally {

                save.disabled = false;

                save.textContent =
                    "Save entry";

            }

        }
    );

}


/* =========================================================
   JOURNAL HISTORY TOGGLE
========================================================= */

function initializeJourneyHistory() {

    const toggle =
        document.getElementById(
            "journeyToggle"
        );


    const content =
        document.getElementById(
            "journeyContent"
        );


    if (
        !toggle ||
        !content
    ) {

        return;

    }


    toggle.addEventListener(
        "click",
        () => {

            const isOpen =
                !content.hidden;


            content.hidden =
                isOpen;


            toggle.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );


            if (!isOpen) {

                loadJournalHistory();

            }

        }
    );

}


/* =========================================================
   LOAD JOURNAL HISTORY
========================================================= */

async function loadJournalHistory() {

    const history =
        document.getElementById(
            "journalHistory"
        );


    if (!history) {

        return;

    }


    history.innerHTML = `

        <div class="journal-history-loading">

            Loading your journal...

        </div>

    `;


    try {

        const response =
            await fetch(
                "/journal/history/data",
                {
                    method: "GET",

                    credentials:
                        "same-origin",

                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `History request failed: ${response.status}`
            );

        }


        const entries =
            await response.json();


        if (
            !Array.isArray(
                entries
            )
        ) {

            throw new Error(
                "Invalid journal response."
            );

        }


        /* NO ENTRIES */

        if (!entries.length) {

            history.innerHTML = `

                <div class="empty-journal">

                    <h3>
                        No journal entries yet
                    </h3>

                    <p>
                        Your thoughts and reflections
                        will appear here after you
                        save your first entry.
                    </p>

                </div>

            `;

            return;

        }


        /* DISPLAY ENTRIES */

        history.innerHTML =
            entries
                .map(
                    (entry) => {

                        const date =
                            formatJournalDate(
                                entry.created_at
                            );


                        return `

                            <article
                                class="journal-entry">

                                <div
                                    class="journal-entry-top">

                                    <span
                                        class="journal-date">

                                        ${escapeHtml(
                                            date
                                        )}

                                    </span>


                                    ${
                                        entry.mood
                                            ? `

                                                <span
                                                    class="journal-mood">

                                                    ${escapeHtml(
                                                        entry.mood
                                                    )}

                                                </span>

                                              `
                                            : ""
                                    }

                                </div>


                                <p
                                    class="journal-entry-text">

                                    ${escapeHtml(
                                        entry.entry_text
                                    )}

                                </p>

                            </article>

                        `;

                    }
                )
                .join("");


    } catch (error) {

        console.error(
            "Journal history error:",
            error
        );


        history.innerHTML = `

            <div class="empty-journal">

                <h3>
                    Journal history could not be loaded.
                </h3>

                <p>
                    Please refresh the page and try again.
                </p>

            </div>

        `;

    }

}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatJournalDate(
    value
) {

    if (!value) {

        return "Date unavailable";

    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return value;

    }


    return date.toLocaleString(
        undefined,
        {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHtml(
    value
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        value ?? "";


    return div.innerHTML;

}


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeCards();

        initializeMoodCheckin();

        initializeBreathing();

        initializeJournal();

        initializeJourneyHistory();

    }
);