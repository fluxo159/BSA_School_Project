import Link from "next/link";
import { notFound } from "next/navigation";
import { getCourse } from "@/lib/catalog";

const formatType = (type: string) => type.toUpperCase();

export default async function CoursePage({
  params,
}: {
  params: Promise<{ courseCode: string }>;
}) {
  const { courseCode } = await params;
  const course = getCourse(courseCode);

  if (!course) {
    notFound();
  }

  const theoryTopics = course.topics.filter((topic) => topic.kind === "theory");
  const practiceTopics = course.topics.filter(
    (topic) => topic.kind === "practice"
  );

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-panel">
          <span className="tag">{course.code}</span>
          <h1 className="hero-title">{course.title}</h1>
          <p className="hero-subtitle">{course.description}</p>
          <Link href="/" className="cta secondary">
            Назад к блокам
          </Link>
        </div>
        <div className="hero-card">
          <h3>Как двигаться</h3>
          <p>
            Сначала изучи теорию, потом перейди к практике. Для каждой темы есть
            отдельная страница.
          </p>
          <p className="accent">
            Теория: {theoryTopics.length} • Практика: {practiceTopics.length}
          </p>
        </div>
      </section>

      {theoryTopics.length ? (
        <section>
          <h2 className="section-title">Что нужно изучить (теория)</h2>
          <div className="grid">
            {theoryTopics.map((topic, index) => (
              <Link
                key={topic.id}
                href={`/courses/${course.code.toLowerCase()}/topics/${topic.id}/learn`}
                className="card"
                style={{ "--delay": `${index * 60}ms` } as React.CSSProperties}
              >
                <span className="tag">Теория</span>
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
                <span className="badge">Открыть обучение</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {practiceTopics.length ? (
        <section>
          <h2 className="section-title">Что нужно сделать (практика)</h2>
          <div className="grid">
            {practiceTopics.map((topic, index) => (
              <Link
                key={topic.id}
                href={`/courses/${course.code.toLowerCase()}/topics/${topic.id}`}
                className="card"
                style={{ "--delay": `${index * 60}ms` } as React.CSSProperties}
              >
                <span className="tag">
                  {topic.evaluationMode === "ai"
                    ? "AI-проверка"
                    : topic.evaluationMode === "peer"
                    ? "P2P"
                    : "Без сдачи"}
                </span>
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
                <span className="badge">
                  Тип файла: {formatType(topic.submissionType)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
