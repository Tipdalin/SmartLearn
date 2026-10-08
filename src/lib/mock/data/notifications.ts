import type { AppNotification } from "@/types";
import { ago } from "../utils";

export function seedNotifications(): AppNotification[] {
  return [
    {
      id: "ntf_1",
      kind: "CLASSROOM_ACTIVITY",
      title: "New quiz assigned",
      body: "Dr. Jihoon Lee assigned “Quiz: Classification” in AI Fundamentals — due in 2 days.",
      href: "/classroom/cls_ai101",
      read: false,
      createdAt: ago({ minutes: 25 }),
    },
    {
      id: "ntf_2",
      kind: "SOURCE_FAILED",
      title: "Source failed to process",
      body: "“Office Hours Recording — Week 4” could not be transcribed.",
      href: "/workspace/ws_ml/sources",
      read: false,
      createdAt: ago({ days: 2 }),
    },
    {
      id: "ntf_3",
      kind: "GENERATION_COMPLETE",
      title: "Study guide ready",
      body: "Your study guide for Regression & Classification is ready.",
      href: "/workspace/ws_ml/summaries",
      read: false,
      createdAt: ago({ days: 3 }),
    },
    {
      id: "ntf_4",
      kind: "CLASSROOM_MATERIAL",
      title: "New material uploaded",
      body: "“Lab handout” v3 was uploaded to Logistic Regression.",
      href: "/classroom/cls_ai101",
      read: true,
      createdAt: ago({ days: 5 }),
    },
    {
      id: "ntf_5",
      kind: "SOURCE_READY",
      title: "Source ready",
      body: "“Transactions and ACID — Article” is ready to chat with.",
      href: "/workspace/ws_db/sources/src_db_transactions",
      read: true,
      createdAt: ago({ days: 6 }),
    },
  ];
}
