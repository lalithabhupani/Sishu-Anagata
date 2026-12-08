(function () { 

    function initMenu() { 

        const button =
            document.getElementById("profileButton"); 

        const dropdown =
            document.getElementById("profileDropdown"); 


        if (
            !button ||
            !dropdown ||
            button.dataset.menuReady === "true"
        ) {
            return;
        } 


        button.dataset.menuReady = "true"; 


        button.addEventListener(
            "click",
            function (event) { 

                event.preventDefault(); 
                event.stopPropagation(); 

                const isOpen =
                    dropdown.classList.toggle("show"); 

                button.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                ); 

            }
        ); 


        document.addEventListener(
            "click",
            function (event) { 

                if (
                    !event.target.closest(
                        ".profile-menu-wrap"
                    )
                ) {

                    dropdown.classList.remove(
                        "show"
                    ); 

                    button.setAttribute(
                        "aria-expanded",
                        "false"
                    ); 

                }

            }
        ); 


        document.addEventListener(
            "keydown",
            function (event) { 

                if (event.key === "Escape") {

                    dropdown.classList.remove(
                        "show"
                    ); 

                    button.setAttribute(
                        "aria-expanded",
                        "false"
                    ); 

                }

            }
        ); 

    } 


    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initMenu,
            { once: true }
        );

    } else {

        initMenu();

    }


    function initPasswordButtons() {

        document
            .querySelectorAll(".show-password")
            .forEach(function (btn) {

                if (
                    btn.dataset.passwordReady === "true"
                ) {
                    return;
                }

                btn.dataset.passwordReady = "true";


                btn.addEventListener(
                    "click",
                    function () {

                        const input =
                            document.getElementById(
                                btn.dataset.target
                            );

                        if (!input) {
                            return;
                        }


                        input.type =
                            input.type === "password"
                                ? "text"
                                : "password";


                        btn.textContent =
                            input.type === "password"
                                ? "Show"
                                : "Hide";

                    }
                );

            });

    }


    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initPasswordButtons,
            { once: true }
        );

    } else {

        initPasswordButtons();

    }


    function initFlashMessages() {

        document
            .querySelectorAll(
                ".flash-stack .flash"
            )
            .forEach(function (flash) {

                if (
                    flash.dataset.flashReady === "true"
                ) {
                    return;
                }


                flash.dataset.flashReady = "true";


                const delay =
                    flash.classList.contains("error")
                        ? 6000
                        : 4000;


                setTimeout(
                    function () {

                        flash.classList.add(
                            "flash-hide"
                        );


                        setTimeout(
                            function () {

                                const stack =
                                    flash.parentElement;

                                flash.remove();


                                if (
                                    stack &&
                                    !stack.querySelector(
                                        ".flash"
                                    )
                                ) {

                                    stack.remove();

                                }

                            },
                            450
                        );

                    },
                    delay
                );

            });

    }


    if (
        document.readyState === "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initFlashMessages,
            { once: true }
        );

    } else {

        initFlashMessages();

    }

})();