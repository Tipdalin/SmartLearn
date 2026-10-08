import type { SourceDetail } from "@/types";
import { ago } from "../utils";

type Seed = Omit<SourceDetail, "createdAt" | "updatedAt"> & { daysAgo: number };

const seeds: Seed[] = [
  /* ---------------- Machine Learning ---------------- */
  {
    id: "src_ml_lecture1",
    workspaceId: "ws_ml",
    title: "Lecture 1 — Linear Regression & Gradient Descent",
    type: "PDF",
    status: "READY",
    tags: ["lecture", "regression"],
    fileName: "ml-lecture-01-linear-regression.pdf",
    sizeBytes: 2_480_000,
    pageCount: 34,
    wordCount: 9_820,
    language: "English",
    daysAgo: 40,
    summary:
      "Introduces supervised learning through linear regression. Defines the hypothesis function, the mean squared error cost, and derives batch and stochastic gradient descent. Closes with the normal equation as a closed-form alternative and discusses when each approach is preferable.",
    topics: ["Supervised learning", "Linear regression", "Optimization"],
    keywords: ["hypothesis", "cost function", "MSE", "learning rate", "gradient descent", "normal equation"],
    concepts: [
      "Minimizing a cost function over parameters",
      "Batch vs. stochastic updates",
      "Effect of learning rate on convergence",
      "Closed-form vs. iterative solutions",
    ],
    definitions: [
      { term: "Hypothesis", definition: "A function h(x) = θᵀx that maps input features to a predicted output." },
      { term: "Cost function", definition: "J(θ) = (1/2m) Σ (h(xᵢ) − yᵢ)², the average squared prediction error over m examples." },
      { term: "Learning rate (α)", definition: "Step size used when updating parameters in the direction of the negative gradient." },
      { term: "Normal equation", definition: "θ = (XᵀX)⁻¹Xᵀy, the closed-form solution that minimizes J(θ) without iteration." },
    ],
    sections: [
      {
        id: "sec_ml1_1",
        heading: "Supervised learning setup",
        locator: "p. 3",
        content:
          "In supervised learning we are given a training set of m examples (x⁽ⁱ⁾, y⁽ⁱ⁾). The goal is to learn a function h : X → Y so that h(x) is a good predictor for the corresponding value of y. When the target is continuous, the problem is called regression.",
      },
      {
        id: "sec_ml1_2",
        heading: "The cost function",
        locator: "p. 7",
        content:
          "We measure the quality of θ with the least-squares cost J(θ) = ½ Σ (h_θ(x⁽ⁱ⁾) − y⁽ⁱ⁾)². Squaring penalizes large errors heavily and gives a convex, differentiable objective with a single global minimum for linear models.",
      },
      {
        id: "sec_ml1_3",
        heading: "Gradient descent",
        locator: "p. 12",
        content:
          "Gradient descent starts with an initial θ and repeatedly performs the update θⱼ := θⱼ − α ∂J/∂θⱼ. If α is too small, convergence is slow; if it is too large, J(θ) may oscillate or diverge. Batch gradient descent uses every example per step, while stochastic gradient descent updates after each example and often reaches a good solution faster on large datasets.",
      },
      {
        id: "sec_ml1_4",
        heading: "The normal equation",
        locator: "p. 21",
        content:
          "Setting the derivatives of J to zero yields θ = (XᵀX)⁻¹Xᵀy. This avoids choosing α and iterating, but computing the inverse costs roughly O(n³) in the number of features, so it becomes impractical when n is very large.",
      },
    ],
  },
  {
    id: "src_ml_lecture2",
    workspaceId: "ws_ml",
    title: "Lecture 2 — Logistic Regression & Classification",
    type: "PPTX",
    status: "READY",
    tags: ["lecture", "classification"],
    fileName: "ml-lecture-02-logistic-regression.pptx",
    sizeBytes: 5_120_000,
    pageCount: 41,
    wordCount: 4_310,
    language: "English",
    daysAgo: 33,
    summary:
      "Covers binary classification with logistic regression: the sigmoid function, decision boundaries, the cross-entropy loss, and regularization to prevent overfitting. Ends with multi-class extension via one-vs-rest and softmax.",
    topics: ["Classification", "Logistic regression", "Regularization"],
    keywords: ["sigmoid", "decision boundary", "cross-entropy", "overfitting", "L2 regularization", "softmax"],
    concepts: [
      "Mapping scores to probabilities with the sigmoid",
      "Why squared error is a poor loss for classification",
      "Bias–variance trade-off and regularization",
    ],
    definitions: [
      { term: "Sigmoid", definition: "g(z) = 1 / (1 + e⁻ᶻ), squashes any real number into the range (0, 1)." },
      { term: "Decision boundary", definition: "The surface where h(x) = 0.5, separating predicted classes." },
      { term: "Overfitting", definition: "When a model fits training noise and generalizes poorly to unseen data." },
    ],
    sections: [
      {
        id: "sec_ml2_1",
        heading: "The sigmoid function",
        locator: "slide 6",
        content:
          "Logistic regression uses h(x) = g(θᵀx) where g is the sigmoid. The output is interpreted as P(y = 1 | x; θ). Predictions use a threshold, typically 0.5.",
      },
      {
        id: "sec_ml2_2",
        heading: "Cross-entropy loss",
        locator: "slide 14",
        content:
          "Using squared error with the sigmoid produces a non-convex cost. Instead we minimize the log loss −[y log h(x) + (1 − y) log(1 − h(x))], which is convex and heavily penalizes confident wrong predictions.",
      },
      {
        id: "sec_ml2_3",
        heading: "Regularization",
        locator: "slide 27",
        content:
          "Adding λ Σ θⱼ² to the cost shrinks parameters and reduces variance. Larger λ simplifies the model; too large a value causes underfitting.",
      },
    ],
  },
  {
    id: "src_ml_nn_video",
    workspaceId: "ws_ml",
    title: "Neural Networks Explained — 3Blue1Brown",
    type: "YOUTUBE",
    status: "READY",
    tags: ["video", "neural-networks"],
    url: "https://www.youtube.com/watch?v=aircAruvnKk",
    durationSeconds: 1_140,
    wordCount: 3_050,
    language: "English",
    daysAgo: 21,
    summary:
      "A visual introduction to neural networks using handwritten digit recognition. Explains neurons as numbers, layers as transformations, weights and biases, and how activations propagate forward through the network.",
    topics: ["Neural networks", "Deep learning"],
    keywords: ["neuron", "activation", "weights", "bias", "hidden layer", "ReLU"],
    concepts: ["Layers build increasingly abstract features", "Weights and biases are the learned parameters"],
    definitions: [
      { term: "Activation", definition: "The number a neuron holds, computed from a weighted sum of the previous layer plus a bias, passed through a non-linearity." },
      { term: "Hidden layer", definition: "A layer between input and output whose activations are not directly observed." },
    ],
    sections: [
      {
        id: "sec_nn_1",
        heading: "What is a neuron?",
        locator: "02:45",
        content:
          "Think of each neuron as a thing that holds a number between 0 and 1, its activation. The 784 input neurons correspond to the pixels of a 28×28 image.",
      },
      {
        id: "sec_nn_2",
        heading: "Weights, biases and layers",
        locator: "08:10",
        content:
          "Each connection has a weight. A neuron's activation is the weighted sum of the previous layer's activations plus a bias, squished by a function like sigmoid or ReLU. This network has about 13,000 weights and biases to learn.",
      },
    ],
  },
  {
    id: "src_ml_eval",
    workspaceId: "ws_ml",
    title: "Model Evaluation Cheat Sheet",
    type: "MARKDOWN",
    status: "READY",
    tags: ["cheatsheet", "evaluation"],
    fileName: "model-evaluation.md",
    sizeBytes: 18_400,
    wordCount: 1_250,
    language: "English",
    daysAgo: 12,
    summary:
      "Quick reference for evaluation metrics: accuracy, precision, recall, F1, ROC-AUC, and cross-validation strategies, with guidance on choosing metrics for imbalanced datasets.",
    topics: ["Model evaluation", "Metrics"],
    keywords: ["precision", "recall", "F1", "ROC", "AUC", "k-fold"],
    concepts: ["Accuracy is misleading on imbalanced data", "Precision–recall trade-off"],
    definitions: [
      { term: "Precision", definition: "TP / (TP + FP): of the predicted positives, the fraction that are truly positive." },
      { term: "Recall", definition: "TP / (TP + FN): of the actual positives, the fraction the model found." },
      { term: "F1 score", definition: "Harmonic mean of precision and recall." },
    ],
    sections: [
      {
        id: "sec_eval_1",
        heading: "Precision and recall",
        locator: "§2",
        content:
          "On a dataset where 1% of transactions are fraud, predicting 'not fraud' for everything yields 99% accuracy but zero recall. Prefer precision, recall and F1 when classes are imbalanced.",
      },
      {
        id: "sec_eval_2",
        heading: "Cross-validation",
        locator: "§4",
        content:
          "k-fold cross-validation splits data into k parts, trains on k−1 and validates on the remaining fold, rotating k times. It gives a more reliable estimate than a single train/test split.",
      },
    ],
  },
  {
    id: "src_ml_dataset",
    workspaceId: "ws_ml",
    title: "Housing Prices Dataset",
    type: "CSV",
    status: "PROCESSING",
    progress: 64,
    tags: ["dataset"],
    fileName: "housing.csv",
    sizeBytes: 1_320_000,
    daysAgo: 0,
    summary: "",
    topics: [],
    keywords: [],
    concepts: [],
    definitions: [],
    sections: [],
  },
  {
    id: "src_ml_audio",
    workspaceId: "ws_ml",
    title: "Office Hours Recording — Week 4",
    type: "AUDIO",
    status: "FAILED",
    errorMessage: "Audio could not be transcribed. The file may be corrupted or use an unsupported codec.",
    tags: ["office-hours"],
    fileName: "office-hours-w4.m4a",
    sizeBytes: 38_200_000,
    daysAgo: 2,
    summary: "",
    topics: [],
    keywords: [],
    concepts: [],
    definitions: [],
    sections: [],
  },

  /* ---------------- Database Systems ---------------- */
  {
    id: "src_db_normalization",
    workspaceId: "ws_db",
    title: "Normalization: 1NF to BCNF",
    type: "PDF",
    status: "READY",
    tags: ["lecture", "normalization"],
    fileName: "db-normalization.pdf",
    sizeBytes: 1_860_000,
    pageCount: 22,
    wordCount: 6_400,
    language: "English",
    daysAgo: 20,
    summary:
      "Explains functional dependencies and the normal forms 1NF, 2NF, 3NF and BCNF, with decomposition examples that remove update, insertion and deletion anomalies while preserving lossless joins.",
    topics: ["Normalization", "Functional dependencies", "Schema design"],
    keywords: ["1NF", "2NF", "3NF", "BCNF", "functional dependency", "anomaly", "lossless join"],
    concepts: ["Anomalies arise from redundancy", "Decomposition must be lossless"],
    definitions: [
      { term: "Functional dependency", definition: "X → Y means any two tuples that agree on X must also agree on Y." },
      { term: "BCNF", definition: "A relation is in BCNF if for every non-trivial FD X → Y, X is a superkey." },
      { term: "3NF", definition: "Every non-key attribute depends on the key, the whole key, and nothing but the key." },
    ],
    sections: [
      {
        id: "sec_db1_1",
        heading: "Update anomalies",
        locator: "p. 4",
        content:
          "Storing a student's advisor phone number in every enrollment row means changing the phone requires updating many rows; missing one leaves the database inconsistent.",
      },
      {
        id: "sec_db1_2",
        heading: "Third normal form",
        locator: "p. 11",
        content:
          "A relation is in 3NF if, for every FD X → A, either X is a superkey or A is part of some candidate key. 3NF removes transitive dependencies of non-key attributes on the key.",
      },
      {
        id: "sec_db1_3",
        heading: "Boyce–Codd normal form",
        locator: "p. 15",
        content:
          "BCNF is stricter than 3NF: every determinant must be a superkey. Some schemas cannot be decomposed into BCNF while preserving all functional dependencies.",
      },
    ],
  },
  {
    id: "src_db_indexing",
    workspaceId: "ws_db",
    title: "B+ Tree Indexing",
    type: "PPTX",
    status: "READY",
    tags: ["lecture", "indexing"],
    fileName: "btree-indexing.pptx",
    sizeBytes: 3_400_000,
    pageCount: 28,
    wordCount: 2_900,
    language: "English",
    daysAgo: 14,
    summary:
      "Describes B+ tree structure, search, insertion with node splits, and why B+ trees are the default index for range queries in relational databases.",
    topics: ["Indexing", "B+ trees", "Query performance"],
    keywords: ["B+ tree", "fanout", "leaf node", "range query", "clustered index"],
    concepts: ["High fanout keeps trees shallow", "Leaf nodes are linked for range scans"],
    definitions: [
      { term: "Fanout", definition: "The number of child pointers per internal node; higher fanout means fewer levels." },
      { term: "Clustered index", definition: "An index whose order matches the physical order of rows on disk." },
    ],
    sections: [
      {
        id: "sec_db2_1",
        heading: "Structure",
        locator: "slide 5",
        content:
          "All values live in the leaf nodes, which are linked in a list. Internal nodes only guide the search. With a fanout of 200, three levels index eight million keys.",
      },
    ],
  },
  {
    id: "src_db_transactions",
    workspaceId: "ws_db",
    title: "Transactions and ACID — Article",
    type: "URL",
    status: "READY",
    tags: ["article", "transactions"],
    url: "https://example.edu/articles/acid-transactions",
    wordCount: 2_100,
    language: "English",
    daysAgo: 6,
    summary:
      "Defines ACID properties and isolation levels (read uncommitted to serializable) with examples of dirty reads, non-repeatable reads and phantom reads.",
    topics: ["Transactions", "Concurrency control"],
    keywords: ["atomicity", "consistency", "isolation", "durability", "phantom read"],
    concepts: ["Isolation levels trade correctness for concurrency"],
    definitions: [
      { term: "Atomicity", definition: "A transaction's operations either all take effect or none do." },
      { term: "Phantom read", definition: "A re-executed query returns new rows inserted by another committed transaction." },
    ],
    sections: [
      {
        id: "sec_db3_1",
        heading: "Isolation levels",
        locator: "§3",
        content:
          "READ COMMITTED prevents dirty reads; REPEATABLE READ also prevents non-repeatable reads; SERIALIZABLE prevents phantoms as well, at the cost of throughput.",
      },
    ],
  },
  {
    id: "src_db_sql",
    workspaceId: "ws_db",
    title: "SQL Joins Practice Sheet",
    type: "XLSX",
    status: "UPLOADING",
    progress: 38,
    tags: ["practice"],
    fileName: "sql-joins-practice.xlsx",
    sizeBytes: 640_000,
    daysAgo: 0,
    summary: "",
    topics: [],
    keywords: [],
    concepts: [],
    definitions: [],
    sections: [],
  },

  /* ---------------- Kubernetes ---------------- */
  {
    id: "src_k8s_docs",
    workspaceId: "ws_k8s",
    title: "Kubernetes Concepts — Pods & Deployments",
    type: "URL",
    status: "READY",
    tags: ["docs"],
    url: "https://kubernetes.io/docs/concepts/workloads/",
    wordCount: 5_200,
    language: "English",
    daysAgo: 25,
    summary:
      "Official documentation on workloads: Pods as the smallest deployable unit, ReplicaSets for desired replica counts, and Deployments for declarative rolling updates and rollbacks.",
    topics: ["Workloads", "Pods", "Deployments"],
    keywords: ["pod", "ReplicaSet", "Deployment", "rolling update", "rollback"],
    concepts: ["Declarative desired state", "Controllers reconcile actual to desired state"],
    definitions: [
      { term: "Pod", definition: "A group of one or more containers sharing network and storage, scheduled together." },
      { term: "Deployment", definition: "A controller that manages ReplicaSets to provide declarative updates for Pods." },
    ],
    sections: [
      {
        id: "sec_k8s_1",
        heading: "Pods",
        locator: "§1",
        content:
          "Pods are ephemeral. You rarely create them directly; instead a controller such as a Deployment creates and replaces them to maintain the desired count.",
      },
      {
        id: "sec_k8s_2",
        heading: "Rolling updates",
        locator: "§4",
        content:
          "Updating a Deployment's pod template creates a new ReplicaSet and scales it up while scaling the old one down, controlled by maxSurge and maxUnavailable.",
      },
    ],
  },
  {
    id: "src_k8s_notes",
    workspaceId: "ws_k8s",
    title: "kubectl Command Reference",
    type: "TXT",
    status: "READY",
    tags: ["reference", "cli"],
    fileName: "kubectl-cheatsheet.txt",
    sizeBytes: 9_200,
    wordCount: 880,
    language: "English",
    daysAgo: 10,
    summary: "Common kubectl commands for inspecting, creating, scaling and debugging resources.",
    topics: ["kubectl", "CLI"],
    keywords: ["kubectl get", "describe", "logs", "exec", "apply", "rollout"],
    concepts: ["Imperative vs. declarative management"],
    definitions: [{ term: "kubectl apply", definition: "Creates or updates resources declaratively from manifest files." }],
    sections: [
      {
        id: "sec_k8s_3",
        heading: "Debugging",
        locator: "line 40",
        content: "kubectl describe pod <name> shows events; kubectl logs <pod> -c <container> --previous shows logs from a crashed container.",
      },
    ],
  },

  /* ---------------- Korean ---------------- */
  {
    id: "src_ko_vocab",
    workspaceId: "ws_korean",
    title: "TOPIK I Core Vocabulary (800 words)",
    type: "PDF",
    status: "READY",
    tags: ["vocabulary", "topik"],
    fileName: "topik1-vocab.pdf",
    sizeBytes: 920_000,
    pageCount: 40,
    wordCount: 4_000,
    language: "Korean / English",
    daysAgo: 60,
    summary: "High-frequency TOPIK I vocabulary grouped by theme: daily life, food, transport, school and weather.",
    topics: ["Vocabulary", "TOPIK I"],
    keywords: ["학교", "음식", "교통", "날씨", "가족"],
    concepts: ["Thematic grouping aids recall"],
    definitions: [
      { term: "학교 (hakgyo)", definition: "School" },
      { term: "날씨 (nalssi)", definition: "Weather" },
    ],
    sections: [
      {
        id: "sec_ko_1",
        heading: "Daily life",
        locator: "p. 2",
        content: "일어나다 — to wake up; 씻다 — to wash; 먹다 — to eat; 자다 — to sleep.",
      },
    ],
  },
  {
    id: "src_ko_listening",
    workspaceId: "ws_korean",
    title: "Listening Practice — Ordering at a Café",
    type: "AUDIO",
    status: "READY",
    tags: ["listening"],
    fileName: "cafe-dialogue.mp3",
    sizeBytes: 4_100_000,
    durationSeconds: 245,
    wordCount: 320,
    language: "Korean",
    daysAgo: 8,
    summary: "A short dialogue ordering drinks at a café, practicing -(으)세요 and counting with native Korean numbers.",
    topics: ["Listening", "Polite requests"],
    keywords: ["주세요", "하나", "두 잔", "아메리카노"],
    concepts: ["Native Korean numbers for counting items"],
    definitions: [{ term: "주세요 (juseyo)", definition: "Please give me — polite request ending." }],
    sections: [
      { id: "sec_ko_2", heading: "Dialogue", locator: "00:15", content: "아메리카노 두 잔 주세요. — Two americanos, please." },
    ],
  },

  /* ---------------- Spring ---------------- */
  {
    id: "src_spring_gateway",
    workspaceId: "ws_spring",
    title: "Spring Cloud Gateway Guide",
    type: "DOCX",
    status: "READY",
    tags: ["guide", "gateway"],
    fileName: "spring-cloud-gateway.docx",
    sizeBytes: 780_000,
    pageCount: 18,
    wordCount: 5_600,
    language: "English",
    daysAgo: 9,
    summary: "Routing, predicates, filters and rate limiting with Spring Cloud Gateway in front of Eureka-registered services.",
    topics: ["API gateway", "Routing"],
    keywords: ["route", "predicate", "filter", "Eureka", "rate limiter"],
    concepts: ["Single entry point for clients", "Cross-cutting concerns at the edge"],
    definitions: [{ term: "Predicate", definition: "A condition on the request (path, header, method) that selects a route." }],
    sections: [
      {
        id: "sec_sp_1",
        heading: "Routes",
        locator: "p. 3",
        content: "A route is defined by an ID, a destination URI, a collection of predicates and a collection of filters. lb://service-name resolves through the discovery client.",
      },
    ],
  },
];

export function seedSources(): SourceDetail[] {
  return seeds.map(({ daysAgo, ...seed }) => {
    const timestamp = ago({ days: daysAgo, hours: daysAgo === 0 ? 1 : 0 });
    return { ...seed, createdAt: timestamp, updatedAt: timestamp };
  });
}
