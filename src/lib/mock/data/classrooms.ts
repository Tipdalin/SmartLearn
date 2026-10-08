import type { ClassroomDetail, ClassroomMember } from "@/types";
import { ago, fromNow } from "../utils";

const me: ClassroomMember = {
  userId: "usr_dara",
  fullName: "Dara Sok",
  email: "dara.sok@example.edu",
  role: "STUDENT",
  joinedAt: ago({ days: 40 }),
};

const students: ClassroomMember[] = [
  { userId: "usr_2", fullName: "Sreyleak Chan", email: "sreyleak.chan@example.edu", role: "STUDENT", joinedAt: ago({ days: 38 }) },
  { userId: "usr_3", fullName: "Vannak Kim", email: "vannak.kim@example.edu", role: "STUDENT", joinedAt: ago({ days: 37 }) },
  { userId: "usr_4", fullName: "Minji Park", email: "minji.park@example.edu", role: "STUDENT", joinedAt: ago({ days: 35 }) },
  { userId: "usr_5", fullName: "Rithy Heng", email: "rithy.heng@example.edu", role: "STUDENT", joinedAt: ago({ days: 30 }) },
  { userId: "usr_6", fullName: "Alex Morgan", email: "alex.morgan@example.edu", role: "STUDENT", joinedAt: ago({ days: 21 }) },
];

export function seedClassrooms(): ClassroomDetail[] {
  return [
    {
      id: "cls_ai101",
      name: "AI Fundamentals — Section A",
      subject: "Artificial Intelligence",
      description: "Weekly lectures and labs on core machine learning algorithms, with AI-generated practice for every lesson.",
      instructorName: "Dr. Jihoon Lee",
      instructorId: "usr_lee",
      memberCount: 6,
      lessonCount: 4,
      inviteCode: "AIF-7K2Q",
      myRole: "STUDENT",
      myProgress: 55,
      createdAt: ago({ days: 42 }),
      updatedAt: ago({ days: 1 }),
      courseTitle: "Introduction to Machine Learning",
      members: [
        { userId: "usr_lee", fullName: "Dr. Jihoon Lee", email: "jihoon.lee@example.edu", role: "INSTRUCTOR", joinedAt: ago({ days: 42 }) },
        me,
        ...students.slice(0, 4),
      ],
      chapters: [
        {
          id: "ch_ai_1",
          classroomId: "cls_ai101",
          title: "Chapter 1 — Supervised Learning",
          order: 1,
          lessons: [
            {
              id: "les_ai_1",
              chapterId: "ch_ai_1",
              title: "Linear Regression",
              description: "Hypothesis, cost function and gradient descent.",
              order: 1,
              notes: "Read pages 1–20 before the lab. Bring questions about the learning rate.",
              materials: [
                { id: "mat_1", lessonId: "les_ai_1", title: "Lecture slides", description: "Week 1 slides", type: "PPTX", tags: ["slides"], topics: ["Regression"], version: 2, fileName: "week1.pptx", createdAt: ago({ days: 40 }), updatedAt: ago({ days: 35 }) },
                { id: "mat_2", lessonId: "les_ai_1", title: "Reading: CS229 notes §1", description: "Required reading", type: "PDF", tags: ["reading"], topics: ["Regression", "Optimization"], version: 1, fileName: "cs229-notes1.pdf", createdAt: ago({ days: 40 }), updatedAt: ago({ days: 40 }) },
                { id: "mat_3", lessonId: "les_ai_1", title: "Gradient descent visualized", description: "Optional video", type: "YOUTUBE", tags: ["video"], topics: ["Optimization"], version: 1, url: "https://www.youtube.com/watch?v=IHZwWFHWa-w", createdAt: ago({ days: 39 }), updatedAt: ago({ days: 39 }) },
              ],
              activities: [
                { id: "act_1", lessonId: "les_ai_1", title: "Quiz: Linear regression", type: "QUIZ", dueAt: ago({ days: 30 }), completed: true },
                { id: "act_2", lessonId: "les_ai_1", title: "Flashcards: Core terms", type: "FLASHCARDS", dueAt: null, completed: true },
              ],
            },
            {
              id: "les_ai_2",
              chapterId: "ch_ai_1",
              title: "Logistic Regression",
              description: "Classification, sigmoid and cross-entropy.",
              order: 2,
              notes: "Lab 2 uses the provided Jupyter notebook.",
              materials: [
                { id: "mat_4", lessonId: "les_ai_2", title: "Lecture slides", description: "Week 2 slides", type: "PPTX", tags: ["slides"], topics: ["Classification"], version: 1, fileName: "week2.pptx", createdAt: ago({ days: 33 }), updatedAt: ago({ days: 33 }) },
                { id: "mat_5", lessonId: "les_ai_2", title: "Lab handout", description: "Instructions for lab 2", type: "DOCX", tags: ["lab"], topics: ["Classification"], version: 3, fileName: "lab2.docx", createdAt: ago({ days: 33 }), updatedAt: ago({ days: 28 }) },
              ],
              activities: [
                { id: "act_3", lessonId: "les_ai_2", title: "Quiz: Classification", type: "QUIZ", dueAt: fromNow({ days: 2 }), completed: false },
                { id: "act_4", lessonId: "les_ai_2", title: "Discuss: When is accuracy misleading?", type: "DISCUSSION", dueAt: fromNow({ days: 5 }), completed: false },
              ],
            },
          ],
        },
        {
          id: "ch_ai_2",
          classroomId: "cls_ai101",
          title: "Chapter 2 — Neural Networks",
          order: 2,
          lessons: [
            {
              id: "les_ai_3",
              chapterId: "ch_ai_2",
              title: "Perceptrons and MLPs",
              description: "From a single neuron to multi-layer networks.",
              order: 1,
              notes: "",
              materials: [
                { id: "mat_6", lessonId: "les_ai_3", title: "Lecture recording", description: "Recorded lecture", type: "VIDEO", tags: ["recording"], topics: ["Neural networks"], version: 1, fileName: "week3.mp4", createdAt: ago({ days: 20 }), updatedAt: ago({ days: 20 }) },
              ],
              activities: [{ id: "act_5", lessonId: "les_ai_3", title: "Reading: Chapter 6", type: "READING", dueAt: fromNow({ days: 7 }), completed: false }],
            },
            {
              id: "les_ai_4",
              chapterId: "ch_ai_2",
              title: "Backpropagation",
              description: "Computing gradients with the chain rule.",
              order: 2,
              notes: "",
              materials: [],
              activities: [],
            },
          ],
        },
      ],
    },
    {
      id: "cls_db_intro",
      name: "Intro to Databases — Lab Section",
      subject: "Databases",
      description: "Lab section for SQL practice, schema design and normalization exercises.",
      instructorName: "Dara Sok",
      instructorId: "usr_dara",
      memberCount: 6,
      lessonCount: 2,
      inviteCode: "DBL-93MX",
      myRole: "INSTRUCTOR",
      myProgress: null,
      createdAt: ago({ days: 25 }),
      updatedAt: ago({ hours: 6 }),
      courseTitle: "Database Systems Lab",
      members: [{ ...me, role: "INSTRUCTOR", joinedAt: ago({ days: 25 }) }, ...students],
      chapters: [
        {
          id: "ch_db_1",
          classroomId: "cls_db_intro",
          title: "Unit 1 — SQL Foundations",
          order: 1,
          lessons: [
            {
              id: "les_db_1",
              chapterId: "ch_db_1",
              title: "SELECT, WHERE and JOIN",
              description: "Querying a single table and combining tables.",
              order: 1,
              notes: "Use the sample university schema.",
              materials: [
                { id: "mat_7", lessonId: "les_db_1", title: "SQL basics slides", description: "", type: "PDF", tags: ["slides"], topics: ["SQL"], version: 1, fileName: "sql-basics.pdf", createdAt: ago({ days: 24 }), updatedAt: ago({ days: 24 }) },
              ],
              activities: [{ id: "act_6", lessonId: "les_db_1", title: "Quiz: Joins", type: "QUIZ", dueAt: fromNow({ days: 3 }), completed: false }],
            },
            {
              id: "les_db_2",
              chapterId: "ch_db_1",
              title: "Normalization Workshop",
              description: "Decompose schemas into 3NF and BCNF.",
              order: 2,
              notes: "",
              materials: [
                { id: "mat_8", lessonId: "les_db_2", title: "Normalization worksheet", description: "", type: "DOCX", tags: ["worksheet"], topics: ["Normalization"], version: 2, fileName: "normalization-ws.docx", createdAt: ago({ days: 10 }), updatedAt: ago({ days: 6 }) },
              ],
              activities: [],
            },
          ],
        },
      ],
    },
    {
      id: "cls_korean",
      name: "Beginner Korean Conversation",
      subject: "Languages",
      description: "Practice everyday Korean conversations with weekly listening tasks.",
      instructorName: "Seo-yeon Choi",
      instructorId: "usr_choi",
      memberCount: 4,
      lessonCount: 1,
      inviteCode: "KOR-2B8D",
      myRole: "STUDENT",
      myProgress: 30,
      createdAt: ago({ days: 60 }),
      updatedAt: ago({ days: 3 }),
      courseTitle: "Korean 101",
      members: [
        { userId: "usr_choi", fullName: "Seo-yeon Choi", email: "seoyeon.choi@example.edu", role: "INSTRUCTOR", joinedAt: ago({ days: 60 }) },
        me,
        ...students.slice(3, 5),
      ],
      chapters: [
        {
          id: "ch_ko_1",
          classroomId: "cls_korean",
          title: "Unit 1 — At the Café",
          order: 1,
          lessons: [
            {
              id: "les_ko_1",
              chapterId: "ch_ko_1",
              title: "Ordering Drinks",
              description: "Polite requests with -주세요.",
              order: 1,
              notes: "Listen twice before reading the transcript.",
              materials: [
                { id: "mat_9", lessonId: "les_ko_1", title: "Café dialogue audio", description: "", type: "AUDIO", tags: ["listening"], topics: ["Polite requests"], version: 1, fileName: "cafe.mp3", createdAt: ago({ days: 55 }), updatedAt: ago({ days: 55 }) },
              ],
              activities: [{ id: "act_7", lessonId: "les_ko_1", title: "Flashcards: Café vocabulary", type: "FLASHCARDS", dueAt: null, completed: false }],
            },
          ],
        },
      ],
    },
  ];
}

/** Classrooms that exist but the user hasn't joined — used by the join flow. */
export function seedJoinableClassrooms(): ClassroomDetail[] {
  return [
    {
      id: "cls_k8s_ws",
      name: "Cloud Native Workshop",
      subject: "DevOps",
      description: "Hands-on Kubernetes workshop: deployments, services, Helm and GitOps.",
      instructorName: "Rachana Ouk",
      instructorId: "usr_ouk",
      memberCount: 18,
      lessonCount: 0,
      inviteCode: "K8S-4WRK",
      myRole: "STUDENT",
      myProgress: 0,
      createdAt: ago({ days: 7 }),
      updatedAt: ago({ days: 7 }),
      courseTitle: "Cloud Native Workshop",
      members: [],
      chapters: [],
    },
  ];
}
