export type EvaluationMode = "ai" | "peer" | "none";
export type SubmissionType =
  | "docx"
  | "xlsx"
  | "pdf"
  | "image"
  | "svg"
  | "ods"
  | "none";
export type TopicKind = "theory" | "practice";

export type TopicRubric = {
  expectedColumns?: string[];
  focusPoints?: string[];
};

export type Topic = {
  id: string;
  title: string;
  description: string;
  submissionType: SubmissionType;
  evaluationMode: EvaluationMode;
  kind: TopicKind;
  rubric?: TopicRubric;
};

export type Course = {
  code: string;
  title: string;
  description: string;
  topics: Topic[];
};

export const courseCatalog: Course[] = [
  {
    code: "BSA00",
    title: "Декомпозиция",
    description: "База про роли, жизненный цикл, декомпозицию и правила.",
    topics: [
      {
        id: "bsa00-theory-lifecycle",
        title: "Жизненный цикл разработки ИТ-систем",
        description: "Что такое жизненный цикл и какие этапы в нем бывают.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-roles",
        title: "Роли в команде",
        description: "Кто участвует в разработке и за что отвечает.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-info-sources",
        title: "Выявление источников информации",
        description: "Как находить и фиксировать источники требований.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-glossary",
        title: "Глоссарий (единые термины)",
        description: "Зачем нужен глоссарий и как его поддерживать.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-decomposition",
        title: "Что такое декомпозиция",
        description: "Понятие декомпозиции и когда она нужна.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-decomposition-types",
        title: "Виды декомпозиции",
        description: "Основные виды декомпозиции и их различия.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-theory-decomposition-rules",
        title: "Правила декомпозиции",
        description: "Набор правил, чтобы декомпозиция была качественной.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "theory",
      },
      {
        id: "bsa00-ex00-workspace",
        title: "Exercise 00 - Создание пространства",
        description:
          "Подготовь структуру репозитория для задач барбершопа и доставки.",
        submissionType: "none",
        evaluationMode: "none",
        kind: "practice",
      },
      {
        id: "bsa00-ex01-info-sources",
        title: "Exercise 01 — Источники информации",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          focusPoints: [
            "Разнообразие источников",
            "Полнота и актуальность",
            "Четкие формулировки",
          ],
        },
      },
      {
        id: "bsa00-ex02-glossary",
        title: "Exercise 02 — Глоссарий",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: ["ТЕРМИН", "ИСТОЧНИК", "ДАТА ДОБАВЛЕНИЯ"],
        },
      },
      {
        id: "bsa00-ex03-decomposition-concepts",
        title: "Exercise 03 — Основы декомпозиции",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa00-ex04-decomposition-types",
        title: "Exercise 04 — Виды декомпозиции (завтрак)",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa00-ex05-decomposition-types-2",
        title: "Exercise 05 — Декомпозиция курьеров",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa00-ex06-decomposition-rules",
        title: "Exercise 06 — Декомпозиция твоего дня",
        description: "Что нужно сделать: (заполни позже).",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
    ],
  },
  {
    code: "BSA01",
    title: "Стейкхолдеры",
    description: "Выявление заинтересованных сторон и их потребностей.",
    topics: [
      {
        id: "bsa01-ex00-stakeholders",
        title: "Выявление заинтересованных сторон",
        description: "Составь перечень стейкхолдеров и ролей в системе.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Идентификатор",
            "Заинтересованная сторона",
            "Орг-я или физ.лицо",
            "Роль в системе",
            "Тип заинтересованности",
            "уровень контактности с системой",
            "Дата добавления",
          ],
        },
      },
      {
        id: "bsa01-ex01-onion",
        title: "Луковичная диаграмма стейкхолдеров",
        description: "Построй onion-diagram по кейсу.",
        submissionType: "pdf",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa01-ex02-needs",
        title: "Интересы, потребности, проблемы",
        description: "Определи интересы, потребности и проблемы стейкхолдеров.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Идентификатор",
            "Заинтересованная сторона",
            "Интересы",
            "Потребности",
            "Проблемы",
          ],
        },
      },
      {
        id: "bsa01-ex03-glossary",
        title: "Глоссарий",
        description: "Заполни глоссарий по кейсу.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: ["ТЕРМИН", "ИСТОЧНИК", "ДАТА ДОБАВЛЕНИЯ"],
        },
      },
    ],
  },
  {
    code: "BSA02",
    title: "Требования",
    description: "AS IS, контекст, TO BE и проверка потоков данных.",
    topics: [
      {
        id: "bsa02-ex00-asis",
        title: "Роли и их действия AS IS",
        description: "Опиши текущие роли и действия в документе.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa02-ex01-context",
        title: "Контекстная диаграмма",
        description: "Построй контекстную диаграмму системы.",
        submissionType: "svg",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa02-ex02-tobe",
        title: "Решение проблем стейкхолдеров",
        description: "Сформируй TO BE таблицу с решениями проблем.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Идентификатор",
            "Стейкхолдер",
            "Действие",
            "as_is_через_систему",
            "as_is_вручную",
            "Проблемы",
            "to_be_в_системе",
            "to_be_вручную",
            "Решение_проблемы",
          ],
        },
      },
      {
        id: "bsa02-ex03-streams",
        title: "Потоки данных",
        description: "Проверь входные/выходные потоки данных.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Наименование потока",
            "Источник (Откуда)",
            "Приемник (Куда)",
            "Тип потока",
            "Примечания",
          ],
        },
      },
      {
        id: "bsa02-ex04-stakeholders",
        title: "Актуализация стейкхолдеров",
        description: "Обнови перечень стейкхолдеров после анализа AS IS.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Идентификатор",
            "Заинтересованная сторона",
            "Орг-я или физ.лицо",
            "Роль в системе",
            "Тип заинтересованности",
            "уровень контактности с системой",
            "Дата добавления",
          ],
        },
      },
      {
        id: "bsa02-ex04-needs",
        title: "Актуализация потребностей",
        description: "Обнови интересы, потребности и проблемы стейкхолдеров.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Идентификатор",
            "Заинтересованная сторона",
            "Интересы",
            "Потребности",
            "Проблемы (Актуализированные, основанные на AS IS)",
          ],
        },
      },
      {
        id: "bsa02-ex04-glossary",
        title: "Актуализация глоссария",
        description: "Обнови глоссарий с учетом новых артефактов.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: ["ТЕРМИН", "Определение", "ДАТА ДОБАВЛЕНИЯ"],
        },
      },
    ],
  },
  {
    code: "BSA03",
    title: "Как собирать требования",
    description: "Техники фасилитации и оформления видения.",
    topics: [
      {
        id: "bsa03-ex00-rolegame",
        title: "Ролевая игра",
        description: "Сценарий интервью и фиксация требований.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa03-ex01-brainstorm",
        title: "Мозговой штурм",
        description: "Список идей и группировка по темам.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa03-ex02-seminar",
        title: "Семинар",
        description: "Конспект семинара и ключевые решения.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa03-ex03-vision",
        title: "Видение",
        description: "Документ видения продукта и целей.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
    ],
  },
  {
    code: "BSA04",
    title: "Домены и данные",
    description: "Сущности, CRUD, словарь данных и модели.",
    topics: [
      {
        id: "bsa04-ex00-entities",
        title: "Выявление сущностей",
        description: "Составь список сущностей и их ключевых атрибутов.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "№",
            "Название сущности",
            "Назначение",
            "Основные (ключевые) атрибуты",
          ],
        },
      },
      {
        id: "bsa04-ex01-crud",
        title: "CRUD матрица",
        description: "Проверь сущности по CRUD.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: ["Сущности", "CREATE", "READ", "UPDATE", "DELETE"],
        },
      },
      {
        id: "bsa04-ex02-dictionary",
        title: "Словарь данных",
        description: "Сформируй словарь данных по сущностям.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "Сущность",
            "Мнемоника",
            "Описание",
            "Тип данных",
            "Обязательность",
          ],
        },
      },
      {
        id: "bsa04-ex03-model",
        title: "Логическая модель данных",
        description: "Построй логическую модель данных.",
        submissionType: "image",
        evaluationMode: "peer",
        kind: "practice",
      },
    ],
  },
  {
    code: "BSA05",
    title: "Диаграммы",
    description: "DFD, Swimlane, State diagram, таблицы состояний.",
    topics: [
      {
        id: "bsa05-ex00-dfd",
        title: "DFD уровень 0",
        description: "Построй диаграмму потоков данных.",
        submissionType: "image",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa05-ex01-swimlane",
        title: "Swimlane диаграмма",
        description: "Построй диаграмму плавательных дорожек.",
        submissionType: "image",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa05-ex02-swimlane-plus",
        title: "Дополнение Swimlane диаграммы",
        description: "Добавь детали и роли в Swimlane.",
        submissionType: "image",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa05-ex03-state",
        title: "Диаграмма состояний",
        description: "Сформируй диаграмму состояний.",
        submissionType: "image",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa05-ex04-state-table",
        title: "Таблица состояний",
        description: "Составь таблицу состояний системы.",
        submissionType: "ods",
        evaluationMode: "peer",
        kind: "practice",
      },
    ],
  },
  {
    code: "BSA06",
    title: "BPMN",
    description: "Выделение БП, обсуждение, описание и BPMN диаграммы.",
    topics: [
      {
        id: "bsa06-ex01-mpr",
        title: "Выделение основных бизнес-процессов",
        description: "Сформируй список БП и их результаты.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
        rubric: {
          expectedColumns: [
            "ID BP",
            "Название BP",
            "Результат (Выход)",
            "Владелец (Роль)",
            "Владелец (ФИО из группы)",
          ],
        },
      },
      {
        id: "bsa06-ex02-discussion",
        title: "Обсуждение бизнес-процессов",
        description: "Задокументируй обсуждение БП.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa06-ex03-description",
        title: "Описание бизнес-процессов",
        description: "Опиши основные бизнес-процессы.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa06-ex04-bpmn",
        title: "Разработка BPMN диаграмм",
        description: "Построй BPMN диаграммы процессов.",
        submissionType: "pdf",
        evaluationMode: "peer",
        kind: "practice",
      },
      {
        id: "bsa06-ex05-revision",
        title: "Ревизия диаграмм",
        description: "Проведи ревизию BPMN диаграмм.",
        submissionType: "xlsx",
        evaluationMode: "ai",
        kind: "practice",
      },
    ],
  },
  {
    code: "BSA07",
    title: "User Stories",
    description: "Формирование и согласование пользовательских историй.",
    topics: [
      {
        id: "bsa07-ex00-us-manager",
        title: "User stories для менеджера",
        description: "Опиши пользовательские истории для роли менеджера.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa07-ex01-us-client-master",
        title: "User stories для клиента и мастера",
        description: "Опиши истории для клиента и мастера.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
      {
        id: "bsa07-ex02-us-coordination",
        title: "Согласование user stories",
        description: "Согласуй истории с ключевыми ролями.",
        submissionType: "docx",
        evaluationMode: "ai",
        kind: "practice",
      },
    ],
  },
];

export const allTopics: Topic[] = courseCatalog.flatMap((course) => course.topics);

export const getCourse = (code?: string) => {
  if (!code) return undefined;
  const normalized = code.toLowerCase();
  return courseCatalog.find(
    (course) => course.code.toLowerCase() === normalized
  );
};

export const getTopic = (courseCode?: string, topicId?: string) => {
  if (!courseCode || !topicId) return undefined;
  const course = getCourse(courseCode);
  if (!course) return undefined;
  return course.topics.find((topic) => topic.id === topicId);
};
