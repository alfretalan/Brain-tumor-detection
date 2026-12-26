
import logging
import threading
from pathlib import Path
from typing import Any

import timm
import torch
from PIL import Image, UnidentifiedImageError
from torch import nn
from torchvision import models, transforms

logger = logging.getLogger(__name__)

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

INCEPTION_WEIGHTS_PATH = MODEL_DIR / "best_inceptionv3.pth"
XCEPTION_WEIGHTS_PATH = MODEL_DIR / "best_xception.pth"

# Device
DEVICE = torch.device("cpu")

# Class names
CLASSES = ("glioma", "meningioma", "notumor", "pituitary")
NUM_CLASSES = len(CLASSES)

# Ensemble weights
INCEPTION_WEIGHT = 0.6
XCEPTION_WEIGHT = 0.4

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((299, 299)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225],
    ),
])

# Model caching
_models_lock = threading.Lock()
_cached_models = None


def _load_state_dict(model, weights_path):
    if not weights_path.is_file():
        raise FileNotFoundError(f"Model weights not found: {weights_path}")

    state_dict = torch.load(
        weights_path,
        map_location=DEVICE,
        weights_only=True,
    )

    model.load_state_dict(state_dict, strict=True)
    model.to(DEVICE)
    model.eval()

    return model


def load_models():
    """Load and cache both trained models."""

    global _cached_models

    if _cached_models is not None:
        return _cached_models

    with _models_lock:
        if _cached_models is not None:
            return _cached_models

        logger.info("Loading models on %s...", DEVICE)

        # InceptionV3
        inception = models.inception_v3(
            weights=None,
            aux_logits=True,
            init_weights=False,
        )

        inception.fc = nn.Linear(2048, NUM_CLASSES)

        inception = _load_state_dict(
            inception,
            INCEPTION_WEIGHTS_PATH,
        )

        logger.info("InceptionV3 loaded successfully.")

        # Xception
        xception = timm.create_model(
            "legacy_xception.tf_in1k",
            pretrained=False,
            num_classes=NUM_CLASSES,
        )

        xception = _load_state_dict(
            xception,
            XCEPTION_WEIGHTS_PATH,
        )

        logger.info("Xception loaded successfully.")

        _cached_models = (inception, xception)

        return _cached_models


def _format_result(probabilities):
    probs = probabilities.squeeze(0)

    confidence, predicted = torch.max(probs, dim=0)

    return {
        "predicted_class": CLASSES[predicted.item()],
        "confidence": round(confidence.item() * 100, 2),
        "probabilities": {
            label: round(prob.item() * 100, 2)
            for label, prob in zip(CLASSES, probs.tolist())
        },
    }


def predict_image(image_file):
    """Predict an MRI image using both models and their ensemble."""

    try:
        with Image.open(image_file) as img:
            image = img.convert("RGB")

    except (UnidentifiedImageError, OSError) as exc:
        raise ValueError("Uploaded file is not a valid image.") from exc

    inception_model, xception_model = load_models()

    image_tensor = transform(image).unsqueeze(0).to(DEVICE)

    with torch.inference_mode():

        # InceptionV3
        inception_output = inception_model(image_tensor)

        if isinstance(inception_output, tuple):
            inception_output = inception_output[0]

        inception_probs = torch.softmax(inception_output, dim=1)

        # Xception
        xception_output = xception_model(image_tensor)
        xception_probs = torch.softmax(xception_output, dim=1)

        # Weighted ensemble
        ensemble_probs = (
            INCEPTION_WEIGHT * inception_probs
            + XCEPTION_WEIGHT * xception_probs
        )

    return {
        "inception": _format_result(inception_probs),
        "xception": _format_result(xception_probs),
        "ensemble": _format_result(ensemble_probs),
    }
