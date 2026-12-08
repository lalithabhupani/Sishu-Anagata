(function () {

    "use strict";


    /* =====================================================
       USER PERSONALIZATION DATA
       ===================================================== */

    const userDetails = {

        pregnancyWeek: 0,

        nutritionFocus: "General",

        preference: "No Preference"

    };


    /* =====================================================
       TRIMESTER
       ===================================================== */

    function getTrimester(week) {

        const value = Number(week);

        if (!value || value < 1) {
            return "Not selected";
        }

        if (value <= 13) {
            return "First Trimester";
        }

        if (value <= 27) {
            return "Second Trimester";
        }

        return "Third Trimester";
    }


    /* =====================================================
       01 — YOUR STAGE
       ===================================================== */

    function getStageInfo(week, focus) {

        const trimester = getTrimester(week);


        if (trimester === "First Trimester") {

            return {
                title: "First Trimester",

                text:
                    focus === "Iron"
                        ? "Iron is important during pregnancy. Include iron-rich foods regularly."

                        : focus === "Calcium"
                        ? "Calcium is important during pregnancy. Include calcium-rich foods regularly."

                        : focus === "Protein"
                        ? "Protein is important during pregnancy. Include suitable protein foods regularly."

                        : focus === "Energy"
                        ? "Choose balanced meals that provide enough energy and nutrients."

                        : focus === "Hydration"
                        ? "Drink fluids regularly and keep water available throughout the day."

                        : "Choose a variety of nutritious foods from different food groups."
            };
        }


        if (trimester === "Second Trimester") {

            return {
                title: "Second Trimester",

                text:
                    focus === "Iron"
                        ? "Your iron needs remain important. Include iron-rich foods regularly."

                        : focus === "Calcium"
                        ? "Continue including calcium-rich foods as part of your daily diet."

                        : focus === "Protein"
                        ? "Include suitable protein foods regularly as part of balanced meals."

                        : focus === "Energy"
                        ? "Choose balanced meals and snacks to support your energy needs."

                        : focus === "Hydration"
                        ? "Maintain regular hydration throughout the day."

                        : "Continue eating a varied and balanced diet."
            };
        }


        if (trimester === "Third Trimester") {

            return {
                title: "Third Trimester",

                text:
                    focus === "Iron"
                        ? "Continue including iron-rich foods regularly during the third trimester."

                        : focus === "Calcium"
                        ? "Continue choosing calcium-rich foods regularly."

                        : focus === "Protein"
                        ? "Include suitable protein foods regularly with your meals."

                        : focus === "Energy"
                        ? "Choose nutrient-rich meals and snacks to support daily energy needs."

                        : focus === "Hydration"
                        ? "Keep water available and drink regularly throughout the day."

                        : "Continue a varied and balanced eating pattern."
            };
        }


        return {
            title: "Your Pregnancy Stage",

            text:
                "Enter your pregnancy week to receive stage-specific guidance."
        };
    }


    /* =====================================================
       02 — WHAT TO EAT
       ===================================================== */

    function getFocusInfo(focus) {

        if (focus === "Iron") {

            return {
                title: "What to Eat",

                text:
                    "Choose dal, beans, lentils, leafy vegetables and iron-fortified foods."
            };
        }


        if (focus === "Calcium") {

            return {
                title: "What to Eat",

                text:
                    "Choose milk, curd, paneer and suitable calcium-fortified alternatives."
            };
        }


        if (focus === "Protein") {

            return {
                title: "What to Eat",

                text:
                    "Choose dal, beans, lentils, eggs, dairy or other suitable protein foods."
            };
        }


        if (focus === "Energy") {

            return {
                title: "What to Eat",

                text:
                    "Choose balanced meals with whole grains, protein foods and healthy fat sources."
            };
        }


        if (focus === "Hydration") {

            return {
                title: "What to Drink",

                text:
                    "Water should be your main drink. Keep water available throughout the day."
            };
        }


        return {
            title: "What to Eat",

            text:
                "Choose a variety of fruits, vegetables, whole grains and suitable protein foods."
        };
    }


    /* =====================================================
       03 — YOUR FOOD CHOICES
       ===================================================== */

    function getDietInfo(preference, focus) {

        /* ---------- IRON ---------- */

        if (focus === "Iron") {

            if (preference === "Vegetarian") {

                return {
                    title: "Vegetarian Choices",

                    text:
                        "Try dal, rajma, chickpeas, lentils, spinach and other leafy vegetables."
                };

            }


            if (preference === "Non-Vegetarian") {

                return {
                    title: "Your Food Choices",

                    text:
                        "Include suitable well-cooked protein foods along with vegetables and grains."
                };

            }


            return {
                title: "Your Food Choices",

                text:
                    "Choose iron-rich foods that fit your usual eating pattern."
            };
        }


        /* ---------- CALCIUM ---------- */

        if (focus === "Calcium") {

            if (preference === "Vegetarian") {

                return {
                    title: "Vegetarian Choices",

                    text:
                        "Try milk, curd, paneer and suitable calcium-fortified alternatives."
                };

            }


            return {
                title: "Your Food Choices",

                text:
                    "Include suitable dairy foods or calcium-fortified alternatives."
            };
        }


        /* ---------- PROTEIN ---------- */

        if (focus === "Protein") {

            if (preference === "Vegetarian") {

                return {
                    title: "Vegetarian Choices",

                    text:
                        "Try dal, beans, lentils, paneer, curd, nuts and seeds."
                };

            }


            if (preference === "Non-Vegetarian") {

                return {
                    title: "Non-Vegetarian Choices",

                    text:
                        "Include suitable well-cooked protein foods with balanced meals."
                };

            }


            return {
                title: "Protein Choices",

                text:
                    "Choose suitable protein foods that fit your regular diet."
            };
        }


        /* ---------- ENERGY ---------- */

        if (focus === "Energy") {

            return {
                title: "Balanced Meal Choices",

                text:
                    "Combine a suitable grain or other carbohydrate with protein and vegetables."
            };
        }


        /* ---------- HYDRATION ---------- */

        if (focus === "Hydration") {

            return {
                title: "Hydration Choices",

                text:
                    "Drink water regularly and include suitable water-rich foods."
            };
        }


        /* ---------- GENERAL ---------- */

        return {
            title: "Your Food Choices",

            text:
                "Choose foods that fit your dietary preference while keeping meals varied."
        };
    }


    /* =====================================================
       04 — EASY MEAL IDEA
       ===================================================== */

    function getNutrientInfo(focus) {

        if (focus === "Iron") {

            return {
                title: "Easy Meal Idea",

                text:
                    "Try dal with leafy vegetables and rice or roti as part of a balanced meal."
            };
        }


        if (focus === "Calcium") {

            return {
                title: "Easy Meal Idea",

                text:
                    "Try curd with a meal, milk with breakfast or a suitable calcium-fortified alternative."
            };
        }


        if (focus === "Protein") {

            return {
                title: "Easy Meal Idea",

                text:
                    "Add dal, beans, eggs, dairy or another suitable protein food to your meal."
            };
        }


        if (focus === "Energy") {

            return {
                title: "Easy Meal Idea",

                text:
                    "Combine a grain or other carbohydrate with protein and vegetables for a balanced meal."
            };
        }


        if (focus === "Hydration") {

            return {
                title: "Easy Hydration Idea",

                text:
                    "Keep a water bottle nearby and choose water regularly throughout the day."
            };
        }


        return {
            title: "Easy Meal Idea",

            text:
                "Combine vegetables, whole grains and a suitable protein source in your meals."
        };
    }


    /* =====================================================
       05 — HELPFUL TIP
       ===================================================== */

    function getDailyInfo(trimester, focus) {

        if (focus === "Iron") {

            return {
                title: "Helpful Iron Tip",

                text:
                    "Pair plant-based iron foods with vitamin-C-rich foods such as citrus fruits."
            };
        }


        if (focus === "Calcium") {

            return {
                title: "Helpful Calcium Tip",

                text:
                    "Include a suitable calcium-rich food regularly rather than relying on one meal."
            };
        }


        if (focus === "Protein") {

            return {
                title: "Helpful Protein Tip",

                text:
                    "Try to include a suitable protein source in your regular meals."
            };
        }


        if (focus === "Energy") {

            return {
                title: "Helpful Energy Tip",

                text:
                    "Choose nutrient-rich meals and snacks instead of relying mainly on highly processed foods."
            };
        }


        if (focus === "Hydration") {

            return {
                title: "Helpful Hydration Tip",

                text:
                    "Keep water available and drink regularly throughout the day."
            };
        }


        return {
            title: "Daily Reminder",

            text:
                "Aim for variety, balanced meals and regular hydration."
        };
    }


    /* =====================================================
       PERSONALIZED SUGGESTION LIST
       ===================================================== */

    function getPersonalizedRecommendations(data) {

        const trimester =
            getTrimester(data.pregnancyWeek);


        const focus =
            data.nutritionFocus;


        const preference =
            data.preference;


        const stage =
            getStageInfo(
                data.pregnancyWeek,
                focus
            );


        const focusInfo =
            getFocusInfo(focus);


        const dietInfo =
            getDietInfo(
                preference,
                focus
            );


        const nutrientInfo =
            getNutrientInfo(focus);


        const dailyInfo =
            getDailyInfo(
                trimester,
                focus
            );


        return [

            stage.text,

            focusInfo.text,

            dietInfo.text,

            nutrientInfo.text,

            dailyInfo.text

        ];
    }


    /* =====================================================
       UPDATE PERSONALIZED PAGE
       ===================================================== */

    function updatePersonalizedRecommendations() {

        const trimester =
            getTrimester(
                userDetails.pregnancyWeek
            );


        const focus =
            userDetails.nutritionFocus;


        const preference =
            userDetails.preference;


        /* ---------- SUMMARY ---------- */

        const summaryTrimester =
            document.getElementById(
                "summaryTrimester"
            );


        const summaryFocus =
            document.getElementById(
                "summaryFocus"
            );


        const summaryPreference =
            document.getElementById(
                "summaryPreference"
            );


        if (summaryTrimester) {

            summaryTrimester.textContent =
                trimester;

        }


        if (summaryFocus) {

            summaryFocus.textContent =
                focus === "General"
                    ? "General Nutrition"
                    : focus;

        }


        if (summaryPreference) {

            summaryPreference.textContent =
                preference;

        }


        /* ---------- 01: YOUR STAGE ---------- */

        const stageInfo =
            getStageInfo(
                userDetails.pregnancyWeek,
                focus
            );


        const stageTitle =
            document.getElementById(
                "stageCardTitle"
            );


        const stageText =
            document.getElementById(
                "stageRecommendation"
            );


        if (stageTitle) {

            stageTitle.textContent =
                stageInfo.title;

        }


        if (stageText) {

            stageText.textContent =
                stageInfo.text;

        }


        /* ---------- 02: WHAT TO EAT ---------- */

        const focusInfo =
            getFocusInfo(focus);


        const focusTitle =
            document.getElementById(
                "focusCardTitle"
            );


        const focusText =
            document.getElementById(
                "focusRecommendation"
            );


        if (focusTitle) {

            focusTitle.textContent =
                focusInfo.title;

        }


        if (focusText) {

            focusText.textContent =
                focusInfo.text;

        }


        /* ---------- 03: YOUR FOOD CHOICES ---------- */

        const dietInfo =
            getDietInfo(
                preference,
                focus
            );


        const dietTitle =
            document.getElementById(
                "dietCardTitle"
            );


        const dietText =
            document.getElementById(
                "dietRecommendation"
            );


        if (dietTitle) {

            dietTitle.textContent =
                dietInfo.title;

        }


        if (dietText) {

            dietText.textContent =
                dietInfo.text;

        }


        /* ---------- 04: EASY MEAL IDEA ---------- */

        const nutrientInfo =
            getNutrientInfo(focus);


        const nutrientTitle =
            document.getElementById(
                "nutrientCardTitle"
            );


        const nutrientText =
            document.getElementById(
                "nutrientRecommendation"
            );


        if (nutrientTitle) {

            nutrientTitle.textContent =
                nutrientInfo.title;

        }


        if (nutrientText) {

            nutrientText.textContent =
                nutrientInfo.text;

        }


        /* ---------- 05: HELPFUL TIP ---------- */

        const dailyInfo =
            getDailyInfo(
                trimester,
                focus
            );


        const dailyTitle =
            document.getElementById(
                "mealCardTitle"
            );


        const dailyText =
            document.getElementById(
                "dailyRecommendation"
            );


        if (dailyTitle) {

            dailyTitle.textContent =
                dailyInfo.title;

        }


        if (dailyText) {

            dailyText.textContent =
                dailyInfo.text;

        }


        /* ---------- PERSONALIZED LIST ---------- */

        const recommendationList =
            document.getElementById(
                "personalizedRecommendations"
            );


        if (recommendationList) {

            const recommendations =
                getPersonalizedRecommendations(
                    userDetails
                );


            recommendationList.innerHTML = "";


            recommendations.forEach(
                function (item) {

                    const li =
                        document.createElement(
                            "li"
                        );


                    li.textContent =
                        item;


                    recommendationList.appendChild(
                        li
                    );

                }
            );
        }
    }


    /* =====================================================
       CUSTOMIZE MODAL
       ===================================================== */

    function openCustomizeModal() {

        const modal =
            document.getElementById(
                "customizeModal"
            );


        if (!modal) return;


        const weekInput =
            document.getElementById(
                "pregnancyWeek"
            );


        const focusInput =
            document.getElementById(
                "nutritionFocus"
            );


        const preferenceInput =
            document.getElementById(
                "dietPreference"
            );


        weekInput.value =
            userDetails.pregnancyWeek || "";


        focusInput.value =
            userDetails.nutritionFocus;


        preferenceInput.value =
            userDetails.preference;


        modal.classList.add(
            "show"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        setTimeout(
            function () {

                weekInput.focus();

            },
            50
        );
    }


    function closeCustomizeModal() {

        const modal =
            document.getElementById(
                "customizeModal"
            );


        if (!modal) return;


        modal.classList.remove(
            "show"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );
    }


    function saveCustomizeDetails() {

        const weekInput =
            document.getElementById(
                "pregnancyWeek"
            );


        const focusInput =
            document.getElementById(
                "nutritionFocus"
            );


        const preferenceInput =
            document.getElementById(
                "dietPreference"
            );


        const week =
            Number(
                weekInput.value
            );


        if (
            weekInput.value &&
            (week < 1 || week > 42)
        ) {

            alert(
                "Please enter a pregnancy week between 1 and 42."
            );

            return;
        }


        userDetails.pregnancyWeek =
            week || 0;


        userDetails.nutritionFocus =
            focusInput.value;


        userDetails.preference =
            preferenceInput.value;


        updatePersonalizedRecommendations();


        closeCustomizeModal();
    }


    /* =====================================================
       15 CRAVING CARDS
       ===================================================== */

    const cravings = [

        {
            name: "Chocolate",
            category: "Sweet",
            front: "Chocolate",
            backTitle: "Healthier ways to enjoy it",
            suggestions: [
                "Choose a small portion and enjoy it mindfully.",
                "Consider dark chocolate with a higher cocoa content.",
                "Pair a small portion with fruit or nuts."
            ]
        },


        {
            name: "Junk Food",
            category: "Other",
            front: "Junk Food",
            backTitle: "Try a balanced alternative",
            suggestions: [
                "Try homemade versions with vegetables and whole grains.",
                "Choose baked or lightly prepared options when possible.",
                "Add a protein or vegetable side."
            ]
        },


        {
            name: "Ice Cream",
            category: "Dairy",
            front: "Ice Cream",
            backTitle: "Try instead",
            suggestions: [
                "Try yogurt with fruit.",
                "Choose a smaller serving when enjoying ice cream.",
                "Add fruit or nuts for additional nutrients."
            ]
        },


        {
            name: "Sweets",
            category: "Sweet",
            front: "Sweets",
            backTitle: "Satisfy your sweet craving",
            suggestions: [
                "Try fruit with yogurt.",
                "Choose smaller portions of sweet foods.",
                "Try oats or homemade snacks with fruit."
            ]
        },


        {
            name: "Pizza",
            category: "Other",
            front: "Pizza",
            backTitle: "Make it more balanced",
            suggestions: [
                "Choose vegetable toppings.",
                "Add a suitable protein source.",
                "A homemade version can make ingredients easier to control."
            ]
        },


        {
            name: "Spicy Foods",
            category: "Spicy",
            front: "Spicy Foods",
            backTitle: "Enjoy mindfully",
            suggestions: [
                "Choose a spice level that feels comfortable.",
                "Pair with suitable cooling foods if helpful.",
                "Choose milder options if spicy foods cause discomfort."
            ]
        },


        {
            name: "Sour Foods",
            category: "Sour",
            front: "Sour Foods",
            backTitle: "Sour craving ideas",
            suggestions: [
                "Try fresh fruits with a naturally sour taste.",
                "Use lemon or lime to add flavor.",
                "Choose options that do not cause discomfort."
            ]
        },


        {
            name: "Salty Foods",
            category: "Salty",
            front: "Salty Foods",
            backTitle: "Crunch without excess salt",
            suggestions: [
                "Try unsalted or lightly salted nuts.",
                "Roasted chickpeas can provide a crunchy option.",
                "Choose homemade snacks where you can control the salt."
            ]
        },


        {
            name: "Fatty Foods",
            category: "Other",
            front: "Fatty Foods",
            backTitle: "Choose nourishing fats",
            suggestions: [
                "Try nuts and seeds.",
                "Choose suitable avocado or other nutrient-rich foods.",
                "Prefer balanced meals instead of very heavy portions."
            ]
        },


        {
            name: "Dairy Products",
            category: "Dairy",
            front: "Dairy Products",
            backTitle: "Dairy choices",
            suggestions: [
                "Choose suitable milk, curd or yogurt.",
                "Consider paneer or other appropriate dairy foods.",
                "Choose pasteurized products where applicable."
            ]
        },


        {
            name: "Crunchy Foods",
            category: "Crunchy",
            front: "Crunchy Foods",
            backTitle: "Healthy crunch",
            suggestions: [
                "Try roasted chickpeas.",
                "Choose nuts or seeds where appropriate.",
                "Fresh fruits and vegetables can provide crunch."
            ]
        },


        {
            name: "Fruits & Veggies",
            category: "Fruits & Veggies",
            front: "Fruits & Veggies",
            backTitle: "Keep variety",
            suggestions: [
                "Try different colors of fruits and vegetables.",
                "Add vegetables to main meals.",
                "Keep washed fruit available for convenient snacks."
            ]
        },


        {
            name: "Dirt / Soil",
            category: "Other",
            front: "Dirt / Soil",
            backTitle: "Important: Do not consume",
            suggestions: [
                "Do not eat soil or dirt.",
                "Persistent non-food cravings should be discussed with a healthcare professional.",
                "Seek professional guidance rather than consuming the item."
            ],
            medical: true
        },


        {
            name: "Chalk",
            category: "Other",
            front: "Chalk",
            backTitle: "Important: Do not consume",
            suggestions: [
                "Do not eat chalk.",
                "Persistent non-food cravings should be discussed with a healthcare professional.",
                "Seek professional guidance rather than consuming the item."
            ],
            medical: true
        },


        {
            name: "Soap / Toothpaste",
            category: "Other",
            front: "Soap / Toothpaste",
            backTitle: "Important: Do not consume",
            suggestions: [
                "Do not consume soap or toothpaste.",
                "Persistent non-food cravings should be discussed with a healthcare professional.",
                "Seek professional advice if these cravings continue."
            ],
            medical: true
        }

    ];


    let activeFilter = "All";

    let searchTerm = "";


    /* =====================================================
       CREATE CRAVING CARD
       ===================================================== */

    function createCravingCard(item) {

        const container =
            document.createElement("article");


        container.className =
            "craving-card-container";


        const card =
            document.createElement("div");


        card.className =
            "craving-card";


        const front =
            document.createElement("div");


        front.className =
            "craving-card-front";


        const category =
            document.createElement("div");


        category.className =
            "card-category";


        category.textContent =
            item.category;


        const frontTitle =
            document.createElement("h3");


        frontTitle.textContent =
            item.front;


        const frontText =
            document.createElement("p");


        frontText.textContent =
            "Tap to explore";


        const frontHint =
            document.createElement("div");


        frontHint.className =
            "flip-hint";


        frontHint.textContent =
            "Click to flip";


        front.appendChild(category);

        front.appendChild(frontTitle);

        front.appendChild(frontText);

        front.appendChild(frontHint);


        const back =
            document.createElement("div");


        back.className =
            "craving-card-back";


        const backTitle =
            document.createElement("h3");


        backTitle.textContent =
            item.backTitle;


        const list =
            document.createElement("ul");


        item.suggestions.forEach(
            function (suggestion) {

                const li =
                    document.createElement("li");


                li.textContent =
                    suggestion;


                list.appendChild(li);

            }
        );


        back.appendChild(backTitle);

        back.appendChild(list);


        if (item.medical) {

            const medicalNote =
                document.createElement("div");


            medicalNote.className =
                "medical-note";


            medicalNote.textContent =
                "Non-food cravings should not be consumed. Consider discussing persistent cravings with a healthcare professional.";


            back.appendChild(
                medicalNote
            );
        }


        const backHint =
            document.createElement("div");


        backHint.className =
            "flip-hint";


        backHint.textContent =
            "Click to flip back";


        back.appendChild(
            backHint
        );


        card.appendChild(front);

        card.appendChild(back);

        container.appendChild(card);


        container.addEventListener(
            "click",
            function () {

                card.classList.toggle(
                    "flipped"
                );

            }
        );


        return container;
    }


    /* =====================================================
       RENDER CRAVING CARDS
       ===================================================== */

    function renderCravingCards() {

        const grid =
            document.getElementById(
                "cravingCardsGrid"
            );


        if (!grid) return;


        grid.innerHTML = "";


        const filtered =
            cravings.filter(
                function (item) {

                    const matchesFilter =
                        activeFilter === "All" ||
                        item.category === activeFilter;


                    const matchesSearch =
                        !searchTerm ||
                        item.name
                            .toLowerCase()
                            .includes(searchTerm);


                    return (
                        matchesFilter &&
                        matchesSearch
                    );

                }
            );


        if (!filtered.length) {

            const empty =
                document.createElement("p");


            empty.textContent =
                "No cravings found.";


            empty.style.color =
                "#77748a";


            grid.appendChild(
                empty
            );


            return;
        }


        filtered.forEach(
            function (item) {

                grid.appendChild(
                    createCravingCard(item)
                );

            }
        );
    }


    /* =====================================================
       EXPLORE SECTION
       ===================================================== */

    function toggleExplore() {

        const content =
            document.getElementById(
                "exploreContent"
            );


        const button =
            document.getElementById(
                "toggleExploreBtn"
            );


        if (!content || !button) return;


        const isHidden =
            content.hidden;


        content.hidden =
            !isHidden;


        button.classList.toggle(
            "open",
            isHidden
        );


        const text =
            button.querySelector("span");


        if (text) {

            text.textContent =
                isHidden
                    ? "Hide Cravings"
                    : "Explore";

        }


        if (isHidden) {

            renderCravingCards();

        }
    }


    /* =====================================================
       GENERIC TOGGLES
       ===================================================== */

    function setupToggle(
        buttonId,
        contentId
    ) {

        const button =
            document.getElementById(
                buttonId
            );


        const content =
            document.getElementById(
                contentId
            );


        if (!button || !content) return;


        button.addEventListener(
            "click",
            function () {

                const isHidden =
                    content.hidden;


                content.hidden =
                    !isHidden;


                button.classList.toggle(
                    "open",
                    isHidden
                );


                const label =
                    button.querySelector(
                        "span"
                    );


                if (!label) return;


                if (
                    buttonId ===
                    "toggleFoodPlanBtn"
                ) {

                    label.textContent =
                        isHidden
                            ? "Hide Plan"
                            : "View Plan";

                }

                else if (
                    buttonId ===
                    "toggleTipsBtn"
                ) {

                    label.textContent =
                        isHidden
                            ? "Hide Tips"
                            : "Show Tips";

                }

                else if (
                    buttonId ===
                    "toggleNotesBtn"
                ) {

                    label.textContent =
                        isHidden
                            ? "Hide Notes"
                            : "Show Notes";

                }

            }
        );
    }


    /* =====================================================
       TABS
       ===================================================== */

    function setupTabs() {

        const tabs =
            document.querySelectorAll(
                ".craving-tab"
            );


        tabs.forEach(
            function (tab) {

                tab.addEventListener(
                    "click",
                    function () {

                        tabs.forEach(
                            function (item) {

                                item.classList.remove(
                                    "active"
                                );

                            }
                        );


                        tab.classList.add(
                            "active"
                        );


                        const targetId =
                            tab.dataset.target;


                        const target =
                            document.getElementById(
                                targetId
                            );


                        if (!target) return;


                        target.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });


                        if (
                            targetId ===
                            "exploreSection"
                        ) {

                            const content =
                                document.getElementById(
                                    "exploreContent"
                                );


                            if (
                                content &&
                                content.hidden
                            ) {

                                toggleExplore();

                            }

                        }

                        else if (
                            targetId ===
                            "foodPlanSection"
                        ) {

                            const content =
                                document.getElementById(
                                    "foodPlanContent"
                                );


                            if (
                                content &&
                                content.hidden
                            ) {

                                document
                                    .getElementById(
                                        "toggleFoodPlanBtn"
                                    )
                                    ?.click();

                            }

                        }

                        else if (
                            targetId ===
                            "nutritionTipsSection"
                        ) {

                            const content =
                                document.getElementById(
                                    "tipsContent"
                                );


                            if (
                                content &&
                                content.hidden
                            ) {

                                document
                                    .getElementById(
                                        "toggleTipsBtn"
                                    )
                                    ?.click();

                            }

                        }

                        else if (
                            targetId ===
                            "importantNotesSection"
                        ) {

                            const content =
                                document.getElementById(
                                    "notesContent"
                                );


                            if (
                                content &&
                                content.hidden
                            ) {

                                document
                                    .getElementById(
                                        "toggleNotesBtn"
                                    )
                                    ?.click();

                            }

                        }

                    }
                );

            }
        );
    }


    /* =====================================================
       FOOD PLAN
       ===================================================== */

    const foodPlan = {

        breakfast: "",

        midMorning: "",

        lunch: "",

        evening: "",

        dinner: ""

    };


    /* =====================================================
   WEEKLY FOOD PLAN
   ===================================================== */

let selectedFoodPlanDay = "monday";
let currentWeeklyPlan = null;


const dayNames = {
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday"
};


const dayDescriptions = {
    monday: "A balanced start to the week.",
    tuesday: "A varied combination of grains, fruits and protein foods.",
    wednesday: "A balanced mid-week meal plan.",
    thursday: "A varied plan with vegetables and nourishing foods.",
    friday: "A simple and balanced end-of-week plan.",
    saturday: "A nutritious weekend meal plan.",
    sunday: "A balanced Sunday meal plan."
};


/* =====================================================
   GENERATE WEEKLY PLAN
   ===================================================== */

function generateWeeklyFoodPlan() {

    const focus =
        userDetails.nutritionFocus || "General";

    const preference =
        userDetails.preference || "No Preference";


    const vegetarianMeals = [

        {
            breakfast: "Oats with banana and almonds",
            midMorning: "Apple with walnuts",
            lunch: "Rice, dal and spinach",
            evening: "Yogurt with fruit",
            dinner: "Chapati with vegetable curry"
        },

        {
            breakfast: "Idli with vegetable sambar",
            midMorning: "Banana and almonds",
            lunch: "Vegetable pulao with curd",
            evening: "Fruit bowl",
            dinner: "Chapati with dal and vegetables"
        },

        {
            breakfast: "Vegetable upma with fruit",
            midMorning: "Orange with nuts",
            lunch: "Rice with spinach dal",
            evening: "Curd with fruit",
            dinner: "Roti with paneer and vegetables"
        },

        {
            breakfast: "Dosa with vegetable sambar",
            midMorning: "Apple and walnuts",
            lunch: "Rice with dal and leafy vegetables",
            evening: "Yogurt with banana",
            dinner: "Vegetable khichdi with curd"
        },

        {
            breakfast: "Poha with vegetables and peanuts",
            midMorning: "Seasonal fruit",
            lunch: "Rice with dal and vegetable curry",
            evening: "Fruit with yogurt",
            dinner: "Chapati with mixed vegetables"
        },

        {
            breakfast: "Vegetable pongal with fruit",
            midMorning: "Banana with almonds",
            lunch: "Vegetable rice with curd",
            evening: "Roasted chickpeas",
            dinner: "Roti with dal and vegetables"
        },

        {
            breakfast: "Vegetable paratha with curd",
            midMorning: "Fruit bowl with nuts",
            lunch: "Rice with dal and vegetables",
            evening: "Yogurt with fruit",
            dinner: "Vegetable khichdi"
        }

    ];


    const nonVegetarianMeals = [

        {
            breakfast: "Oats with banana and nuts",
            midMorning: "Apple with walnuts",
            lunch: "Rice, dal and chicken curry",
            evening: "Yogurt with fruit",
            dinner: "Chapati with vegetable curry"
        },

        {
            breakfast: "Idli with sambar and boiled egg",
            midMorning: "Banana and almonds",
            lunch: "Rice with vegetables and egg curry",
            evening: "Fruit bowl",
            dinner: "Chapati with dal and vegetables"
        },

        {
            breakfast: "Vegetable upma with fruit",
            midMorning: "Orange with nuts",
            lunch: "Rice with spinach dal and chicken",
            evening: "Curd with fruit",
            dinner: "Roti with vegetables and egg"
        },

        {
            breakfast: "Dosa with vegetable sambar",
            midMorning: "Apple and walnuts",
            lunch: "Rice with dal and egg curry",
            evening: "Yogurt with banana",
            dinner: "Vegetable khichdi with curd"
        },

        {
            breakfast: "Poha with vegetables and peanuts",
            midMorning: "Seasonal fruit",
            lunch: "Rice with dal and chicken",
            evening: "Fruit with yogurt",
            dinner: "Chapati with mixed vegetables"
        },

        {
            breakfast: "Vegetable pongal with fruit",
            midMorning: "Banana with almonds",
            lunch: "Vegetable rice with egg curry",
            evening: "Roasted chickpeas",
            dinner: "Roti with dal and vegetables"
        },

        {
            breakfast: "Vegetable paratha with curd",
            midMorning: "Fruit bowl with nuts",
            lunch: "Rice with dal and chicken",
            evening: "Yogurt with fruit",
            dinner: "Vegetable khichdi"
        }

    ];


    const meals =
        preference === "Non-Vegetarian"
            ? nonVegetarianMeals
            : vegetarianMeals;


    const focusAdditions = {

        Iron: [
            "Add spinach or other leafy vegetables where suitable.",
            "Include lentils, beans or other iron-containing foods."
        ],

        Calcium: [
            "Include curd or another suitable calcium-rich food.",
            "Include dairy or a suitable calcium-fortified alternative."
        ],

        Protein: [
            "Include dal, beans, dairy, eggs or another suitable protein source.",
            "Include a suitable protein-rich food with meals."
        ],

        Energy: [
            "Include balanced grains with protein and vegetables.",
            "Choose nourishing meals with adequate variety."
        ],

        Hydration: [
            "Keep water available throughout the day.",
            "Choose water regularly with meals and snacks."
        ]

    };


    const selectedFocus =
        focusAdditions[focus];


    const adjustedMeals =
        meals.map(function (day, index) {

            const copy = {
                ...day
            };


            if (
                selectedFocus &&
                index % 2 === 0
            ) {

                copy.evening =
                    copy.evening +
                    " • " +
                    selectedFocus[0];

            }


            return copy;

        });


    currentWeeklyPlan = {

        monday: adjustedMeals[0],
        tuesday: adjustedMeals[1],
        wednesday: adjustedMeals[2],
        thursday: adjustedMeals[3],
        friday: adjustedMeals[4],
        saturday: adjustedMeals[5],
        sunday: adjustedMeals[6]

    };


    selectedFoodPlanDay = "monday";

    renderWeeklyFoodPlan();

}


/* =====================================================
   DISPLAY SELECTED DAY
   ===================================================== */

function renderWeeklyFoodPlan() {

    if (!currentWeeklyPlan) {
        return;
    }


    const plan =
        currentWeeklyPlan[selectedFoodPlanDay];


    if (!plan) {
        return;
    }


    function setText(id, value) {

        const element =
            document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    }


    setText(
        "selectedDayTitle",
        dayNames[selectedFoodPlanDay]
    );


    setText(
        "selectedDayDescription",
        dayDescriptions[selectedFoodPlanDay]
    );


    setText(
        "breakfastMeal",
        plan.breakfast
    );


    setText(
        "midMorningMeal",
        plan.midMorning
    );


    setText(
        "lunchMeal",
        plan.lunch
    );


    setText(
        "eveningMeal",
        plan.evening
    );


    setText(
        "dinnerMeal",
        plan.dinner
    );


    document
        .querySelectorAll(".week-day")
        .forEach(function (button) {

            button.classList.toggle(
                "active",
                button.dataset.day ===
                    selectedFoodPlanDay
            );

        });

}


/* =====================================================
   DAY BUTTONS
   ===================================================== */

function setupWeekDayButtons() {

    document
        .querySelectorAll(".week-day")
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    selectedFoodPlanDay =
                        button.dataset.day;

                    renderWeeklyFoodPlan();

                }
            );

        });

}


/* =====================================================
   SAVE PLAN
   ===================================================== */

async function saveWeeklyFoodPlan() {

    if (!currentWeeklyPlan) {
        return;
    }


    const csrfToken =
        document
            .querySelector(
                'meta[name="csrf-token"]'
            )
            ?.getAttribute("content");


    const response =
        await fetch(
            "/api/meal-plans/save",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json",

                    "X-CSRFToken":
                        csrfToken || ""
                },

                body: JSON.stringify({

                    pregnancy_week:
                        Number(
                            userDetails.pregnancyWeek ||
                            0
                        ),

                    nutrition_focus:
                        userDetails.nutritionFocus ||
                        "General",

                    dietary_preference:
                        userDetails.preference ||
                        "No Preference",

                    plan:
                        currentWeeklyPlan

                })
            }
        );


    const data =
        await response.json();


    if (
        !response.ok ||
        !data.success
    ) {

        throw new Error(
            data.message ||
            "Could not save the plan."
        );

    }

}


/* =====================================================
   GENERATE BUTTON
   ===================================================== */

function setupFoodPlanGenerator() {

    const button =
        document.getElementById(
            "generateFoodPlanBtn"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        async function () {

            if (
                !userDetails.pregnancyWeek ||
                userDetails.pregnancyWeek < 1
            ) {

                alert(
                    "Please select your pregnancy week first."
                );

                return;
            }


            button.disabled = true;

            button.textContent =
                "Generating...";


            try {

                generateWeeklyFoodPlan();

                await saveWeeklyFoodPlan();


                const status =
                    document.getElementById(
                        "foodPlanStatus"
                    );


                if (status) {

                    status.textContent =
                        "Your new weekly plan has been generated and saved to Previous Plans.";

                }


                await loadPreviousFoodPlans();

            }

            catch (error) {

                console.error(error);

                alert(
                    "Could not save the weekly plan. Please try again."
                );

            }

            finally {

                button.disabled = false;

                button.textContent =
                    "Generate Weekly Plan";

            }

        }
    );

}


/* =====================================================
   PREVIOUS PLANS
   ===================================================== */

async function loadPreviousFoodPlans() {

    const container =
        document.getElementById(
            "previousPlansList"
        );


    if (!container) {
        return;
    }


    try {

        const response =
            await fetch(
                "/api/meal-plans/history"
            );


        const plans =
            await response.json();


        if (
            !response.ok ||
            !Array.isArray(plans) ||
            plans.length === 0
        ) {

            container.innerHTML = `
                <p class="previous-plan-empty">
                    No previous plans yet.
                </p>
            `;

            return;
        }


        container.innerHTML = "";


        plans.forEach(function (item) {

            const date =
                new Date(
                    item.generated_at
                );


            const formattedDate =
                date.toLocaleDateString(
                    "en-IN",
                    {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    }
                );


            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "previous-plan-card";


            card.innerHTML = `

                <div class="previous-plan-info">

                    <strong>
                        Weekly Meal Plan
                    </strong>

                    <span>
                        Generated on ${formattedDate}
                    </span>

                    <span>
                        Pregnancy Week:
                        ${item.pregnancy_week}
                    </span>

                    <span>
                        Focus:
                        ${item.nutrition_focus}
                    </span>

                    <span>
                        Preference:
                        ${item.dietary_preference}
                    </span>

                </div>


                <button
                    type="button"
                    class="secondary-button previous-plan-view">

                    View Plan

                </button>

            `;


            card
                .querySelector(
                    ".previous-plan-view"
                )
                .addEventListener(
                    "click",
                    function () {

                        currentWeeklyPlan =
                            item.plan;

                        selectedFoodPlanDay =
                            "monday";

                        renderWeeklyFoodPlan();


                        const status =
                            document.getElementById(
                                "foodPlanStatus"
                            );


                        if (status) {

                            status.textContent =
                                "Viewing a previous saved plan.";

                        }

                    }
                );


            container.appendChild(card);

        });

    }

    catch (error) {

        console.error(
            "Could not load meal plan history:",
            error
        );

    }

}
    /* =====================================================
       SEARCH + FILTER
       ===================================================== */

   /* =====================================================
   SEARCH + FILTER
   ===================================================== */

function setupSearchAndFilters() {

    const search =
        document.getElementById(
            "cravingSearch"
        );


    if (search) {

        search.addEventListener(
            "input",
            function () {

                searchTerm =
                    search.value
                        .trim()
                        .toLowerCase();


                renderCravingCards();

            }
        );

    }


    document
        .querySelectorAll(
            ".filter-button"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        document
                            .querySelectorAll(
                                ".filter-button"
                            )
                            .forEach(
                                function (item) {

                                    item.classList.remove(
                                        "active"
                                    );

                                }
                            );


                        button.classList.add(
                            "active"
                        );


                        activeFilter =
                            button.dataset.filter;


                        renderCravingCards();

                    }
                );

            }
        );
}


/* =====================================================
   INTERACTIVE RECOMMENDATION CARDS
   ===================================================== */

const reminderStorageKey =
    "sishuAnagataDailyReminder";

const streakStorageKey =
    "sishuAnagataNutritionStreak";


/* =====================================================
   RECOMMENDATION MODAL
   ===================================================== */

function getRecommendationModal() {

    return document.getElementById(
        "recommendationModal"
    );

}


function closeRecommendationModal() {

    const modal =
        getRecommendationModal();

    if (!modal) return;


    modal.classList.remove(
        "show"
    );


    modal.setAttribute(
        "aria-hidden",
        "true"
    );

}


function openRecommendationModal(type) {

    const modal =
        getRecommendationModal();


    const title =
        document.getElementById(
            "recommendationModalTitle"
        );


    const description =
        document.getElementById(
            "recommendationModalDescription"
        );


    const body =
        document.getElementById(
            "recommendationModalBody"
        );


    if (
        !modal ||
        !title ||
        !description ||
        !body
    ) {
        return;
    }


    const stage =
        getStageInfo(
            userDetails.pregnancyWeek,
            userDetails.nutritionFocus
        );


    const focus =
        getFocusInfo(
            userDetails.nutritionFocus
        );


    const diet =
        getDietInfo(
            userDetails.preference,
            userDetails.nutritionFocus
        );


    const meal =
        getNutrientInfo(
            userDetails.nutritionFocus
        );


    /* ---------- CARD 01 ---------- */

    if (type === "stage") {

        title.textContent =
            stage.title;


        description.textContent =
            "Guidance based on your current pregnancy stage.";


        body.innerHTML = `
            <h3>${stage.title}</h3>

            <p>
                ${stage.text}
            </p>

            <div class="reminder-box">

                <strong>
                    Current pregnancy week:
                </strong>

                ${userDetails.pregnancyWeek || "Not selected"}

            </div>
        `;
    }


    /* ---------- CARD 02 ---------- */

    else if (type === "eat") {

        title.textContent =
            focus.title;


        description.textContent =
            "Food guidance based on your selected nutrition focus.";


        body.innerHTML = `
            <h3>
                ${focus.title}
            </h3>

            <p>
                ${focus.text}
            </p>

            <div class="reminder-box">

                <strong>
                    Nutrition focus:
                </strong>

                ${
                    userDetails.nutritionFocus === "General"
                        ? "General Nutrition"
                        : userDetails.nutritionFocus
                }

            </div>
        `;
    }


    /* ---------- CARD 03 ---------- */

    else if (type === "choices") {

        title.textContent =
            diet.title;


        description.textContent =
            "Suggestions that match your selected dietary preference.";


        body.innerHTML = `
            <h3>
                ${diet.title}
            </h3>

            <p>
                ${diet.text}
            </p>

            <div class="reminder-box">

                <strong>
                    Dietary preference:
                </strong>

                ${userDetails.preference}

            </div>
        `;
    }


    /* ---------- CARD 04 ---------- */

    else if (type === "meal") {

        title.textContent =
            meal.title;


        description.textContent =
            "A simple meal idea based on your nutrition focus.";


        body.innerHTML = `
            <h3>
                ${meal.title}
            </h3>

            <p>
                ${meal.text}
            </p>

            <div class="reminder-box">

                <strong>
                    Weekly plan:
                </strong>

                Open My Food Plan below to generate
                your personalized 7-day meal plan.

            </div>
        `;
    }


    /* ---------- CARD 05 ---------- */

    else if (type === "reminder") {

        renderReminderModal(
            title,
            description,
            body
        );

    }


    modal.classList.add(
        "show"
    );


    modal.setAttribute(
        "aria-hidden",
        "false"
    );
}


/* =====================================================
   DAILY REMINDER DATA
   ===================================================== */

function getReminderData() {

    try {

        return JSON.parse(
            localStorage.getItem(
                reminderStorageKey
            )
        ) || {

            enabled: false,

            time: "09:00"

        };

    }

    catch (error) {

        return {

            enabled: false,

            time: "09:00"

        };

    }

}


function saveReminderData(data) {

    localStorage.setItem(

        reminderStorageKey,

        JSON.stringify(data)

    );

}


/* =====================================================
   STREAK DATA
   ===================================================== */

function getStreakData() {

    try {

        return JSON.parse(
            localStorage.getItem(
                streakStorageKey
            )
        ) || {

            count: 0,

            lastCheckIn: ""

        };

    }

    catch (error) {

        return {

            count: 0,

            lastCheckIn: ""

        };

    }

}


/* =====================================================
   DATE HELPERS
   ===================================================== */

function getLocalDateKey(date) {

    const value =
        date || new Date();


    const year =
        value.getFullYear();


    const month =
        String(
            value.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            value.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}


function getYesterdayKey() {

    const yesterday =
        new Date();


    yesterday.setDate(
        yesterday.getDate() - 1
    );


    return getLocalDateKey(
        yesterday
    );

}


/* =====================================================
   CHECK-IN / STREAK
   ===================================================== */

function markNutritionCheckIn() {

    const today =
        getLocalDateKey();


    const yesterday =
        getYesterdayKey();


    const data =
        getStreakData();


    /* Already checked in today */

    if (
        data.lastCheckIn ===
        today
    ) {

        return data;

    }


    /* Continue streak */

    if (
        data.lastCheckIn ===
        yesterday
    ) {

        data.count += 1;

    }


    /* Start new streak */

    else {

        data.count = 1;

    }


    data.lastCheckIn =
        today;


    localStorage.setItem(

        streakStorageKey,

        JSON.stringify(data)

    );


    return data;

}


/* =====================================================
   DAILY REMINDER MODAL
   ===================================================== */

function renderReminderModal(
    title,
    description,
    body
) {

    const reminder =
        getReminderData();


    const streak =
        getStreakData();


    const today =
        getLocalDateKey();


    const checkedInToday =
        streak.lastCheckIn === today;


    title.textContent =
        "Daily Reminder & Streak";


    description.textContent =
        "Set a daily nutrition reminder and keep a simple daily check-in streak.";


    body.innerHTML = `

        <h3>
            Daily Nutrition Check-in
        </h3>


        <p>
            Use this as a small daily reminder to
            review your meals, hydration and nutrition goals.
        </p>


        <div class="reminder-box">

            <div class="reminder-row">

                <label for="dailyReminderTime">
                    Reminder time
                </label>


                <input
                    type="time"
                    id="dailyReminderTime"
                    value="${reminder.time || "09:00"}"
                >

            </div>


            <div class="reminder-row">

                <label class="reminder-toggle">

                    <input
                        type="checkbox"
                        id="dailyReminderEnabled"
                        ${
                            reminder.enabled
                                ? "checked"
                                : ""
                        }
                    >

                    Enable daily reminder

                </label>


                <button
                    type="button"
                    class="secondary-button"
                    id="saveReminderButton">

                    Save Reminder

                </button>

            </div>


            <div
                class="reminder-status"
                id="reminderStatus">

                ${
                    reminder.enabled
                        ? `Daily reminder set for ${reminder.time}.`
                        : "Daily reminder is currently off."
                }

            </div>

        </div>


        <div class="streak-box">

            <span
                class="streak-number"
                id="nutritionStreakNumber">

                ${streak.count || 0}

            </span>


            <span class="streak-label">

                day nutrition check-in streak

            </span>


            <button
                type="button"
                class="primary-button checkin-button"
                id="nutritionCheckInButton"
                ${
                    checkedInToday
                        ? "disabled"
                        : ""
                }>

                ${
                    checkedInToday
                        ? "✓ Checked in today"
                        : "Complete Today's Check-in"
                }

            </button>

        </div>

    `;


    /* Save reminder */

    document
        .getElementById(
            "saveReminderButton"
        )
        ?.addEventListener(

            "click",

            saveDailyReminder

        );


    /* Check-in */

    document
        .getElementById(
            "nutritionCheckInButton"
        )
        ?.addEventListener(

            "click",

            function () {

                const updated =
                    markNutritionCheckIn();


                const number =
                    document.getElementById(
                        "nutritionStreakNumber"
                    );


                const button =
                    document.getElementById(
                        "nutritionCheckInButton"
                    );


                if (number) {

                    number.textContent =
                        updated.count;

                }


                if (button) {

                    button.disabled =
                        true;


                    button.textContent =
                        "✓ Checked in today";

                }

            }

        );

}


/* =====================================================
   SAVE DAILY REMINDER
   ===================================================== */

function saveDailyReminder() {

    const timeInput =
        document.getElementById(
            "dailyReminderTime"
        );


    const enabledInput =
        document.getElementById(
            "dailyReminderEnabled"
        );


    const status =
        document.getElementById(
            "reminderStatus"
        );


    if (
        !timeInput ||
        !enabledInput
    ) {

        return;

    }


    const data = {

        enabled:
            enabledInput.checked,

        time:
            timeInput.value ||
            "09:00"

    };


    saveReminderData(
        data
    );


    if (status) {

        status.textContent =
            data.enabled

                ? `Daily reminder set for ${data.time}.`

                : "Daily reminder is currently off.";

    }


    /* Request browser notification */

    if (

        data.enabled &&

        "Notification" in window &&

        Notification.permission ===
            "default"

    ) {

        Notification
            .requestPermission()
            .catch(
                function () {}
            );

    }

}


/* =====================================================
   CHECK DAILY REMINDER
   ===================================================== */

function checkDailyReminder() {

    const reminder =
        getReminderData();


    if (
        !reminder.enabled ||
        !reminder.time
    ) {

        return;

    }


    const now =
        new Date();


    const currentTime =

        String(
            now.getHours()
        ).padStart(
            2,
            "0"
        )

        +

        ":"

        +

        String(
            now.getMinutes()
        ).padStart(
            2,
            "0"
        );


    const lastShownKey =
        "sishuAnagataReminderShown";


    const shownToday =

        localStorage.getItem(
            lastShownKey
        ) ===
        getLocalDateKey();


    if (

        currentTime ===
            reminder.time &&

        !shownToday

    ) {

        localStorage.setItem(

            lastShownKey,

            getLocalDateKey()

        );


        /* Browser notification */

        if (

            "Notification" in window &&

            Notification.permission ===
                "granted"

        ) {

            new Notification(

                "Sishu Anagata",

                {

                    body:
                        "Time for your daily nutrition check-in."

                }

            );

        }


        /* Fallback */

        else {

            alert(
                "🌸 Sishu Anagata: Time for your daily nutrition check-in."
            );

        }

    }

}


/* =====================================================
   SETUP RECOMMENDATION CARDS
   ===================================================== */

function setupRecommendationCards() {

    document
        .querySelectorAll(
            ".recommendation-card[data-recommendation]"
        )
        .forEach(

            function (card) {

                card.addEventListener(

                    "click",

                    function () {

                        openRecommendationModal(

                            card.dataset.recommendation

                        );

                    }

                );

            }

        );


    document
        .getElementById(
            "closeRecommendationModal"
        )
        ?.addEventListener(

            "click",

            closeRecommendationModal

        );


    document
        .getElementById(
            "recommendationModalOverlay"
        )
        ?.addEventListener(

            "click",

            closeRecommendationModal

        );

}


/* =====================================================
   MODALS
   ===================================================== */

function setupModals() {

    /* Customize details */

    document
        .getElementById(
            "openCustomizeBtn"
        )
        ?.addEventListener(

            "click",

            openCustomizeModal

        );


    document
        .getElementById(
            "closeCustomizeBtn"
        )
        ?.addEventListener(

            "click",

            closeCustomizeModal

        );


    document
        .getElementById(
            "cancelCustomizeBtn"
        )
        ?.addEventListener(

            "click",

            closeCustomizeModal

        );


    document
        .getElementById(
            "modalOverlay"
        )
        ?.addEventListener(

            "click",

            closeCustomizeModal

        );


    document
        .getElementById(
            "saveCustomizeBtn"
        )
        ?.addEventListener(

            "click",

            saveCustomizeDetails

        );


    /* Escape key */

    document.addEventListener(

        "keydown",

        function (event) {

            if (
                event.key !==
                "Escape"
            ) {

                return;

            }


            closeCustomizeModal();


            closeRecommendationModal();

        }

    );

}


/* =====================================================
   INITIALIZATION
   ===================================================== */

function initialize() {

    /* Personalized recommendations */

    updatePersonalizedRecommendations();


    /* Tabs */

    setupTabs();


    /* Existing customize modal */

    setupModals();


    /* New interactive recommendation cards */

    setupRecommendationCards();


    /* Daily reminder */

    checkDailyReminder();


    /*
       Check every 30 seconds.
       This allows the reminder to trigger
       when the page is open.
    */

    setInterval(

        checkDailyReminder,

        30000

    );


    /* Search + filters */

    setupSearchAndFilters();


    /* Weekly food plan */

    setupWeekDayButtons();


    setupFoodPlanGenerator();


    loadPreviousFoodPlans();


    /* Section toggles */

    setupToggle(

        "toggleFoodPlanBtn",

        "foodPlanContent"

    );


    setupToggle(

        "toggleTipsBtn",

        "tipsContent"

    );


    setupToggle(

        "toggleNotesBtn",

        "notesContent"

    );


    /* Explore */

    document
        .getElementById(
            "toggleExploreBtn"
        )
        ?.addEventListener(

            "click",

            toggleExplore

        );

}


/* =====================================================
   PAGE LOAD
   ===================================================== */

if (

    document.readyState ===
    "loading"

) {

    document.addEventListener(

        "DOMContentLoaded",

        initialize,

        {
            once: true
        }

    );

}

else {

    initialize();

}


})();