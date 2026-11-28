---
sourcePdf: Lab/Session5_MLP_Exercise_EN.pdf
duration: 30 minutes
---

# Lab 5a — First Neural Network (MLP) vs. Single Neuron (`make_moons`)

## Objective
Compare a single neuron (`LogisticRegression`) against a 2-hidden-layer MLP (`MLPClassifier(hidden_layer_sizes=(16, 16))`) on the non-linearly separable `make_moons` dataset (1,000 samples, 2 interlocking crescents).

```python
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

X, y = make_moons(n_samples=1000, noise=0.2, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, random_state=0)

neuron = LogisticRegression().fit(X_tr, y_tr)          # Accuracy: 0.84
mlp = MLPClassifier(hidden_layer_sizes=(16, 16), max_iter=2000, random_state=0).fit(X_tr, y_tr) # Accuracy: 0.95
```

## Key Results & Exam-Style Parameter Count

- **Single neuron accuracy:** `0.84` — can ONLY draw a **straight linear boundary**, so it inevitably misclassifies the curved crescents.
- **MLP `(16, 16)` accuracy:** `0.95` — hidden layers + non-linear activations learn a curved decision boundary!
- **Weight matrix shapes:** `[(2, 16), (16, 16), (16, 1)]` (2 inputs → 16 hidden1 → 16 hidden2 → 1 output).
- **Exact Parameter Calculation (Weights + Biases):**
  - Layer 1: `2 × 16 + 16 = 48`
  - Layer 2: `16 × 16 + 16 = 272`
  - Output: `16 × 1 + 1 = 17`
  - **Total = `48 + 272 + 17 = 337` learned parameters** (learned automatically via backpropagation over 626 iterations down to loss `0.09`).
- **Architecture sizing takeaway:** `(2,)` **underfits** (too simple), while `(64, 64)` plateaus or **overfits** noise — bigger is not always better!
