---
sourcePdf: Course/Data_Science_Chapter_6_Deep_Learning_II_Advanced_Architectures.pdf
duration: 2 hours
---

# Chapter 06 — Deep Learning II: Advanced Architectures (CNN, RNN, Transformers)

## 1. Convolutional Neural Networks (CNN) — Computer Vision

```text
Input Image ──► Convolution (Feature Maps) ──► Pooling ──► Fully Connected ──► Output Probabilities
```

- **Convolution layers:** Extract local spatial patterns (edges, textures, shapes) into feature maps.
- **Pooling layers:** Reduce feature map spatial dimensions, lowering parameter count and giving robustness to small translations.
- **Fully connected layers:** Combine extracted features into final class probabilities.

## 2. RNN, LSTM & GRU — Sequence Processing (Text, Time Series, Audio)

- **RNN (Recurrent Neural Network):** Passes hidden state $h_t$ step by step ($x_1 \to h_1 \to x_2 \to h_2 \to \dots$), creating short-term memory — but suffers from the **vanishing gradient problem** on long sequences.
- **LSTM (Long Short-Term Memory)** solves vanishing gradients using **3 gates**:
  1. **Forget gate:** Decides which past information to erase.
  2. **Input gate:** Decides which new information to store.
  3. **Output gate:** Decides which information to pass forward.
- **GRU (Gated Recurrent Unit):** Streamlined gated variant of LSTM.

## 3. Transformers & Self-Attention (*Vaswani et al., NeurIPS 2017*)

- **Self-Attention:** Every token computes an attention score toward **all other tokens in parallel** (no sequential recurrence bottleneck!).
- **Encoder–Decoder architecture:**
  - **Encoder** understands the source sequence → basis of **BERT** (encoder-only).
  - **Decoder** generates the output sequence → basis of **GPT** (decoder-only) and modern LLMs.

## 4. Transfer Learning & Fine-Tuning

Reuse a model pre-trained on a massive corpus (**ImageNet**, **Wikipedia** — e.g., **ResNet**, **EfficientNet**, **MobileNet**, **BERT**):

1. **Freeze** the early layers (preserve reusable generic visual/language representations).
2. **Replace & retrain only the final trainable head** on your specific task with **little data and low compute**.

## 5. Deep Learning vs. Classical ML: When to Choose Which?

| Criterion | Classical ML | Deep Learning |
| --- | --- | --- |
| **Data volume** | Works well with little data | Requires large volumes (unless Transfer Learning) |
| **Computing cost** | Low to moderate (**CPU**) | High (**GPU / TPU** recommended) |
| **Interpretability** | Often interpretable | Black box (requires XAI) |
| **Feature engineering** | Manual, expert-dependent | **Learned automatically** by the network |
| **Typical use case** | Structured tabular data | **Images, text, audio, sequences** |

*(In practice, both are often combined: classical tabular features + deep learning embeddings.)*

## 6. Chapter Review Quiz (Official Answers)

1. *Role of Pooling in a CNN?* → **Reduces the size of feature maps** (and adds translation robustness)
2. *Problem solved by LSTM gates?* → **The vanishing gradient on long sequences**
3. *What does Transformer Attention enable?* → **Weighting the importance of each token in parallel**
4. *In transfer learning, what is done with the first layers of a pre-trained CNN?* → **They are frozen**
5. *Deep learning excels on:* → **Large volumes of images, text, or audio**
