document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("ultrasoundForm");
    const fileInput = document.getElementById("ultrasound_image");
    const uploadBox = document.getElementById("uploadBox");
    const selectedFile = document.getElementById("selectedFile");
    const previewContainer = document.getElementById("previewContainer");
    const imagePreview = document.getElementById("imagePreview");
    const analyzeButton = document.getElementById("analyzeButton");

    if (fileInput) {
        fileInput.addEventListener("change", function () {
            if (this.files && this.files.length > 0) {
                handleFile(this.files[0]);
            }
        });
    }

    function handleFile(file) {

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png"
        ];

        if (!allowedTypes.includes(file.type)) {

            if (selectedFile) {
                selectedFile.textContent =
                    "Please select a JPG, JPEG or PNG image.";

                selectedFile.style.color = "#d85e69";
            }

            if (previewContainer) {
                previewContainer.style.display = "none";
            }

            if (fileInput) {
                fileInput.value = "";
            }

            return;
        }

        if (selectedFile) {
            selectedFile.textContent =
                "Selected: " + file.name;

            selectedFile.style.color = "#111b48";
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            if (imagePreview) {
                imagePreview.src = event.target.result;
            }

            if (previewContainer) {
                previewContainer.style.display = "block";
            }
        };

        reader.readAsDataURL(file);
    }

    if (uploadBox) {

        uploadBox.addEventListener("dragover", function (event) {
            event.preventDefault();
            uploadBox.classList.add("dragover");
        });

        uploadBox.addEventListener("dragleave", function () {
            uploadBox.classList.remove("dragover");
        });

        uploadBox.addEventListener("drop", function (event) {

            event.preventDefault();
            uploadBox.classList.remove("dragover");

            const files = event.dataTransfer.files;

            if (files && files.length > 0) {

                const file = files[0];

                if (fileInput) {

                    try {
                        const dataTransfer = new DataTransfer();

                        dataTransfer.items.add(file);
                        fileInput.files = dataTransfer.files;

                    } catch (error) {
                        console.log(
                            "Could not assign dropped file.",
                            error
                        );
                    }
                }

                handleFile(file);
            }
        });

        uploadBox.addEventListener("keydown", function (event) {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();

                if (fileInput) {
                    fileInput.click();
                }
            }
        });
    }

    if (form) {

        form.addEventListener("submit", function (event) {

            if (
                !fileInput ||
                !fileInput.files ||
                fileInput.files.length === 0
            ) {

                event.preventDefault();

                alert(
                    "Please select an ultrasound image first."
                );

                return;
            }

            if (analyzeButton) {

                analyzeButton.disabled = true;

                const buttonText =
                    analyzeButton.querySelector("span:first-child");

                if (buttonText) {
                    buttonText.textContent = "Analyzing...";
                }
            }
        });
    }

    const results = document.getElementById("results");

    if (results) {

        const hasResult =
            results.querySelector(
                ".results-header, .error-card"
            );

        if (hasResult) {

            setTimeout(function () {

                results.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }, 250);
        }
    }
});