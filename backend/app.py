
import logging

from flask import Flask, jsonify, request
from flask_cors import CORS

from model_loader import predict_image

# Flask application
app = Flask(__name__)

# Allow React frontend to communicate with Flask
CORS(app)

# Logging
logging.basicConfig(level=logging.INFO)

# Upload configuration
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10 MB

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}

# Home route
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Brain Tumor Detection API is running!",
        "status": "success"
    })


# Prediction route
@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({
            "error": "No image uploaded. Please select an MRI image."
        }), 400

    image_file = request.files["image"]

    if image_file.filename == "":
        return jsonify({
            "error": "No file selected."
        }), 400

    extension = image_file.filename.rsplit(".", 1)[-1].lower()

    if "." not in image_file.filename or extension not in ALLOWED_EXTENSIONS:
        return jsonify({
            "error": "Only JPG, JPEG and PNG images are allowed."
        }), 400

    try:
        results = predict_image(image_file.stream)

        return jsonify({
            "status": "success",
            "results": results
        }), 200

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception:
        app.logger.exception("Prediction failed")

        return jsonify({
            "error": "An internal error occurred during prediction."
        }), 500


# Handle oversized uploads
@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "Image size exceeds the 10 MB limit."
    }), 413


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
