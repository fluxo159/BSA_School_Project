import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getTopic } from "@/lib/catalog";
import LearnPanel from "@/components/LearnPanel";
import PracticeWorkspace from "@/components/PracticeWorkspace";
import SubmissionForm from "@/components/SubmissionForm";

export default async function PracticePage({
  params,
}: {
  params: Promise<{ courseCode: string; topicId: string }>;
}) {
  const { courseCode, topicId } = await params;
  const course = getCourse(courseCode);
  const topic = getTopic(courseCode, topicId);

  if (!course || !topic) {
    notFound();
  }

  if (topic.kind !== "practice") {
    return (
      <main className="page">
        <section className="hero">
          <div className="hero-panel">
            <span className="tag">{course.code}</span>
            <h1 className="hero-title">Практика недоступна</h1>
            <p className="hero-subtitle">
              Эта тема относится к теории. Перейди в изучение.
            </p>
            <Link
              href={`/courses/${course.code.toLowerCase()}/topics/${topic.id}/learn`}
              className="cta"
            >
              Изучить тему
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="hero hero-single hero-compact">
        <div className="hero-panel">
          <div className="hero-meta">
            <div className="hero-meta-left">
              <span className="tag">{course.code}</span>
              <span className="hero-mode">Практика</span>
            </div>
            <Link
              href={`/courses/${course.code.toLowerCase()}/topics/${topic.id}`}
              className="cta secondary small hero-back"
            >
              Назад к теме
            </Link>
          </div>
          <h1 className="hero-title">{topic.title}</h1>
          <p className="hero-subtitle">{topic.description}</p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Что нужно сделать</h2>
        <LearnPanel
          courseCode={course.code}
          topic={topic}
          endpoint="/api/practice/guide"
          showNav={false}
        />
      </section>

      <section>
        <h2 className="section-title">Рабочая зона</h2>
        <PracticeWorkspace courseCode={course.code} topic={topic} />
      </section>

      {topic.submissionType !== "none" ? (
        <section>
          <h2 className="section-title">AI-проверка файла</h2>
          <SubmissionForm courseCode={course.code} topic={topic} />
        </section>
      ) : null}
    </main>
  );
}
