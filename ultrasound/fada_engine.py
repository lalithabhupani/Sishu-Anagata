import subprocess
import json


# =========================================================
# LLAMA MULTIMODAL EXECUTABLE
# =========================================================

MTMD_EXE = (
    r"C:\Users\DELL\AppData\Local\Microsoft\WinGet\Packages"
    r"\ggml.llamacpp_Microsoft.Winget.Source_8wekyb3d8bbwe"
    r"\llama-mtmd-cli.exe"
)


# =========================================================
# FADA MODEL
# =========================================================

MODEL = "mshz88/FADA-Mobile-GGUF:Q4_K_M"


# =========================================================
# ULTRASOUND ANALYSIS
# =========================================================

def analyze_ultrasound(image_path):

    prompt = """
Examine the uploaded fetal ultrasound still image.

Return only information that is directly supported
by visible image evidence.

ASSESSMENT RULES:
- Use "No obvious concern identified" only when
  the visible image is sufficiently clear and no
  concerning feature can be identified.
- Use "Feature requiring clinical review" only
  when you can describe a specific unusual visible
  feature and its location.
- Use "Unable to assess" when the image is unclear,
  incomplete, or insufficient for assessment.

For every observation:
- Describe what is actually visible.
- Identify the anatomical structure only if clear.
- Explain why a feature may require review.
- Never invent abnormalities or measurements.
- Never infer a diagnosis from a single image.
- Do not assume that an unclear structure is abnormal.
- Do not invent gestational age.

If information is unavailable, return an empty
string or empty array.

Keep descriptions concise.
"""


    schema = {

        "type": "object",

        "properties": {

            "anatomical_structures": {
                "type": "array",
                "items": {
                    "type": "string"
                }
            },

            "fetal_orientation": {
                "type": "string"
            },

            "imaging_plane": {
                "type": "string"
            },

            "biometric_measurements": {
                "type": "array",
                "items": {
                    "type": "string"
                }
            },

            "gestational_age": {
                "type": "string"
            },

            "image_quality": {
                "type": "string"
            },

            "normality_assessment": {
                "type": "string"
            },

            "observations": {
                "type": "array",
                "items": {
                    "type": "string"
                }
            }

        },

        "required": [

            "anatomical_structures",
            "fetal_orientation",
            "imaging_plane",
            "biometric_measurements",
            "gestational_age",
            "image_quality",
            "normality_assessment",
            "observations"

        ],

        "additionalProperties": False
    }


    # =====================================================
    # COMMAND
    # =====================================================

    command = [

        MTMD_EXE,

        "-hf",
        MODEL,

        "--no-mmproj-offload",

        "--image",
        image_path,

        "--n-predict",
        "220",

        "--temp",
        "0.1",

        "--json-schema",
        json.dumps(schema),

        "-p",
        prompt
    ]


    # =====================================================
    # RUN FADA
    # =====================================================

    try:

        result = subprocess.run(

            command,

            capture_output=True,

            text=True,

            encoding="utf-8",

            errors="replace",

            timeout=300
        )


        output = result.stdout.strip()


        # =================================================
        # DEBUG INFORMATION
        # =================================================

        if not output:

            return {

                "success": False,

                "error": (
                    "FADA returned no output."
                ),

                "raw_output": (
                    result.stderr[-5000:]
                    if result.stderr
                    else ""
                )
            }


        # =================================================
        # FIND JSON
        # =================================================

        start = output.find("{")

        end = output.rfind("}")


        if start == -1 or end == -1:

            return {

                "success": False,

                "error": "FADA did not return JSON.",

                "raw_output": output[-5000:]
            }


        json_text = output[start:end + 1]


        # =================================================
        # PARSE JSON
        # =================================================

        try:

            data = json.loads(json_text)


        except json.JSONDecodeError:

            return {

                "success": False,

                "error": "FADA returned malformed JSON.",

                "raw_output": output[-5000:]
            }


        # =================================================
        # SUCCESS
        # =================================================

        return {

            "success": True,

            "data": data

        }


    except subprocess.TimeoutExpired:

        return {

            "success": False,

            "error": (
                "FADA analysis timed out."
            )

        }


    except Exception as e:

        return {

            "success": False,

            "error": str(e)

        }