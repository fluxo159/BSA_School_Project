import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse, getTopic } from "@/lib/catalog";
import LearnPanel from "@/components/LearnPanel";

export default async function LearnPage({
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

  return (
    <main className="page">
      <section className="hero hero-single hero-compact">
        <div className="hero-panel">
          <div className="hero-meta">
            <div className="hero-meta-left">
              <span className="tag">{course.code}</span>
              <span className="hero-mode">Обучение</span>
            </div>
            <Link
              href={`/courses/${course.code.toLowerCase()}`}
              className="cta secondary small hero-back"
            >
              Назад к темам
            </Link>
          </div>
          <h1 className="hero-title">{topic.title}</h1>
          <p className="hero-subtitle">{topic.description}</p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Обучение</h2>
        <LearnPanel courseCode={course.code} topic={topic} />
      </section>
    </main>
  );
}
