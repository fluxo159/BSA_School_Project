import Link from "next/link";
import { courseCatalog } from "@/lib/catalog";

export default function Home() {
  return (
    <main className="page">
      <section className="hero">
        <div className="hero-panel">
          <h1 className="hero-title">BSA Practice Lab</h1>
          <p className="hero-subtitle">
            Платформа для тренировки заданий School 21 (BSA). Выбирай блок,
            практикуйся по темам, сдавай работы и получай объяснимую проверку.
          </p>
          <div className="badges">
            <span className="badge">PTP-проверка</span>
            <span className="badge">AI-ревью для таблиц и текстов</span>
            <span className="badge">Фокус на дедлайнах</span>
          </div>
        </div>
        <div className="hero-card">
          <h3>Как это работает</h3>
          <p>
            Выбираешь блок (BSA00-BSA07), внутри берешь тему, загружаешь файл.
            AI проверяет структуру и дает рекомендации. Диаграммы уходят на P2P.
          </p>
          <p className="accent">Твоя база практики растет вместе с портфолио.</p>
        </div>
      </section>

      <section>
        <h2 className="section-title">Учебные блоки</h2>
        <div className="grid">
          {courseCatalog.map((course, index) => (
            <Link
              key={course.code}
              href={`/courses/${course.code.toLowerCase()}`}
              className="card"
              style={{ "--delay": `${index * 70}ms` } as React.CSSProperties}
            >
              <span className="tag">{course.code}</span>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <span className="cta secondary">Открыть темы</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
