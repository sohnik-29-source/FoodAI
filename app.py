from pathlib import Path
from uuid import uuid4

from flask import Flask, render_template, request, jsonify
from werkzeug.utils import secure_filename
from PIL import Image

from models.model import predict_food

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_FOLDER = BASE_DIR / "uploads"

UPLOAD_FOLDER.mkdir(exist_ok=True)

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = str(UPLOAD_FOLDER)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze_food():
    if "foodImage" not in request.files:
        return jsonify({"error": "Please select a food image."}), 400

    file = request.files["foodImage"]

    if file.filename == "":
        return jsonify({"error": "No image selected."}), 400

    original_name = secure_filename(file.filename)
    extension = original_name.rsplit(".", 1)[-1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        return jsonify({"error": "Please upload JPG, PNG or WEBP images."}), 400

    image_path = UPLOAD_FOLDER / f"{uuid4().hex}.{extension}"

    try:
        file.save(image_path)

        with Image.open(image_path) as img:
            img.verify()

        predictions = predict_food(str(image_path))

        results = [
            {
                "food": item["label"],
                "confidence": round(float(item["score"]) * 100, 2)
            }
            for item in predictions
        ]

        return jsonify({
            "success": True,
            "predictions": results
        })

    except Exception as error:
        return jsonify({
            "error": f"Could not analyze image: {str(error)}"
        }), 500

    finally:
        if image_path.exists():
            image_path.unlink()


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({"error": "Image must be smaller than 10 MB."}), 413


if __name__ == "__main__":
    app.run(debug=True)
