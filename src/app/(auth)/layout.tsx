import { BookOpen, Quote, Sparkles } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col px-4 py-6 sm:px-8">
        <Logo href="/" />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary-950 p-10 text-white lg:flex" aria-hidden>
        <div className="flex items-center gap-2 text-sm text-primary-200">
          <Sparkles className="size-4" /> AI-powered learning assistant
        </div>
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-primary-200">You asked</p>
            <p className="mt-1 font-medium">When should I use gradient descent instead of the normal equation?</p>
            <div className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-primary-100">
              Use gradient descent when you have many features — inverting XᵀX costs roughly O(n³)
              <span className="mx-1 rounded-sm bg-primary-500/40 px-1 text-xs font-semibold">1</span>.
            </div>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-1 text-xs text-primary-100">
              <BookOpen className="size-3.5" /> Lecture 1 — Linear Regression · p. 21
            </div>
          </div>
          <blockquote className="flex gap-3 text-lg leading-relaxed font-medium text-balance">
            <Quote className="size-6 shrink-0 text-primary-300" />
            Turn every lecture, article and video into a study partner that actually knows your course.
          </blockquote>
        </div>
        <p className="text-xs text-primary-300">Summaries · Quizzes · Flashcards · Classrooms</p>
      </aside>
    </div>
  );
}
