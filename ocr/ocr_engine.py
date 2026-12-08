import os
import shutil

import pytesseract
import fitz

from PIL import Image


# =========================================================
# FIND TESSERACT
# =========================================================

TESSERACT_PATHS = [

    r"C:\Program Files\Tesseract-OCR\tesseract.exe",

    r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe"

]


def setup_tesseract():

    # Check standard Windows locations

    for path in TESSERACT_PATHS:

        if os.path.exists(path):

            pytesseract.pytesseract.tesseract_cmd = path

            return


    # Check PATH

    tesseract_from_path = shutil.which("tesseract")

    if tesseract_from_path:

        pytesseract.pytesseract.tesseract_cmd = (
            tesseract_from_path
        )

        return


    raise RuntimeError(
        "Tesseract OCR is not installed or could not be found. "
        "Please install Tesseract OCR."
    )


# =========================================================
# IMAGE OCR
# =========================================================

def extract_image_text(file_path):

    setup_tesseract()

    image = Image.open(file_path)

    text = pytesseract.image_to_string(image)

    return text


# =========================================================
# PDF OCR
# =========================================================

def extract_pdf_text(file_path):

    setup_tesseract()

    document = fitz.open(file_path)

    all_text = []


    for page_number in range(len(document)):

        page = document[page_number]


        # ---------------------------------------------
        # First try extracting normal PDF text
        # ---------------------------------------------

        text = page.get_text("text")


        if text.strip():

            all_text.append(text)

            continue


        # ---------------------------------------------
        # If no text exists, treat as scanned PDF
        # ---------------------------------------------

        matrix = fitz.Matrix(2, 2)

        pix = page.get_pixmap(
            matrix=matrix,
            alpha=False
        )


        image = Image.frombytes(
            "RGB",
            [pix.width, pix.height],
            pix.samples
        )


        page_text = pytesseract.image_to_string(
            image
        )


        all_text.append(page_text)


    document.close()


    return "\n".join(all_text)


# =========================================================
# MAIN FUNCTION
# =========================================================

def extract_text(file_path):

    if not os.path.exists(file_path):

        raise FileNotFoundError(
            f"File not found: {file_path}"
        )


    extension = (
        os.path.splitext(file_path)[1]
        .lower()
    )


    # Image files

    if extension in [
        ".png",
        ".jpg",
        ".jpeg",
        ".bmp",
        ".tiff",
        ".webp"
    ]:

        return extract_image_text(file_path)


    # PDF

    elif extension == ".pdf":

        return extract_pdf_text(file_path)


    else:

        raise ValueError(
            "Unsupported file type. "
            "Please upload a PDF or image."
        )