---
sourcePdf: Course/Chapter 5 - Deep Learning 1.pdf
duration: 2 hours
---

# Chapter 05 — Deep Learning I: Neural Networks

## 1. From Artificial Neuron to Multilayer Perceptron (MLP)

- **Artificial Neuron:** Computes a weighted sum plus bias and applies a non-linear activation function:
  $$y = f\left(\sum w_i x_i + b\right)$$
  Without a non-linear activation function, stacking multiple layers would collapse mathematically into a single linear regression!
- **Multilayer Perceptron (MLP):** Stacks an **Input layer**, one or more **Hidden layers**, and an **Output layer** to learn increasingly abstract non-linear representations.

## 2. Activation Functions

| Activation | Formula / Output Range | Typical Role |
| --- | --- | --- |
| **Sigmoid** | $\sigma(x) = \frac{1}{1+e^{-x}} \in (0, 1)$ | Binary classification output layer (suffers from vanishing gradient in deep hidden layers) |
| **Tanh** | $\tanh(x) \in (-1, 1)$ | Zero-centered, still prone to vanishing gradient |
| **ReLU** | $\max(0, x)$ | **Dominates hidden layers** — fast to compute and mitigates vanishing gradient |
| **Softmax** | $\frac{e^{x_i}}{\sum_j e^{x_j}}$ (sums to 1) | **Multi-class classification** output probabilities |

## 3. Forward Pass, Backpropagation, Optimizers & Loss Functions

1. **Forward pass:** `Input → Hidden layers → Prediction → Loss`
2. **Backward pass (Backpropagation):** Uses the **chain rule** to propagate the **gradient of the loss** ($\partial L / \partial w$) backward layer by layer and update weights.

### Optimizers

| Optimizer | Principle | Typical Use |
| --- | --- | --- |
| **SGD** | Mini-batch gradient descent | Classic baseline |
| **SGD + Momentum** | Adds inertia to smooth trajectory | Reduces oscillations |
| **RMSprop** | Adapts learning rate per parameter | Time series, RNNs |
| **Adam** | Combines **Momentum + RMSprop** rate adaptation | **Default choice** for most networks |

### Loss Functions
- **MSE (Mean Squared Error):** Regression tasks.
- **Cross-Entropy:** Classification tasks (gap between predicted and true probability distributions).

## 4. Regularization in Deep Learning (Preventing Overfitting)

Overfitting signal: **training loss keeps dropping while validation loss starts rising**.

- **Dropout:** Randomly deactivates a fraction of neurons each training step so the network cannot over-rely on specific paths.
- **L1 / L2 Regularization:** Penalizes large weights directly in the loss function.
- **Batch Normalization:** Normalizes activations between layers to stabilize and speed up training.
- **Early Stopping:** Halts training automatically when validation loss stops improving (and restores best weights).

## 5. Keras (TensorFlow) vs. PyTorch

| Criterion | TensorFlow / Keras | PyTorch |
| --- | --- | --- |
| **API style** | Declarative, high-level | Imperative, Pythonic |
| **Learning curve** | Very accessible | More flexible, slightly more technical |
| **Deployment** | TensorFlow Serving, TFLite, mobile | TorchServe, ONNX |
| **Dominant use** | Industry & large-scale production | Academic research & rapid prototyping |

Both frameworks interoperate via the **ONNX** standard format.

## 6. Chapter Review Quiz (Official Answers)

1. *Role of the activation function?* → **Introduces non-linearity**
2. *Most used activation in hidden layers?* → **ReLU** (fast, avoids vanishing gradient)
3. *What does backpropagation propagate?* → **The gradient of the loss ($\partial L / \partial w$)**
4. *What does Dropout do?* → **Randomly deactivates neurons during training**
5. *Optimizer combining Momentum + adaptive learning rate?* → **Adam**
