export const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png']
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png']
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB — matches Flask MAX_CONTENT_LENGTH

export const CLASS_ORDER = ['glioma', 'meningioma', 'notumor', 'pituitary']

export const CLASS_META = {
  glioma: {
    key: 'glioma',
    label: 'Glioma',
    color: 'var(--class-glioma)',
    badgeVariant: 'error',
    description:
      'Tumors originating from glial cells in the brain or spine, often presenting with irregular boundaries on MRI scans.',
    testSupport: 386,
  },
  meningioma: {
    key: 'meningioma',
    label: 'Meningioma',
    color: 'var(--class-meningioma)',
    badgeVariant: 'warning',
    description:
      'Tumors arising from the meninges surrounding the brain and spinal cord, typically well-circumscribed near the cortical surface.',
    testSupport: 398,
  },
  notumor: {
    key: 'notumor',
    label: 'No Tumor',
    color: 'var(--class-notumor)',
    badgeVariant: 'success',
    description:
      'Brain MRI scans showing no detectable tumor mass across the four evaluated classification categories.',
    testSupport: 400,
  },
  pituitary: {
    key: 'pituitary',
    label: 'Pituitary',
    color: 'var(--class-pituitary)',
    badgeVariant: 'tertiary',
    description:
      'Tumors developing within or around the pituitary gland in the sellar and suprasellar region of the brain.',
    testSupport: 400,
  },
}

export const TOTAL_TEST_IMAGES = 1584

export const ENSEMBLE_WEIGHTS = {
  inception: 0.6,
  xception: 0.4,
}

export const MODEL_SPECS = {
  inception: {
    key: 'inception',
    name: 'InceptionV3',
    subtitle: 'Multi-Scale Factorized CNN',
    weight: 0.6,
    weightLabel: 'w = 0.60',
    implementation: 'torchvision.models.inception_v3',
    weightsFile: 'models/best_inceptionv3.pth',
    classifierHead: 'Linear(2048 -> 4)',
    inputSpec: '299 × 299 × 3',
    description:
      'Uses parallel factorized convolutions (aux_logits=True during model construction) to capture multi-scale spatial patterns across diverse brain MRI lesions.',
    testAccuracy: 79.48,
  },
  xception: {
    key: 'xception',
    name: 'Xception',
    subtitle: 'Depthwise Separable CNN',
    weight: 0.4,
    weightLabel: 'w = 0.40',
    implementation: 'timm: legacy_xception.tf_in1k',
    weightsFile: 'models/best_xception.pth',
    classifierHead: 'num_classes = 4',
    inputSpec: '299 × 299 × 3',
    description:
      'Replaces standard convolutions with depthwise separable convolutions to learn fine-grained structural representations efficiently from 299 × 299 RGB MRI slices.',
    testAccuracy: 81.57,
  },
  ensemble: {
    key: 'ensemble',
    name: 'Weighted Ensemble',
    subtitle: 'Late-Fusion Softmax Averaging',
    weight: 1.0,
    weightLabel: '0.60 / 0.40',
    implementation: '0.60 × InceptionV3 + 0.40 × Xception',
    weightsFile: 'Combined softmax inference',
    classifierHead: 'Argmax over 4 classes',
    inputSpec: '299 × 299 × 3',
    description:
      'Combines softmax probability vectors from InceptionV3 (0.60) and Xception (0.40) in evaluation mode to generate the final four-class prediction.',
    testAccuracy: 81.69,
    validationAccuracy: 90.06,
  },
}

// Verified directly from results/*.csv and results/ensemble_accuracy.txt
export const EVALUATION_RESULTS = {
  ensemble: {
    key: 'ensemble',
    label: 'Weighted Ensemble',
    testAccuracy: 81.69,
    validationAccuracy: 90.06,
    macroAvg: { precision: 82.23, recall: 81.55, f1: 81.02, support: 1584 },
    weightedAvg: { precision: 82.16, recall: 81.69, f1: 81.06, support: 1584 },
    perClass: [
      { key: 'glioma', precision: 90.97, recall: 67.88, f1: 77.74, support: 386 },
      { key: 'meningioma', precision: 73.78, recall: 64.32, f1: 68.72, support: 398 },
      { key: 'notumor', precision: 77.84, recall: 99.25, f1: 87.25, support: 400 },
      { key: 'pituitary', precision: 86.33, recall: 94.75, f1: 90.35, support: 400 },
    ],
    confusionMatrix: [
      [262, 71, 43, 10],
      [23, 256, 70, 49],
      [1, 1, 397, 1],
      [2, 19, 0, 379],
    ],
  },
  inception: {
    key: 'inception',
    label: 'InceptionV3',
    testAccuracy: 79.48,
    validationAccuracy: null,
    macroAvg: { precision: 80.54, recall: 79.34, f1: 78.93, support: 1584 },
    weightedAvg: { precision: 80.46, recall: 79.48, f1: 78.97, support: 1584 },
    perClass: [
      { key: 'glioma', precision: 91.34, recall: 65.54, f1: 76.32, support: 386 },
      { key: 'meningioma', precision: 68.87, recall: 62.81, f1: 65.7, support: 398 },
      { key: 'notumor', precision: 74.16, recall: 99.0, f1: 84.8, support: 400 },
      { key: 'pituitary', precision: 87.8, recall: 90.0, f1: 88.89, support: 400 },
    ],
    confusionMatrix: [
      [253, 75, 47, 11],
      [19, 250, 91, 38],
      [1, 2, 396, 1],
      [4, 36, 0, 360],
    ],
  },
  xception: {
    key: 'xception',
    label: 'Xception',
    testAccuracy: 81.57,
    validationAccuracy: null,
    macroAvg: { precision: 81.44, recall: 81.43, f1: 80.95, support: 1584 },
    weightedAvg: { precision: 81.42, recall: 81.57, f1: 81.01, support: 1584 },
    perClass: [
      { key: 'glioma', precision: 86.23, recall: 68.13, f1: 76.12, support: 386 },
      { key: 'meningioma', precision: 71.2, recall: 65.83, f1: 68.41, support: 398 },
      { key: 'notumor', precision: 84.95, recall: 98.75, f1: 91.33, support: 400 },
      { key: 'pituitary', precision: 83.41, recall: 93.0, f1: 87.94, support: 400 },
    ],
    confusionMatrix: [
      [263, 81, 27, 15],
      [34, 262, 43, 59],
      [4, 1, 395, 0],
      [4, 24, 0, 372],
    ],
  },
}

export const PREPROCESSING_DETAILS = {
  colorSpace: 'Converted to 3-channel RGB via PIL',
  resize: 'Resized to 299 × 299 pixels',
  normalizationMean: '[0.485, 0.456, 0.406]',
  normalizationStd: '[0.229, 0.224, 0.225]',
  device: 'PyTorch inference mode (torch.inference_mode) on CPU',
  apiEndpoint: 'POST /predict (multipart/form-data, max 10 MB)',
}
