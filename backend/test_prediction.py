
import torch
import timm
from torch import nn
from torchvision import models, transforms
from PIL import Image

# Device
device = torch.device("cpu")

# Class names
classes = ["glioma", "meningioma", "notumor", "pituitary"]

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((299, 299)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# Load MRI image
image_path = "../test_images/Te-gl_1.jpg"
image = Image.open(image_path).convert("RGB")
image = transform(image).unsqueeze(0)

# Load InceptionV3
print("Loading InceptionV3...")
inception = models.inception_v3(
    weights=None,
    aux_logits=True,
    init_weights=True
)
inception.fc = nn.Linear(2048, 4)
inception.load_state_dict(
    torch.load("../models/best_inceptionv3.pth",
               map_location=device, weights_only=True)
)
inception.eval()

# Load Xception
print("Loading Xception...")
xception = timm.create_model(
    "legacy_xception.tf_in1k",
    pretrained=False,
    num_classes=4
)
xception.load_state_dict(
    torch.load("../models/best_xception.pth",
               map_location=device, weights_only=True)
)
xception.eval()

# Make predictions
print("\nPredicting MRI image...")

with torch.no_grad():
    inception_output = inception(image)
    if isinstance(inception_output, tuple):
        inception_output = inception_output[0]

    xception_output = xception(image)

    inception_probs = torch.softmax(inception_output, dim=1)
    xception_probs = torch.softmax(xception_output, dim=1)

    # Weighted ensemble
    ensemble_probs = (
        0.6 * inception_probs +
        0.4 * xception_probs
    )

# Display results
def show_prediction(name, probabilities):
    confidence, predicted = torch.max(probabilities, dim=1)

    print(f"\n{name}")
    print("Predicted class:", classes[predicted.item()])
    print(f"Confidence: {confidence.item() * 100:.2f}%")

show_prediction("InceptionV3", inception_probs)
show_prediction("Xception", xception_probs)
show_prediction("Weighted Ensemble", ensemble_probs)

print("\nPrediction test completed!")
