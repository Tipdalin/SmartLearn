import type { Note } from "@/types";
import { ago } from "../utils";

export function seedNotes(): Note[] {
  return [
    {
      id: "note_gd",
      workspaceId: "ws_ml",
      title: "Gradient descent intuition",
      content:
        "## Key idea\nWalk downhill on the cost surface by stepping opposite the gradient.\n\n- **α too small** → painfully slow\n- **α too large** → overshoots, may diverge\n- Plot `J(θ)` vs iterations to debug\n\n> Feature scaling makes contours rounder, so GD converges faster.",
      tags: ["optimization", "exam"],
      isFavorite: true,
      sourceIds: ["src_ml_lecture1"],
      createdAt: ago({ days: 30 }),
      updatedAt: ago({ days: 2 }),
    },
    {
      id: "note_logreg",
      workspaceId: "ws_ml",
      title: "Why not MSE for classification?",
      content:
        "MSE + sigmoid = **non-convex** cost → GD can get stuck.\n\nUse cross-entropy instead:\n\n```\nJ = -[y log(h) + (1 - y) log(1 - h)]\n```\n\nIt punishes confident wrong answers hard.",
      tags: ["classification"],
      isFavorite: false,
      sourceIds: ["src_ml_lecture2"],
      createdAt: ago({ days: 20 }),
      updatedAt: ago({ days: 20 }),
    },
    {
      id: "note_metrics",
      workspaceId: "ws_ml",
      title: "Summary: Model Evaluation",
      content:
        "## Summary\n- Accuracy hides failure on imbalanced data\n- **Precision**: how many flagged items are right\n- **Recall**: how many real positives we caught\n- F1 balances both\n- Use k-fold CV for reliable estimates",
      tags: ["metrics", "summary"],
      isFavorite: false,
      sourceIds: ["src_ml_eval"],
      generatedBy: "AI",
      createdAt: ago({ days: 6 }),
      updatedAt: ago({ days: 6 }),
    },
    {
      id: "note_bcnf",
      workspaceId: "ws_db",
      title: "3NF vs BCNF",
      content:
        "| | 3NF | BCNF |\n|---|---|---|\n| Determinant must be superkey | No (if RHS is prime) | **Yes** |\n| Dependency preserving | Always possible | Not always |\n\nRule of thumb: aim for BCNF, fall back to 3NF if you'd lose dependencies.",
      tags: ["normalization", "exam"],
      isFavorite: true,
      sourceIds: ["src_db_normalization"],
      createdAt: ago({ days: 12 }),
      updatedAt: ago({ days: 1 }),
    },
    {
      id: "note_isolation",
      workspaceId: "ws_db",
      title: "Isolation levels table",
      content:
        "- READ UNCOMMITTED: dirty ✗\n- READ COMMITTED: dirty ✓\n- REPEATABLE READ: + non-repeatable ✓\n- SERIALIZABLE: + phantom ✓",
      tags: ["transactions"],
      isFavorite: false,
      sourceIds: ["src_db_transactions"],
      createdAt: ago({ days: 5 }),
      updatedAt: ago({ days: 5 }),
    },
    {
      id: "note_k8s",
      workspaceId: "ws_k8s",
      title: "Rolling update knobs",
      content: "`maxSurge`: extra pods allowed during update.\n\n`maxUnavailable`: pods that may be down.\n\nRollback: `kubectl rollout undo deployment/web`.",
      tags: ["deployments"],
      isFavorite: false,
      sourceIds: ["src_k8s_docs"],
      createdAt: ago({ days: 8 }),
      updatedAt: ago({ days: 4 }),
    },
  ];
}
