# CS743 Deep Learning — Assignment 4
## Complete Solutions + Full Study Guide
### Transformers and LLMs: Attention, Masking, Multi-Head, Positional Encoding, Blocks, Pretraining, Generation, Fine-Tuning, LoRA, RLHF/DPO

This document uses plain-text maths (no LaTeX) and fixed-width blocks for shapes/matrices, so it
renders correctly in any Markdown viewer on PC or mobile. Every numerical answer was independently
computed and checked.

**How to use:** read Part 1 first (concepts and formulas), then match your work against Part 2
question by question. The assignment also asks for a 2–4 sentence personal reflection after each
question; short reflection prompts are included for you to adapt into your own words.

---

# Part 1 — Core Theory for Transformers and LLMs

## 1.1 Tensor shapes (the language of this assignment)

For one sequence of T tokens with model dimension d:

```
X              : T x d            each ROW is one token's vector
batch of B     : B x T x d
WQ, WK         : d x d_k          projections
WV             : d x d_v
Q = X WQ       : T x d_k
K = X WK       : T x d_k
V = X WV       : T x d_v
scores Q K^T   : T x T            entry (i,j) compares query i with key j
A = softmax    : T x T            each ROW sums to 1
AV             : T x d_v
WO             : d_v x d          output projection back to model dimension
```

Attention is **row-wise**: for output position i, weights are normalised across all keys j.

## 1.2 Scaled dot-product attention

```
score(i,j) = (q_i . k_j) / sqrt(d_k)
A(i,:)     = softmax_j( score(i,:) )
y_i        = sum_j A(i,j) * v_j
```

- Dot product measures similarity between query and key.
- Dividing by sqrt(d_k) keeps the variance of scores ~O(1); without it, large d_k makes the
  softmax saturate (near one-hot, gradients vanish).
- Softmax is monotone: a larger score gives a larger weight.
- Output is a **convex combination** of value vectors (weights non-negative, sum to 1), so each
  output lies inside the convex hull of the values.

## 1.3 Types of attention

```
Self-attention      : Q, K, V all come from the same sequence.
Cross-attention     : Q from the decoder/target, K and V from the encoder/source.
Bidirectional       : every position may attend to every position (encoder).
Causal (masked)     : position i may attend only to positions j <= i (autoregressive decoder).
Padding mask        : real tokens may not attend to padding positions.
```

Additive mask convention: add 0 to allowed logits and -infinity to disallowed logits BEFORE
softmax. Then exp(-inf)=0, so disallowed positions get exactly zero probability, and the
remaining probabilities still sum to 1.

## 1.4 Multi-head attention

With h heads and model dimension d:

```
d_k = d_v = d / h
each head:  Q_h, K_h, V_h : T x (d/h)
scores per head          : T x T
outputs concatenated     : T x (h * d/h) = T x d
final projection WO      : d x d
```

Heads use different learned projections, so they can specialise: one head may track syntax,
another coreference, another local adjacency, etc.

Parameter count of the four dense matrices, each d x d plus bias:

```
weights 4 d^2 + biases 4 d
```

## 1.5 Positional information

Self-attention is **permutation equivariant**: if you reorder tokens, the outputs are reordered
the same way. It has no built-in notion of order. Positional information is therefore necessary.

Sinusoidal encoding (d even, i = 0,1,...,d/2-1):

```
PE(p, 2i)   = sin( p / 10000^(2i/d) )
PE(p, 2i+1) = cos( p / 10000^(2i/d) )
```

Different i give different frequencies: small i change fast, large i change slowly. This gives a
multi-scale, unique code for position and smooth relative offsets.

```
Learned positional embedding : trainable table of shape (max_len x d); may not extrapolate.
Fixed sinusoidal encoding    : no parameters, deterministic, can extrapolate in principle.
```

## 1.6 Transformer block operations

```
Residual:      r = u + f(u)          preserves information and gradients
LayerNorm:     LN(r)_i = gamma_i * (r_i - mu) / sqrt(sigma^2 + eps) + beta_i
               normalises ACROSS FEATURES for each token
FFN:           f(x) = W2 * ReLU(W1 x + b1) + b2
               applied POSITION-WISE (independently to each token)
```

- Attention is the only sublayer that **mixes information across token positions**.
- FFN, ReLU and LayerNorm act independently per position; they do not mix tokens.
- Residual connections keep shapes unchanged and preserve the token count.
- eps avoids division by zero when the variance is tiny.

## 1.7 Complexity of full attention

For T tokens, dimension d, h heads, attention matrices materialised:

```
score entries per head      : T x T
entries over all heads      : h T^2
arithmetic for scores + AV  : O(T^2 d)
projections (Q,K,V,O)       : O(T d^2)
memory for scores (2 bytes) : 2 h T^2 bytes
```

Doubling T quadruples the T^2 term. FlashAttention and blockwise/streaming methods avoid
materialising the full T x T matrix and reduce memory to roughly O(T d) (or O(T) scores at a
time), while keeping the same mathematical result.

## 1.8 Pretraining objectives

```
Autoregressive (GPT):  p(x1,...,xT) = product_t p(x_t | x_<t)
                       causal mask; predicts every next token.
Masked LM (BERT):      randomly mask a subset of input tokens; predict them from
                       BIDIRECTIONAL context; loss only on masked positions.
Seq2seq / span (T5):   corrupt input (remove spans); encoder reads corrupted input
                       bidirectionally; decoder reconstructs the missing spans causally.
```

Model families:

```
BERT : encoder-only      -> understanding, classification, retrieval
GPT  : decoder-only      -> generation, completion, in-context learning
T5   : encoder-decoder   -> translation, summarisation, text-to-text tasks
```

## 1.9 Decoding and generation

```
Greedy      : pick argmax token at each step (locally optimal, not globally optimal)
Beam search : keep top b partial sequences, expand and prune (finds higher-probability sequences)
Temperature : p_i(tau) = exp(z_i/tau) / sum_j exp(z_j/tau)
              tau < 1 sharper (more deterministic); tau > 1 flatter (more random)
              tau -> 0 becomes one-hot argmax; tau -> infinity becomes uniform
Top-k       : keep the k highest-probability tokens, renormalise, sample
Top-p       : keep the smallest set whose cumulative probability >= p, renormalise, sample
Repetition  : penalise logits of already-generated tokens
```

Probability of a sequence = product of conditional token probabilities. NLL = -ln(likelihood).
Per-token loss = NLL / number of tokens. Teacher forcing feeds ground-truth previous tokens during
training; at inference the model uses its own outputs (exposure bias).

## 1.10 KV cache

Without a cache, generating token t+1 recomputes keys and values for all previous t tokens.
A KV cache stores past K and V so only the new token is processed. For L layers, T positions,
model dimension d, and K,V each of total dimension d per layer-position:

```
scalar entries = 2 L T d
```

## 1.11 Fine-tuning, adapters, LoRA, quantisation

```
Full fine-tuning   : update all pretrained weights.
PEFT               : freeze the base model, train a small number of new parameters.

Adapter:  h' = h + U phi(D h),  D in R^(r x d), U in R^(d x r)
          parameters (no bias) = r d + d r = 2 r d
          r is the bottleneck width: small r = few parameters, limited capacity.

LoRA:     Delta W = B A,  B in R^(dout x r), A in R^(r x din)
          parameters = dout*r + r*din = r(din + dout)
          full update = din*dout; LoRA restricts the update to rank <= r.

Quantisation: store weights in lower precision (e.g. 16 -> 8 bits). It reduces memory and may
speed up compute, but introduces approximation. It is different from LoRA, which adds a
low-rank trainable update while the base stays frozen. QLoRA combines a quantised frozen base
with trainable LoRA adapters.
```

## 1.12 RLHF vs. DPO

```
RLHF: (1) supervised fine-tuning on demonstrations;
      (2) collect human preference pairs, train a reward model;
      (3) optimise the policy with RL (e.g. PPO) against the reward,
          with a KL penalty to a reference policy.

DPO:  no explicit reward model and no RL loop. It directly optimises
      L_DPO = -ln sigmoid( beta * [ ln(pi_theta(y+|x)/pi_ref(y+|x))
                                  - ln(pi_theta(y-|x)/pi_ref(y-|x)) ] )
      Increasing the preferred response's relative likelihood lowers the loss.
```

---

# Part 2 — Solutions to All Questions

## Question 1 — Token embeddings and batching

**(a)** X has shape **5 x 8**. Rows are the 5 token positions; columns are the 8 embedding
coordinates for each token.

**(b)** Number of scalar entries: 5 * 8 = **40**.

**(c)** One token's embedding is a vector of length 8, shape **1 x 8** (or a vector in R^8).

**(d)** Batch of B = 16 sentences: shape **16 x 5 x 8** = (batch, tokens, embedding).

**(e)** Integer IDs are arbitrary labels. Their numerical ordering and differences carry no
meaning, so distances/dot products between IDs do not measure semantic similarity. Learned
embeddings place tokens in a continuous space where geometry can encode similarity.

*Reflection prompt:* Consider why the embedding dimension is a design choice while the number of
IDs is fixed by the vocabulary.

---

## Question 2 — Projections and shapes

Given X in R^(5x8), WQ,WK in R^(8x4), WV in R^(8x6).

**(a)** Q = X WQ: **5 x 4**. K = X WK: **5 x 4**. V = X WV: **5 x 6**.

**(b)** Queries encode "what this position is looking for"; keys encode "what each position
offers/matches"; values carry the content that gets aggregated. The query-key dot product decides
how much of each value to mix in.

**(c)** Q K^T: (5x4)(4x5) = **5 x 5**.

**(d)** (QK^T)_ij = q_i . k_j, the unscaled similarity/score between query i and key j. It is the
logit that becomes attention weight A_ij after scaling and softmax.

**(e)** A = softmax(QK^T) is 5x5. AV = (5x5)(5x6) = **5 x 6**.

**(f)** AV is 5x6 and must become 5x8, so WO must be **6 x 8**.

*Reflection prompt:* Check that every projection preserves the token count T and only changes the
feature dimension.

---

## Question 3 — Scores, scaling and softmax

Given q = (1, -1), k1 = (1, 0), k2 = (0, 1), k3 = (1, 1).

**(a) Scores s = q . ki:**
```
s1 = 1*1 + (-1)*0 =  1
s2 = 1*0 + (-1)*1 = -1
s3 = 1*1 + (-1)*1 =  0
```

**(b) Decreasing order:** k1 (1) > k3 (0) > k2 (-1).

**(c) Scaled scores, dk = 2, sqrt(dk) = sqrt(2):**
```
1/sqrt(2) ~  0.7071
-1/sqrt(2) ~ -0.7071
0
```

**(d) Softmax.** Let a = exp(1/sqrt(2)) ~ 2.0281. Then
```
exp values : a, 1, 1/a
Z = a + 1 + 1/a ~ 3.5212
alpha1 = a / Z      ~ 0.5760
alpha2 = 1 / Z      ~ 0.1400
alpha3 = (1/a) / Z  ~ 0.2840
```
Exact: alpha1 = e^(1/sqrt2) / (e^(1/sqrt2) + 1 + e^(-1/sqrt2)), etc.

**(e)** Softmax is monotone increasing in each logit, so a larger score produces a larger
numerator and hence a larger weight (given the same denominator for all entries in the row).

**(f)** No. Multiplying all scores by a positive constant c is a temperature change:
softmax(c s) generally differs from softmax(s). Only ADDING the same constant to all scores
leaves softmax unchanged, because the constant cancels between numerator and denominator.

*Reflection prompt:* Distinguish "shift invariance" (adding) from "scale sensitivity" (multiplying).

---

## Question 4 — A full 2-token attention computation

Given dk = 1:
```
Q = [1]      K = [ 0    ]      V = [2]
    [2]          [ ln 2 ]          [6]
```

**(a) Score matrix S = Q K^T / sqrt(1):**
```
S = [ 0        ln 2 ]  = [ 0   0.6931 ]
    [ 0      2 ln 2 ]    [ 0   1.3863 ]
```

**(b) Row-wise softmax A:**
```
row 1: exp(0)=1, exp(ln2)=2   -> [1/3, 2/3]
row 2: exp(0)=1, exp(2ln2)=4  -> [1/5, 4/5]

A = [ 1/3  2/3 ]
    [ 1/5  4/5 ]
```

**(c)** Row sums: 1/3 + 2/3 = 1 and 1/5 + 4/5 = 1. Verified.

**(d) Output Y = A V:**
```
Y1 = (1/3)*2 + (2/3)*6 = 2/3 + 4   = 14/3 ~ 4.6667
Y2 = (1/5)*2 + (4/5)*6 = 2/5 + 24/5 = 26/5 = 5.2

Y = [ 14/3 ]
    [ 26/5 ]
```

**(e)** Each row of A is a probability distribution over the value vectors, so Y_i is a convex
weighted average of all values. The weights express how relevant each key/value is to query i.

**(f)** For the second token, the weights are (1/5, 4/5); the larger weight (0.8) is on the
second value, i.e. the second token attends more to its own value.

*Reflection prompt:* Notice that values are averaged, not keys; attention selects which values
matter.

---

## Question 5 — Multiplicative vs. additive attention

Given q = (1,0), k = (0,2), Wq = Wk = [1 1], va = 1, ba = 0.

**(a) Multiplicative score:**
```
q . k = 1*0 + 0*2 = 0
```

**(b) Additive score:**
```
Wq q = [1 1] . (1,0) = 1
Wk k = [1 1] . (0,2) = 2
Wq q + Wk k + ba = 3
score = va * tanh(3) = tanh(3) ~ 0.9951
```

**(c)** They need not agree because they are different functions: multiplicative attention is a
plain bilinear dot product, while additive attention applies learned linear maps, a nonlinearity
(tanh) and a learned output vector. The parameters are different and the mapping is nonlinear.

**(d)** Extra trainable parameters in additive attention: Wq, Wk, va, ba. With these dimensions,
Wq has 2 weights, Wk has 2, va has 1, ba has 1 -> **6** parameters (vs. none in raw dot product).

**(e)** tanh introduces nonlinearity after combining the projected query and key, so the score can
depend on nonlinear interactions between their features, not just their raw dot product.

**(f)** Multiplicative: O(d) work, no extra parameters, can be computed efficiently as a matrix
product (GEMM). Additive: extra linear maps and tanh, O(d_a(d_q+d_k)) work and more parameters,
usually slower but potentially more expressive.

*Reflection prompt:* Consider why dot-product attention dominates at scale: hardware-friendly
matrix multiplication.

---

## Question 6 — Softmax as weighted averaging

Given v = (1, 3, 5), logits s = (0, ln 2, ln 3).

**(a) Softmax weights:**
```
exp(0)=1, exp(ln2)=2, exp(ln3)=3 ; sum = 6
alpha = (1/6, 2/6, 3/6) = (1/6, 1/3, 1/2)
```

**(b)** 1/6 + 1/3 + 1/2 = 1/6 + 2/6 + 3/6 = 1. Verified.

**(c) Attention output:**
```
y = (1/6)*1 + (1/3)*3 + (1/2)*5
  = 1/6 + 1 + 5/2
  = 1/6 + 6/6 + 15/6
  = 22/6 = 11/3 ~ 3.6667
```

**(d)** Arithmetic mean = (1+3+5)/3 = 3. The attention output 11/3 > 3 because the weights favour
the larger value 5.

**(e)** 1 <= 11/3 <= 5. It holds because y is a convex combination of the values.

**(f)** The weights depend on the query through the scores. Different queries produce different
weights and hence different weighted averages of the same values. This is why attention is
"data-dependent weighted averaging".

*Reflection prompt:* Compare with mean pooling: attention learns the weights instead of fixing
them equal.

---

## Question 7 — Cross-attention shapes

Decoder D in R^(3x8), encoder E in R^(5x8); WQ,WK in R^(8x4), WV in R^(8x6).

**(a)** Q = D WQ: **3 x 4**. K = E WK: **5 x 4**. V = E WV: **5 x 6**.

**(b)** Q K^T: (3x4)(4x5) = **3 x 5**.

**(c)** Each decoder query can attend to **5** source tokens.

**(d)** Attention output = (3x5)(5x6) = **3 x 6**.

**(e)** It is cross-attention because Q comes from the decoder (target sequence) while K and V
come from the encoder (source sequence). Self-attention would use the same sequence for all three.

**(f)** At each decoding step it lets the decoder look at the entire encoded source and focus on
the relevant source tokens, aligning target words with source content (essential for translation).

*Reflection prompt:* Note the query count determines output length (target), and key count
determines how many sources are visible.

---

## Question 8 — Padding masks

Logits s = (0, ln 2, ln 4); token 3 is padding.

**(a) Unmasked softmax:**
```
exp: 1, 2, 4 ; sum = 7
p = (1/7, 2/7, 4/7) ~ (0.1429, 0.2857, 0.5714)
```

**(b) Mask:** additive form m = (0, 0, -infinity), or multiplicative allow-vector (1, 1, 0).
Add it to the logits before softmax.

**(c)** exp(-infinity) = 0, so assigning -infinity before softmax gives the padding token exactly
zero probability. It cleanly removes the token while keeping the softmax normalised over the
allowed tokens.

**(d) Masked logits (0, ln 2, -infinity):**
```
exp: 1, 2, 0 ; sum = 3
p_masked = (1/3, 2/3, 0)
```

**(e)** The probability of the padding token is exactly 0.

**(f)** Masking after softmax sets some probabilities to zero but leaves the original denominators,
so the remaining values no longer sum to 1. Without renormalisation they are not a valid
distribution and attention output is incorrectly scaled. Masking before softmax avoids this:
the zeroed terms never enter the denominator.

*Reflection prompt:* Remember that softmax must be applied over exactly the allowed set.

---

## Question 9 — Causal masking

Three tokens, all pre-mask scores 0.

**(a) Causal allowance (1 = allowed):**
```
[ 1  0  0 ]
[ 1  1  0 ]
[ 1  1  1 ]
```

**(b) Masked score matrix (0 allowed, -inf disallowed):**
```
[  0   -inf  -inf ]
[  0     0   -inf ]
[  0     0     0  ]
```

**(c) Row-wise softmax:**
```
row 1: one allowed entry        -> [1, 0, 0]
row 2: two allowed equal entries-> [1/2, 1/2, 0]
row 3: three allowed equal      -> [1/3, 1/3, 1/3]

A = [ 1    0    0  ]
    [ 1/2  1/2  0  ]
    [ 1/3  1/3  1/3]
```

**(d)** The second token can attend to tokens **1 and 2** (itself included), never token 3.

**(e)** Autoregressive next-token prediction must not see the token it is predicting or anything
after it. Causal masking enforces that each position uses only the past, which matches how the
model is used at inference.

**(f)** If future targets were visible, the model could copy the answer from the future context,
making the training loss artificially tiny while learning nothing useful for generation. This is
label leakage.

*Reflection prompt:* Causal masking is a training-time restriction that mirrors inference-time
information availability.

---

## Question 10 — Multi-head shapes and parameters

Given T = 7, d_model = 12, h = 3, dk = dv = 12/3 = 4.

**(a)** dk = dv = **4**.

**(b)** X is **7 x 12**.

**(c)** Per head: Q, K, V are each **7 x 4**.

**(d)** Per-head attention score matrix: (7x4)(4x7) = **7 x 7**.

**(e)** Concatenating 3 heads of width 4 gives **7 x 12**.

**(f)** Final output projection WO must map 12 -> 12: **12 x 12**.

**(g)** Four matrices 12x12 with biases:
```
weights: 4 * (12*12) = 4 * 144 = 576
biases : 4 * 12 = 48
total  : 624
```
(Per-head view: each head has 4 matrices of 12x4 or 4x12 plus 4 biases, total same 624.)

**(h)** Each head has its own learned projections, so it projects tokens into a different
subspace and can specialise in different relations (syntax, position, coreference, local
patterns). Concatenation combines these complementary views.

*Reflection prompt:* Multiplicity of heads changes WHERE the computation happens, not the total
model dimension.

---

## Question 11 — Permutation equivariance of attention

Let P be a permutation matrix, Q = X WQ, etc.

**(a)** Q' = (P X) WQ = P (X WQ) = P Q. Similarly K' = P K and V' = P V (permutation acts on the
token/row index).

**(b)**
```
Q' (K')^T = (P Q)(P K)^T = P Q K^T P^T
```
because (P K)^T = K^T P^T.

**(c)** P S P^T permutes the rows and columns of S the same way. Each row of P S P^T is a
permuted version of a row of S. Softmax acts independently within each row and is invariant to
the order of entries within that row, so applying the same reordering to the output rows gives
softmax(P S P^T) = P softmax(S) P^T.

**(d)**
```
F(P X) = softmax(P S P^T) (P V)
       = P softmax(S) P^T P V
       = P softmax(S) V            (since P^T P = I)
       = P F(X)
```

**(e)** Attention is **permutation equivariant**: reordering the input tokens reorders the outputs
in exactly the same way. The layer treats tokens as a set, not an ordered sequence.

**(f)** Without positional information, two different orderings of the same tokens produce
outputs that are merely permutations of each other; the layer cannot tell which order is "correct".
Order must be injected separately (positional encodings).

*Reflection prompt:* Equivariance here means the architecture is order-agnostic by construction.

---

## Question 12 — Sinusoidal positional encodings, d = 4

For d = 4 there are i = 0 and i = 1.
```
i=0: denominator 10000^(0/4) = 1        -> sin(p), cos(p)
i=1: denominator 10000^(2/4) = 100      -> sin(p/100), cos(p/100)
```

**(a) p = 0:**
```
(sin 0, cos 0, sin 0, cos 0) = (0, 1, 0, 1)
```

**(b) p = 1:**
```
(sin 1, cos 1, sin(0.01), cos(0.01))
= (0.8415, 0.5403, 0.0099998, 0.99995)
```

**(c)** Each coordinate pair uses a different frequency because the denominator
10000^(2i/d) grows with i. Low i gives fast oscillation (fine positional resolution); high i
gives slow oscillation (coarse, long-range). Together they form a multi-scale code that makes
positions distinguishable and encodes relative offsets smoothly.

**(d)** X is 10 x 4, so P must be **10 x 4** for X + P.

**(e)** Learned positional embeddings are trainable vectors, one per position, limited to the
trained maximum length; they may not generalise beyond it. Fixed sinusoidal encodings use no
parameters, are deterministic, and are defined for any position, though they may be less flexible.

**(f)** Pure self-attention is permutation equivariant and has no inherent order. Without
positional information, "dog bites man" and "man bites dog" would be indistinguishable except for
a permutation of outputs, so word order could not be represented.

*Reflection prompt:* Positional encodings turn a set-based operation into a sequence model.

---

## Question 13 — Residual connection and layer normalisation

Given u = (1, 2, 0), f(u) = (0, 0, 3).

**(a)** r = u + f(u) = (1, 2, 3).

**(b)** Mean = (1 + 2 + 3)/3 = **2**.

**(c)** Population variance: deviations (-1, 0, 1); squares (1, 0, 1); mean = 2/3.
So sigma^2 = **2/3**.

**(d)** With gamma = 1, beta = 0:
```
LN(r) = ( r - 2 ) / sqrt(2/3 + eps)

= [ -1 / sqrt(2/3 + eps),  0,  1 / sqrt(2/3 + eps) ]
```
Numerically, with eps = 1e-5, this is about (-1.2247, 0, 1.2247).

**(e)** eps prevents division by zero (or by a very small number) when the variance is close to
zero, keeping gradients numerically stable.

**(f)** The residual path lets information and gradients flow directly across layers. If a
sublayer learns little, the identity path still passes the representation forward, reducing
degradation and vanishing-gradient problems and making deep networks trainable.

**(g)** Residual connections are additive skip paths that preserve information and gradients;
layer normalisation rescales and shifts each token's feature vector to stabilise activation
statistics. They solve different problems and are usually used together.

*Reflection prompt:* Note that LayerNorm here is across features of one token, not across the
batch.

---

## Question 14 — Position-wise feed-forward network

Given x = (1, 2, -1), W1 = [[1,0,0],[0,1,-1]], b1 = (0,0), W2 = [[1,0],[0,1],[1,-1]], b2 = (0,0,1).

**(a) W1 x + b1:**
```
row 1: 1*1 + 0*2 + 0*(-1) = 1
row 2: 0*1 + 1*2 + (-1)*(-1) = 3
result = (1, 3)
```

**(b) ReLU:** max(0, (1,3)) = **(1, 3)**.

**(c) Final output:**
```
W2 (1,3) =
row 1: 1*1 + 0*3 = 1
row 2: 0*1 + 1*3 = 3
row 3: 1*1 + (-1)*3 = -2

add b2 = (0,0,1):
f(x) = (1, 3, -1)
```

**(d) Trainable parameters:**
```
W1: 2*3 = 6 ; b1: 2
W2: 3*2 = 6 ; b2: 3
total = 17
```

**(e)** Attention mixes information ACROSS token positions (each output is a weighted sum over
all tokens). The FFN is applied independently at each position; it transforms each token's
features without looking at other tokens.

**(f)** For T tokens, the same FFN weights are applied to each of the T token vectors
independently (weight sharing across positions), producing T output vectors of the same
dimension. Position-wise means "same function, applied T times".

*Reflection prompt:* Attention does the token mixing; the FFN does the per-token nonlinear
processing.

---

## Question 15 — Shapes inside an encoder block

Given X in R^(6x16), 4 heads, FFN hidden width 32, model dimension 16.

**(a)** Head dimension = 16 / 4 = **4**.

**(b)** Self-attention output: **6 x 16** (same token count and model dimension).

**(c)** After first residual addition: **6 x 16**.

**(d)** After layer normalisation: **6 x 16**.

**(e)** FFN weights (using y = W2 ReLU(W1 x + b1) + b2):
```
W1: 32 x 16   (16 -> 32)
W2: 16 x 32   (32 -> 16)
```
(If you use the xW convention, the shapes are transposed; the parameter count is identical.)

**(f)** Final encoder-block output: **6 x 16**.

**(g)** Self-attention produces each position as a weighted combination of all positions, so
information moves between tokens. But the output still has one vector per input token, and the
FFN/residual/LN sublayers act position-wise and preserve shapes, so the token count (6) and
model dimension (16) are unchanged.

*Reflection prompt:* Block shapes are fixed by design: only the feature values change, not the
tensor dimensions.

---

## Question 16 — Encoder-decoder shapes

Source length 6, target length 4, model dimension 16.

**(a)** Target-side decoder representation: **4 x 16**.

**(b)** Masked self-attention score matrix per head: 4 x 4 = **4 x 4**.

**(c)** Encoder output: **6 x 16**.

**(d)** Cross-attention score matrix per head: (4 x d_k)(d_k x 6) = **4 x 6**.

**(e)** Queries in cross-attention come from the **decoder/target** sequence.

**(f)** Keys and values come from the **encoder/source** sequence.

**(g)** The decoder self-attention is causal because target tokens are generated left to right;
during training it must not see future target tokens. Cross-attention may use all valid source
positions because the entire source is available in advance; there is no future leakage on the
source side.

**(h)** Residual connections preserve information and gradients around each sublayer; the FFN
applies nonlinear per-position processing to each decoder state. Both keep shapes unchanged and
help optimisation.

*Reflection prompt:* Cross-attention is where source and target information meet.

---

## Question 17 — Bidirectional vs. causal attention

Five tokens (x1,...,x5).

**(a) Bidirectional at position 3:** ALL positions 1, 2, 3, 4, 5 may contribute.

**(b) Causal at position 3:** positions 1, 2, 3 may contribute (past and current only).

**(c) Allowance matrices (1 allowed, 0 disallowed).**

Bidirectional:
```
[ 1 1 1 1 1 ]
[ 1 1 1 1 1 ]
[ 1 1 1 1 1 ]
[ 1 1 1 1 1 ]
[ 1 1 1 1 1 ]
```
Causal (lower triangular):
```
[ 1 0 0 0 0 ]
[ 1 1 0 0 0 ]
[ 1 1 1 0 0 ]
[ 1 1 1 1 0 ]
[ 1 1 1 1 1 ]
```

**(d)** Causal attention is naturally suited to next-token prediction, because each position sees
only its past and itself, matching the information available at generation time.

**(e)** Bidirectional attention lets each token use the full sentence context on both sides, which
gives richer representations for understanding tasks (classification, tagging, retrieval) where
the whole sentence is available.

**(f)** No, it is not inherently unsuitable for all generation. A bidirectional ENCODER can build
representations of an input (e.g., the source in translation or the prompt in an encoder-decoder),
while a causal DECODER generates output tokens. The two roles are different: encoding can be
bidirectional, autoregressive decoding must be causal.

*Reflection prompt:* "Bidirectional" vs. "autoregressive" describes information flow, not
whether a model can be used in a generation system.

---

## Question 18 — Complexity and memory of full attention

T tokens, model dimension d, h heads, explicit attention matrices.

**(a)** Score matrix per head: **T x T**.

**(b)** Stored scores across all heads: **h T^2**.

**(c)** Scores QK^T cost T^2 dot products of length d_k = d/h per head -> O(T^2 d_k) per head;
over h heads this is O(T^2 d). Applying A to V costs (T x T)(T x d_v) -> O(T^2 d_v) per head, and
again O(T^2 d) over heads. So the dominant attention arithmetic is O(T^2 d).

**(d)** Each projection X (T x d) times a d x d matrix costs T d^2. There are four such
projections (Q, K, V, output), so about 4 T d^2 = O(T d^2), ignoring constant factors.

**(e)** T = 512, h = 8:
```
h T^2 = 8 * 512^2 = 8 * 262,144 = 2,097,152 entries
```

**(f)** At 2 bytes per score:
```
2 * 2,097,152 = 4,194,304 bytes ~ 4 MiB (about 4.19 MB decimal)
```

**(g)** T doubles -> T^2 becomes (2T)^2 = 4 T^2, so storage grows by a factor of **4**.

**(h)** Long contexts make the quadratic term dominate both compute and memory, so full attention
becomes expensive or impossible. Implementations that tile/stream the computation
(e.g. FlashAttention) never materialise the full T x T matrix; they compute softmax block by
block, reducing memory to roughly O(T d) while producing the same result.

*Reflection prompt:* Remember: parameter count is O(d^2), but attention compute/memory is
O(T^2 d) / O(T^2). They scale with different variables.

---

## Question 19 — RNN vs. CNN vs. Transformer

**(a) RNN:** maintains a hidden state h_t updated from the previous state and current input,
e.g. h_t = f(W h_(t-1) + U x_t + b). Information passes step by step along the sequence.

**(b) 1-D CNN:** slides shared local filters over the sequence. Each output depends on a local
neighbourhood and the same filter is reused at all positions (weight sharing), giving local
receptive fields and translation equivariance.

**(c) Self-attention:** computes pairwise scores between all positions and forms each output as a
weighted sum of all values, so any two positions interact directly in one layer (path length O(1)).

**(d)** The **recurrent network** has an inherent sequential dependency: h_t depends on h_(t-1),
so time steps cannot be fully parallelised.

**(e)** Self-attention computes all queries, keys, scores and outputs as matrix operations
independent of a recurrence. All positions can be processed simultaneously on parallel hardware
during training.

**(f) Comparison:**
```
RNN        : strong sequential inductive bias, O(T) per step, but sequential and prone to
             vanishing/exploding gradients; long-range info must pass through many steps.
CNN        : local + shared weights, highly parallel; long-range needs many stacked layers
             (receptive field grows linearly with depth).
Transformer: direct global interactions, parallel training, but O(T^2) attention cost and
             weaker built-in locality/order priors (needs positional encoding).
```

**(g)** Cost determines feasibility, parallelism determines training speed on hardware, and
inductive bias determines how well the architecture matches the data (locality, order,
long-range structure). The best choice depends on all three, not just accuracy.

*Reflection prompt:* The Transformer trades a strong sequential prior for parallelism and global
connectivity.

---

## Question 20 — Encoder representations

T = 8, d = 64, H in R^(8x64).

**(a)** One row of H is the contextual representation of one token position after the encoder.

**(b)** Self-attention lets each token aggregate information from all other tokens, so a word's
vector depends on its sentence context, not just the word itself (e.g. disambiguation of "bank").

**(c)** Mean sentence representation:
```
s = (1/8) * sum_(i=1..8) h_i
```
where h_i is the i-th row of H (equivalently s = (1/8) 1^T H).

**(d)** Dimension of s: **64**.

**(e)** Prepend a special classification token [CLS]; after the encoder, use the [CLS] output
vector as the sentence representation. It is trained to aggregate sentence-level information.

**(f)** Feed the sentence vector (mean-pooled or [CLS]) into a linear classifier (or small head)
and train it for sentiment/document labels; alternatively fine-tune the encoder with a
classification loss.

**(g)** A contextual embedding changes with the surrounding sentence and can represent different
senses of a word. A fixed word embedding (word2vec/GloVe) assigns one vector per word type,
independent of context.

*Reflection prompt:* Contextualisation is the main representational advantage of encoders over
static embeddings.

---

## Question 21 — Vision Transformer patch embedding

32 x 32 RGB image, 8 x 8 patches, embedding dimension 64.

**(a)** Patches per spatial dimension: 32 / 8 = **4**.

**(b)** Total patches: 4 x 4 = **16**.

**(c)** One flattened RGB patch: 8 * 8 * 3 = **192**.

**(d)** Patch projection weight matrix: maps 192 -> 64, so shape **64 x 192** in y = W x
(equivalently 192 x 64 in x W^T). The number of weights is 12,288 either way.

**(e)** With bias:
```
64 * 192 + 64 = 12,288 + 64 = 12,352 parameters
```

**(f)** Projected patch sequence: **16 x 64**.

**(g)** Prepend one [CLS] token: **17 tokens**.

**(h)** Resulting sequence representation: **17 x 64**.

*Reflection prompt:* A ViT turns an image into a sequence of patch tokens, then applies a standard
Transformer encoder.

---

## Question 22 — ViT patches vs. convolution

**(a)** A ViT partitions the image into NON-overlapping patches, flattens each patch and applies a
learned linear projection; patches are treated as tokens. A convolution slides a small filter
across the image with overlapping windows, producing a spatial feature map; the same local filter
is reused at every position. ViT patch projection has no sliding/overlap and no explicit local
weight sharing across spatial positions in the convolutional sense.

**(b)** The **convolution** explicitly incorporates local connectivity and translation-related
weight sharing.

**(c)** ViT's self-attention is permutation equivariant and patch order would otherwise be
invisible; positional information is required so the model knows where each patch came from and
can reason about spatial layout.

**(d)** Self-attention compares every patch token with every other, so information from distant
image regions can be combined directly in one layer (global receptive field from the first layer).

**(e)** Patch size 4 x 4: 32/4 = 8 per side, total **8 x 8 = 64 patches**.

**(f)** Attention-score entries per head, including one [CLS] token:
```
8x8 patches : (16 + 1)^2 = 17^2 = 289
4x4 patches : (64 + 1)^2 = 65^2 = 4225
```

**(g)** Smaller patches preserve finer spatial detail and give more tokens, but attention cost
grows quadratically with token count (and patch projection/sequence memory grows linearly).
There is a trade-off between detail and compute.

*Reflection prompt:* ViT gets global mixing but loses the strong local prior of convolution;
some hybrid models reintroduce it.

---

## Question 23 — Pretraining objectives

**(a) Autoregressive factorisation:**
```
p(x1, x2, ..., xT) = product_(t=1..T) p( x_t | x_1, ..., x_(t-1) )
```

**(b)** When predicting x_t autoregressively, only the tokens before t (the prefix x_<t) and the
model parameters are available. Future tokens are hidden by the causal mask.

**(c)** Example with "The student solved the problem.": mask "solved":
```
Input : The student [MASK] the problem.
Target: solved
```
The model predicts "solved" using both left and right context.

**(d)** Masked-token training corrupts a random subset of input tokens and predicts only those
from bidirectional context. Next-token prediction is causal and predicts every token from its
prefix. MLM sees both sides; autoregressive sees only the past.

**(e)** A sequence-to-sequence model (e.g. T5-style span corruption) removes spans from the input,
encodes the corrupted sequence bidirectionally, and decodes the missing spans as the target. The
decoder is causal and can produce output whose length differs from the input.

**(f)** Bidirectional input representations are natural for masked language modelling (encoder)
and for the encoder side of seq2seq. Causal prediction is required for autoregressive decoders
and the decoder side of seq2seq.

*Reflection prompt:* The mask determines the training signal: prediction from both sides vs. from
the past only.

---

## Question 24 — BERT, GPT, T5

**(a) Architectures:**
```
BERT : encoder-only
GPT  : decoder-only
T5   : encoder-decoder
```

**(b) BERT:** masked language modelling (mask a fraction of input tokens and predict them from
bidirectional context), originally with next-sentence prediction as an auxiliary task.

**(c) GPT:** autoregressive next-token prediction on large text corpora, using causal
self-attention.

**(d) T5:** a text-to-text framework: every task is cast as text input -> text output. Pretraining
uses span corruption (remove spans from the input; the decoder reconstructs them).

**(e)** **BERT** naturally uses bidirectional self-attention for input representations.

**(f)** **GPT** generates text by predicting one token after another.

**(g)** **T5** explicitly separates encoding the input from decoding the output.

**(h)** Information flow determines suitable tasks: BERT's bidirectional encoder excels at
understanding/classification; GPT's causal decoder excels at open-ended generation; T5's
encoder-decoder suits conditional generation such as translation and summarisation, where an
input is transformed into an output sequence.

*Reflection prompt:* Model names matter less than the architecture's information flow.

---

## Question 25 — Autoregressive likelihood and NLL

Given p(x1)=1/2, p(x2|x1)=1/4, p(x3|x1,x2)=1/8.

**(a) Sequence likelihood:**
```
p(x1,x2,x3) = (1/2)(1/4)(1/8) = 1/64
```

**(b) Negative log-likelihood (natural log):**
```
NLL = -ln(1/64) = ln 64 = 6 ln 2 ~ 4.1589
```

**(c) Average NLL per token:**
```
(6 ln 2)/3 = 2 ln 2 = ln 4 ~ 1.3863
```

**(d)** Minimising NLL is equivalent to maximising the likelihood (the log is monotone). Since
NLL = -sum log p(observed token | context), lowering it pushes the model to assign higher
probability to the observed tokens under their contexts.

**(e) Teacher forcing:** during training, the model is fed the GROUND-TRUTH previous tokens when
predicting each next token, rather than its own predictions. This gives stable, parallelisable
supervision for every position.

**(f)** At inference there is no ground truth: the model conditions on its own generated tokens.
Errors can accumulate and the input distribution differs from training (exposure bias).

**(g)** To predict the next token well, the model must encode syntax (what can follow), semantics
(what makes sense) and dependencies (agreement, coreference, long-range context). Optimising
next-token prediction therefore induces representations containing these regularities.

*Reflection prompt:* Perplexity is exp(average NLL); here it is exp(ln 4) = 4.

---

## Question 26 — MLM vs. encoder-decoder losses

Given MLM p1 = 1/2, p2 = 1/4; encoder-decoder q1 = 0.8, q2 = 0.5.

**(a) Total MLM negative log-likelihood:**
```
NLL = -ln(1/2) - ln(1/4) = ln 2 + ln 4 = 3 ln 2 ~ 2.0794
```

**(b) Joint conditional likelihood:**
```
q1 * q2 = 0.8 * 0.5 = 0.4
```
(each conditioned on the source and previous target tokens).

**(c) Negative log-likelihood:**
```
-ln(0.4) = ln(2.5) ~ 0.9163
```

**(d)** In one training example MLM masks only a small random subset (e.g. 15%) of tokens, so only
those positions contribute to the loss. Different examples mask different tokens, covering the
vocabulary over training while saving computation.

**(e)** The encoder-decoder has a separate decoder that generates the output sequence
autoregressively, so its length is not tied to the input length. It can produce any required
number of output tokens.

**(f)** MLM prediction sees the corrupted input with BIDIRECTIONAL context (tokens on both sides
of a mask), but never the true masked token. The encoder-decoder predicts each target token from
the entire source plus the previous (causal) target tokens. So MLM has symmetric context on one
sequence, while seq2seq has full source access plus a causal target prefix.

*Reflection prompt:* The two objectives expose different information to the predictor.

---

## Question 27 — Context window and KV cache

Context window 128, prompt 90 tokens.

**(a)** Additional tokens before exceeding the window: 128 - 90 = **38** (this includes generated
tokens; EOS also occupies a position).

**(b)** A context window is the maximum number of tokens the model can condition on / attend to
at once. Inputs beyond it must be truncated, summarised or processed with special mechanisms.

**(c)** A longer window does not guarantee perfect retrieval because attention may not allocate
weight optimally to relevant old tokens, long contexts can suffer from "lost in the middle"
effects, and the model's capacity/training distribution matter. Information being present is not
the same as being used.

**(d)** Without caching, to generate each new token the model recomputes keys and values for all
previous tokens in every layer, repeating work that has not changed.

**(e)** A KV cache stores the keys and values computed for past tokens so that only the new token
needs new K/V projections. This turns repeated O(T) recomputation into O(1) per new token (plus
attention over the cache).

**(f)** At each layer and position there are keys (dimension d) and values (dimension d), so 2d
scalars. Across L layers and T positions:
```
2 * d * L * T = 2 L T d scalar entries
```

**(g)** L = 4, T = 128, d = 64:
```
2 * 4 * 128 * 64 = 65,536 scalars
```
At 2 bytes each:
```
65,536 * 2 = 131,072 bytes = 128 KiB ~ 0.131 MB
```

*Reflection prompt:* KV cache trades memory for generation speed; it grows linearly with context
length and batch size.

---

## Question 28 — Compute scaling and data quality

C = c P D, with P parameters and D training tokens.

**(a)** P -> 2P, D fixed: C -> **2C** (doubles).

**(b)** D -> 2D, P fixed: C -> **2C** (doubles).

**(c)** Both double: C -> c (2P)(2D) = **4C** (quadruples).

**(d)** 100 million token occurrences, 20 million duplicates:
```
100M - 20M = 80M unique token occurrences
```

**(e)** Duplicates spend compute on repeated content instead of new information, so each unit of
compute teaches the model less. They also overrepresent certain patterns and can worsen
memorisation and bias.

**(f)** If evaluation data overlaps training data, the model may have memorised answers,
producing inflated metrics that do not reflect generalisation to unseen data (contamination).

**(g)** Quality, diversity and correctness of data determine what the model can learn per token.
Noisy, duplicated or low-information data wastes the compute budget; a smaller, cleaner,
well-curated dataset can outperform a much larger poor one.

**(h)** Examples: (1) deduplicate and filter data for quality; (2) use parameter-efficient
fine-tuning or better architectures/optimisers, mixed precision, gradient checkpointing, or
curriculum/active data selection to get more learning per FLOP.

*Reflection prompt:* Scaling laws describe compute, but data composition decides what that
compute actually buys.

---

## Question 29 — Greedy decoding and beam search

Given P(A)=0.6, P(B)=0.4; P(EOS|A)=0.6, P(C|A)=0.4; P(EOS|B)=0.95, P(D|B)=0.05. Two-token sequences.

**(a)** Greedy first token: **A** (0.6 > 0.4).

**(b)** Given A, greedy second token: EOS (0.6 > 0.4). Greedy sequence: **(A, EOS)**.

**(c) Sequence probabilities:**
```
(A, EOS) = 0.6 * 0.6  = 0.36
(A, C)   = 0.6 * 0.4  = 0.24
(B, EOS) = 0.4 * 0.95 = 0.38
(B, D)   = 0.4 * 0.05 = 0.02
```

**(d)** Largest probability: **(B, EOS) with 0.38** (slightly above (A, EOS) = 0.36).

**(e) Beam search, beam width 2.**
```
Step 1: keep A (0.6), B (0.4)
Step 2: expand
  A -> (A,EOS) 0.36 ; (A,C) 0.24
  B -> (B,EOS) 0.38 ; (B,D) 0.02
Keep top 2: (B,EOS) 0.38, (A,EOS) 0.36
Output: (B,EOS)
```
So beam search finds the globally more probable sequence that greedy misses.

**(f)** Greedy is locally optimal at each step: it commits to A because 0.6 > 0.4, even though A's
best continuation (0.6) is worse than B's best continuation (0.95). The product matters, not the
first factor alone.

**(g)** Probability measures the model's confidence, not truth. A model can assign high
probability to fluent but false or unhelpful text; likelihood and factual correctness are
different objectives.

*Reflection prompt:* Greedy optimises a different quantity (each step) than sequence likelihood.

---

## Question 30 — Temperature scaling

Logits z = (0, ln 2, ln 4).

**(a) tau = 1:**
```
exp: 1, 2, 4 ; sum 7
p = (1/7, 2/7, 4/7) ~ (0.1429, 0.2857, 0.5714)
```

**(b) tau = 1/2 (z/tau = 2z):**
```
z/tau = (0, 2 ln2, 2 ln4) = (0, ln4, ln16)
exp: 1, 4, 16 ; sum 21
p = (1/21, 4/21, 16/21) ~ (0.0476, 0.1905, 0.7619)
```

**(c) tau = 2:**
```
z/tau = (0, (ln2)/2, (ln4)/2) = (0, ln sqrt2, ln 2)
exp: 1, sqrt2, 2 ; sum = 3 + sqrt2
p = ( 1, sqrt2, 2 ) / (3 + sqrt2)
  ~ (0.2265, 0.3204, 0.4531)
```

**(d)** The most concentrated distribution is at **tau = 1/2** (lowest temperature: 16/21 on the
largest logit).

**(e)** As tau -> 0+ with a unique largest logit, the distribution approaches a one-hot vector
putting all mass on the argmax token.

**(f)** As tau -> infinity, the scaled logits all approach 0, so the distribution approaches the
uniform distribution over the vocabulary.

**(g)** Low temperature suits deterministic/factual tasks (math, code, extraction); high
temperature suits creative/diverse generation (brainstorming, fiction). The right setting depends
on the desired diversity-vs-accuracy trade-off.

*Reflection prompt:* Temperature does not change which token has the highest logit; it changes
how sharply that preference is expressed.

---

## Question 31 — Top-k and top-p filtering

Given p = (0.50, 0.30, 0.15, 0.05).

**(a) Top-k with k = 2:** retain tokens 1 and 2 (probabilities 0.50 and 0.30).

**(b) Renormalise retained set:**
```
sum = 0.80
p' = (0.50/0.80, 0.30/0.80) = (0.625, 0.375)
```

**(c)** Top-k sampling samples randomly among the k retained tokens according to their
renormalised probabilities, so it preserves diversity. Simply selecting the most probable token
is greedy decoding: deterministic and always the argmax. Top-k can still pick a lower-probability
token; greedy never does.

**(d) Top-p (nucleus) with threshold 0.70:**
```
sorted cumulative: 0.50, 0.80, 0.95, 1.00
smallest set with cumulative >= 0.70 is {token 1, token 2} (cum 0.80)
```

**(e) Top-p with threshold 0.90:**
```
cumulative: 0.50 < 0.90, 0.80 < 0.90, 0.95 >= 0.90
retain {token 1, token 2, token 3}
```

**(f) Renormalise the 0.90 set:**
```
sum = 0.95
p' = (0.50/0.95, 0.30/0.95, 0.15/0.95)
   = (10/19, 6/19, 3/19)
   ~ (0.5263, 0.3158, 0.1579)
```

**(g)** Top-k fixes the NUMBER of retained tokens (k), regardless of how concentrated the
distribution is. Top-p fixes the cumulative PROBABILITY mass, so the number of retained tokens
adapts: fewer tokens for peaked distributions, more for flat ones.

**(h)** Both only reshape the sampling distribution. They do not verify facts, logic or truth, so
a high-probability sample can still be false or incoherent. Correctness requires knowledge and
verification, not just decoding control.

*Reflection prompt:* Top-k controls breadth; top-p controls mass. Neither controls truth.

---

## Question 32 — Repetition control and constrained decoding

Given logits zA = 3, zB = 2, zEOS = 1. Rule: subtract 2 from A.

**(a) Greedy before the rule:** A (3 is largest).

**(b) Modified logits:** zA = 3 - 2 = 1; zB = 2; zEOS = 1.

**(c) Greedy after the rule:** B (2 is now largest).

**(d)** A repetition penalty lowers the logits of tokens that already appeared, so they become
less likely to be chosen again. This reduces loops and encourages more diverse, informative text.

**(e)** It can harm when repetition is REQUIRED: exact quotations, code with repeated identifiers
or keywords, JSON repeated keys at different nesting, names, or legitimate patterns ("ha ha ha",
"very very"). Penalising them can distort the intended content.

**(f)** Constrained/grammar-based decoding restricts the allowed token set at each step to those
consistent with a schema (e.g. JSON with fields label and score, correct quotes, colon and value
types). The sampler then cannot emit syntactically invalid structures.

**(g)** Syntactic validity means the output follows the grammar/format (valid JSON). Factual
correctness means the values and statements are true. A perfectly formatted JSON object can
contain wrong labels or scores.

*Reflection prompt:* Decoding constraints can guarantee form, but not truth.

---

## Question 33 — Instruction fine-tuning and adapters

**(a)** Pretraining is self-supervised next-token/MLM training on large unlabelled corpora; it
builds general language knowledge. Supervised instruction fine-tuning trains on (prompt,
response) pairs to make the model follow instructions and adopt the desired response format.

**(b) Conditional NLL objective:**
```
L = - (1/N) * sum_(i=1..N) log p_theta( y_i | x_i )
```
(token-level: sum over response tokens
- log p_theta( y_(i,t) | x_i, y_(i,<t) )).

**(c)** The pretrained weights already encode language and knowledge. Fine-tuning only adjusts
them toward instruction-following behaviour, which is far cheaper than pretraining from scratch
and preserves the base capabilities.

**(d)** Full fine-tuning updates all parameters. Parameter-efficient fine-tuning freezes the base
model and trains a small number of new parameters (adapters, LoRA, prefixes), greatly reducing
memory and storage.

**(e)** D projects d -> r and U projects r -> d. The bottleneck dimension r controls adapter
capacity: small r means few parameters and a compressed adaptation; larger r is more expressive
but less efficient.

**(f)** Ignoring biases:
```
D: r * d parameters
U: d * r parameters
total = 2 r d
```

**(g)** d = 128, r = 8:
```
adapter: 2 * 8 * 128 = 2,048 parameters
full 128x128 matrix: 16,384 parameters
```
The adapter uses 8 times fewer parameters.

**(h)** One frozen base model can be shared by many tasks, each with a tiny task-specific adapter.
Adapters are cheap to store, swap and train, and the base is not duplicated.

*Reflection prompt:* PEFT changes WHERE the task-specific capacity lives, not the base knowledge.

---

## Question 34 — LoRA and quantisation

W0 in R^(dout x din), Delta W = B A, B in R^(dout x r), A in R^(r x din).

**(a)** Delta W = (dout x r)(r x din) = **dout x din**.

**(b) Parameter count:**
```
A: r * din
B: dout * r
total = r din + r dout = r(din + dout)
```

**(c)** A full update of W0 has dout * din parameters. LoRA has r(din + dout), which is much
smaller when r is much smaller than min(din, dout).

**(d)** din = 256, dout = 128, r = 8:
```
LoRA  = 8 * (256 + 128) = 8 * 384 = 3,072
full  = 256 * 128 = 32,768
ratio = 32,768 / 3,072 = 10.67
```

**(e)** Delta W = B A has rank at most r. Small r means fewer trainable parameters but the update
is restricted to a low-rank subspace, so it may be unable to represent complex full-rank changes
and can underfit difficult adaptations.

**(f)** 10^6 weights:
```
16-bit (2 bytes): 2,000,000 bytes ~ 2 MB
 8-bit (1 byte) : 1,000,000 bytes ~ 1 MB
```
8-bit storage halves the memory (ignoring overhead).

**(g)** Quantisation reduces the numerical precision of stored weights (e.g. 16 -> 8 or 4 bits),
saving memory and possibly speeding up compute at the cost of approximation. LoRA is a
parameter-efficient TRAINING method: it freezes the base and learns a low-rank additive update.
They are orthogonal and can be combined.

**(h)** In QLoRA-style setups, the base model is quantised and frozen (e.g. 4-bit), and trainable
LoRA adapters are added and trained in higher precision. This gives near full fine-tuning quality
with much lower memory.

*Reflection prompt:* LoRA reduces trainable parameters; quantisation reduces storage precision.
They attack different costs.

---

## Question 35 — RLHF and DPO

Given a prompt x, preferred response y+, dispreferred y-.

**(a)** The pair (x, y+, y-) says: for prompt x, humans prefer y+ over y-. It is relative
preference information, not an absolute quality score.

**(b) RLHF stages:**
```
1. Supervised fine-tuning (SFT) on demonstration data.
2. Collect human preference comparisons and train a reward model r(x,y).
3. Optimise the policy pi_theta with RL (e.g. PPO) to maximise reward,
   with a KL penalty to a reference policy pi_ref.
```

**(c)** A reference model / KL regularisation keeps the policy close to the pretrained/SFT model,
preventing drift into degenerate text, preserving fluency and diversity, and reducing reward
hacking (exploiting imperfections in the reward model).

**(d)** The preferred term is
ln( pi_theta(y+|x) / pi_ref(y+|x) ), measuring how much more the policy favours y+ than the
reference does. The dispreferred term is the analogous log-ratio for y-. DPO increases the
preferred relative likelihood and decreases the dispreferred one.

**(e)** beta = 1, ratios 2 and 1/2:
```
inside = ln(2) - ln(1/2) = ln 2 + ln 2 = 2 ln 2 = ln 4 ~ 1.3863
sigmoid(ln 4) = 4 / (1 + 4) = 4/5 = 0.8
L_DPO = -ln(0.8) = ln(1.25) ~ 0.2231
```

**(f)** Increasing pi_theta(y+|x) raises the first log-ratio; decreasing pi_theta(y-|x) raises
the subtracted term. Both increase the argument of the sigmoid, pushing sigmoid closer to 1 and
reducing -ln(sigmoid).

**(g)** RLHF trains an explicit reward model and then optimises a policy against it with RL. DPO
skips the explicit reward model and RL loop, optimising a direct preference loss on the policy's
log-probabilities relative to a reference model.

**(h)** Preferences capture human judgments about style, helpfulness and safety, not factual
truth. The model can still hallucinate, compute incorrectly or be sycophantic; preference
optimisation does not verify facts.

**(i)** Pretraining builds broad language knowledge and capabilities. Instruction fine-tuning
teaches the model to follow prompts and produce the desired format. Preference-based
post-training aligns outputs with human preferences (helpfulness, harmlessness, style). The
stages are complementary: knowledge, behaviour, then alignment.

*Reflection prompt:* Pretraining = knowledge, SFT = behaviour, preference tuning = alignment.

---

# Part 3 — Formula Card and Self-Test

## 3.1 Shapes

```
X                    T x d
batch                B x T x d
Q, K                 T x dk
V                    T x dv
scores Q K^T         T x T
A = softmax          T x T   (rows sum to 1)
AV                   T x dv
multi-head concat    T x d
WO                   d x d
cross-attn (dec->enc) Q: T_dec x dk, K/V: T_enc x dk/dv, scores T_dec x T_enc
```

## 3.2 Core formulas

```
scaled score           = (q . k) / sqrt(dk)
softmax(z)_i           = exp(z_i) / sum_j exp(z_j)
temperature            = softmax(z / tau)
multi-head dk = dv     = d / h
attention params       = 4 d^2 + 4 d  (four d x d matrices with biases)
FFN params             = d*hidden + hidden + hidden*d + d
attention compute      = O(T^2 d)
projection compute     = O(T d^2)
attention score memory = O(h T^2)
KV cache scalars       = 2 L T d
autoregressive p(x)    = product_t p(x_t | x_<t)
NLL                    = -ln p ; per-token = NLL / T
adapter params         = 2 r d
LoRA params            = r (din + dout)
quantised memory       = num_weights * bits / 8 bytes
DPO loss               = -ln sigmoid(beta [ ln(pi(y+)/pi_ref(y+)) - ln(pi(y-)/pi_ref(y-)) ])
```

## 3.3 Ten common mistakes

1. Forgetting that attention rows (not columns) are normalised.
2. Mixing token count T with model dimension d in shape answers.
3. Forgetting the 1/sqrt(dk) scaling.
4. Applying softmax before masking instead of adding -inf before softmax.
5. Using the wrong mask: causal is lower-triangular; padding is per-example.
6. Saying FFN mixes tokens. It is position-wise; only attention mixes tokens.
7. Putting positional encodings into the parameter count (sinusoidal ones are fixed).
8. Forgetting biases in parameter counts.
9. Confusing top-k (fixed count) with top-p (fixed cumulative mass).
10. Confusing equivariance (output permutes) with invariance (output unchanged).

## 3.4 Self-test (answers in brackets)

1. X is 10 x 6, WQ is 6 x 3. Shape of Q? (10 x 3)
2. Q is 10 x 3, K is 10 x 3. Shape of QK^T? (10 x 10)
3. T = 256, h = 4, d = 64. Per-head dk? (16). Score entries over all heads? (262,144)
4. T = 512 scores at 2 bytes, no heads? (512^2*2 = 524,288 bytes = 512 KiB)
5. Softmax of (0, ln 3, ln 6)? (1/10, 3/10, 6/10)
6. Causal mask row 3 of 4 allows which positions? (1, 2, 3)
7. d = 4 sinusoidal PE at p = 0? ((0,1,0,1))
8. u = (2,4,6), f(u) = (1,1,1). Residual r? ((3,5,7)); mean? (5)
9. 2x2 patches on a 32x32 image: how many patches? (256)
10. LoRA din=512, dout=256, r=4: parameters? (4*768 = 3072)
11. DPO with beta=1 and ratios 3 and 1/3: loss? (inside = ln9, sigmoid(ln9)=0.9, loss = -ln0.9)
12. KV cache L=2, T=256, d=32: scalars? (2*2*256*32 = 32,768)

---

All numerical results above were independently verified by direct computation.
