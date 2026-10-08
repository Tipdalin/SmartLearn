import { ArrowRight, BookOpen, Bot, GraduationCap, Layers, ListChecks, Quote, Upload, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const features: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: Upload, title: "Bring any material", description: "PDFs, slides, docs, spreadsheets, web pages, YouTube, audio and video — all in one workspace." },
  { icon: Bot, title: "An AI tutor that cites", description: "Ask questions and get answers grounded in your sources, with citations you can click to verify." },
  { icon: BookOpen, title: "Summaries & study guides", description: "Generate summaries, key concepts, definitions and notes in seconds — then edit and export them." },
  { icon: ListChecks, title: "Quizzes with feedback", description: "Practice with multiple-choice, true/false and short-answer questions that explain every answer." },
  { icon: Layers, title: "Flashcards that adapt", description: "Flip, mark what you know, and focus your review on the cards you keep missing." },
  { icon: GraduationCap, title: "Classrooms", description: "Instructors share structured courses, lessons and activities; students join with a simple code." },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo href="/" />
          <nav aria-label="Account" className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="flex flex-col gap-6">
            <p className="w-fit rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary-soft-foreground">
              {siteConfig.tagline}
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-fg text-balance sm:text-5xl">
              Study smarter with an AI that knows your course.
            </h1>
            <p className="max-w-xl text-lg text-fg-secondary">{siteConfig.description}</p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/register">
                  Create free account <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/dashboard">Explore the demo</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-sm" aria-label="Example AI tutor answer">
            <div className="ml-auto w-fit max-w-[85%] rounded-lg rounded-tr-sm bg-primary px-3.5 py-2.5 text-sm text-primary-foreground">
              Is every BCNF relation also in 3NF?
            </div>
            <div className="mt-4 flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Bot className="size-4" aria-hidden />
              </span>
              <div className="flex flex-col gap-3 text-sm leading-relaxed text-fg">
                <p>
                  Yes. BCNF is <strong>strictly stronger</strong> than 3NF — every determinant must be a superkey
                  <span className="mx-1 rounded-sm bg-primary-soft px-1 text-[11px] font-semibold text-primary-soft-foreground">1</span>. So
                  any BCNF relation satisfies 3NF, but not the other way round.
                </p>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-fg-secondary">
                  <Quote className="size-3" aria-hidden /> Normalization: 1NF to BCNF · p. 15
                </span>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="features" className="border-t border-border bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
            <h2 id="features" className="text-2xl font-semibold tracking-tight text-fg">
              Everything you need to learn — in one place
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <li key={f.title} className="flex flex-col gap-2">
                  <span className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <f.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-base font-semibold text-fg">{f.title}</h3>
                  <p className="text-sm text-fg-muted">{f.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-fg-muted sm:flex-row sm:justify-between sm:px-6">
          <span>{siteConfig.name}</span>
          <span>Built for students and instructors.</span>
        </div>
      </footer>
    </div>
  );
}
