document.addEventListener("DOMContentLoaded", function () {

    const chatbot =
        document.getElementById("ultrasoundChatbot");

    const header =
        chatbot
            ? chatbot.querySelector(".chatbot-header")
            : null;

    const closeButton =
        document.getElementById("chatbotClose");

    const form =
        document.getElementById("chatbotForm");

    const input =
        document.getElementById("chatbotInput");

    const messages =
        document.getElementById("chatbotMessages");

    const suggestionButtons =
        document.querySelectorAll(".chatbot-suggestion");


    /* ==========================================
       CHECK CHATBOT
       ========================================== */

    if (
        !chatbot ||
        !header ||
        !form ||
        !input ||
        !messages
    ) {

        console.error(
            "Ultrasound chatbot elements were not found."
        );

        return;
    }


    /* ==========================================
       OPEN CHAT
       ========================================== */

    function openChatbot() {

        chatbot.classList.add("open");

        setTimeout(function () {
            input.focus();
        }, 100);

    }


    /* ==========================================
       CLOSE CHAT
       ========================================== */

    function closeChatbot() {

        chatbot.classList.remove("open");

    }


    /* ==========================================
       CLICK BOT HEADER
       ========================================== */

    header.addEventListener(
        "click",
        function (event) {

            /*
             Do not toggle when close button
             itself is clicked.
            */

            if (
                closeButton &&
                closeButton.contains(event.target)
            ) {
                return;
            }


            /*
             When closed -> open
             When open -> close
            */

            if (
                chatbot.classList.contains("open")
            ) {

                closeChatbot();

            } else {

                openChatbot();

            }

        }
    );


    /* ==========================================
       CLOSE BUTTON
       ========================================== */

    if (closeButton) {

        closeButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                event.stopPropagation();

                closeChatbot();

            }
        );

    }


    /* ==========================================
       ADD MESSAGE
       ========================================== */

    function addMessage(
        text,
        type
    ) {

        const message =
            document.createElement("div");

        message.className =
            "chat-message " + type;

        message.textContent =
            text;

        messages.appendChild(
            message
        );

        messages.scrollTop =
            messages.scrollHeight;

        return message;

    }


    /* ==========================================
       GET CSRF TOKEN
       ========================================== */

    function getCsrfToken() {

        /*
         First get token from ultrasound form.
        */

        const tokenElement =
            document.querySelector(
                '#ultrasoundForm input[name="csrf_token"]'
            );


        if (tokenElement) {

            return tokenElement.value;

        }


        /*
         Backup: get token from base.html
        meta tag.
        */

        const metaToken =
            document.querySelector(
                'meta[name="csrf-token"]'
            );


        if (metaToken) {

            return metaToken.getAttribute(
                "content"
            );

        }


        return "";

    }


    /* ==========================================
       ASK BOT
       ========================================== */

    async function askBot(question) {

        question =
            String(question || "").trim();


        if (!question) {

            return;

        }


        /*
         Make sure chat is open.
        */

        openChatbot();


        /*
         Show user's question.
        */

        addMessage(
            question,
            "user"
        );


        /*
         Clear input.
        */

        input.value = "";


        /*
         Show loading message.
        */

        const loadingMessage =
            addMessage(
                "Thinking...",
                "bot"
            );


        try {

            const csrfToken =
                getCsrfToken();


            if (!csrfToken) {

                throw new Error(
                    "CSRF token was not found."
                );

            }


            /*
             Create request data.
            */

            const formData =
                new FormData();


            formData.append(
                "question",
                question
            );


            formData.append(
                "csrf_token",
                csrfToken
            );


            /*
             Send question to Flask.
            */

            const response =
                await fetch(
                    "/ultrasound/chat",
                    {
                        method: "POST",

                        credentials:
                            "same-origin",

                        headers: {
                            "X-CSRFToken":
                                csrfToken,

                            "Accept":
                                "application/json"
                        },

                        body:
                            formData
                    }
                );


            /*
             Check response type.
            */

            const contentType =
                response.headers.get(
                    "content-type"
                ) || "";


            let data;


            if (
                contentType.includes(
                    "application/json"
                )
            ) {

                data =
                    await response.json();

            } else {

                const serverText =
                    await response.text();


                throw new Error(
                    "Server returned HTTP " +
                    response.status +
                    ": " +
                    serverText.substring(
                        0,
                        200
                    )
                );

            }


            /*
             Remove Thinking...
            */

            loadingMessage.remove();


            /*
             If Flask returned an error.
            */

            if (
                !response.ok ||
                !data.success
            ) {

                addMessage(
                    data.answer ||
                    "Sorry, I could not process your question.",
                    "bot"
                );

                return;

            }


            /*
             Display real backend answer.
            */

            addMessage(
                data.answer,
                "bot"
            );


        } catch (error) {

            console.error(
                "Ultrasound chatbot error:",
                error
            );


            loadingMessage.remove();


            let errorMessage =
                "Sorry, something went wrong. Please try again.";


            if (
                error.message.includes(
                    "CSRF"
                )
            ) {

                errorMessage =
                    "Security token expired. Please refresh the page and try again.";

            }


            else if (
                error.message.includes(
                    "HTTP 404"
                )
            ) {

                errorMessage =
                    "The chatbot backend route /ultrasound/chat was not found.";

            }


            addMessage(
                errorMessage,
                "bot"
            );

        }

    }


    /* ==========================================
       FORM SUBMIT
       ========================================== */

    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            askBot(
                input.value
            );

        }
    );


    /* ==========================================
       QUICK QUESTION BUTTONS
       ========================================== */

    suggestionButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function (event) {

                    event.stopPropagation();


                    const question =
                        button.getAttribute(
                            "data-question"
                        );


                    askBot(
                        question
                    );

                }
            );

        }
    );


    /* ==========================================
       ENTER KEY
       ========================================== */

    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();

                form.requestSubmit();

            }

        }
    );

});