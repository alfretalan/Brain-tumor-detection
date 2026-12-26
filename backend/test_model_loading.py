
import torch
import timm
from torch import nn
from torchvision import models

device = torch.device("cpu")

# 1. Load InceptionV3
print("Loading InceptionV3...")

inception = models.inception_v3(
    weights=None,
    aux_logits=True,
    init_weights=True
)
inception.fc = nn.Linear(2048, 4)

inception_weights = torch.load(
    "../models/best_inceptionv3.pth",
    map_location=device,
    weights_only=True
)

inception.load_state_dict(inception_weights, strict=True)
inception.eval()

print("InceptionV3 loaded successfully!")

# 2. Load Xception
print("\nLoading Xception...")

xception = timm.create_model(
    "legacy_xception.tf_in1k",
    pretrained=False,
    num_classes=4
)

xception_weights = torch.load(
    "../models/best_xception.pth",
    map_location=device,
    weights_only=True
)

xception.load_state_dict(xception_weights, strict=True)
xception.eval()

print("Xception loaded successfully!")

print("\nBoth models loaded successfully!")
