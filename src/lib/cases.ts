export type CaseData = {
  id: string;
  title: string;
  summary: string;
  roles: string[];
  domainFacts: string[];
};

const CASES: CaseData[] = [
  {
    id: "delivery",
    title: "Служба доставки заказов",
    summary:
      "Стартап по доставке для магазинов и кафе. Нужно ускорить обработку заказов, сократить ошибки и дать прозрачный трекинг.",
    roles: [
      "Курьер",
      "Оператор",
      "Диспетчер",
      "Администратор",
      "Бухгалтер",
      "Клиент (магазин)",
    ],
    domainFacts: [
      "Среднее время доставки должно быть до 60 минут",
      "Курьеры видят заказы на карте и получают маршруты",
      "Операторы вводят заказы по шаблону",
      "Нужны отчеты по доставкам и оплатам",
    ],
  },
  {
    id: "barbershop",
    title: "Сеть барбершопов",
    summary:
      "Сеть салонов с записью клиентов. Нужно управлять слотами, услугами мастеров и качеством обслуживания.",
    roles: ["Клиент", "Мастер", "Менеджер", "Администратор", "Бухгалтер"],
    domainFacts: [
      "Клиенты бронируют время и услуги",
      "Слоты могут быть отменены или перенесены",
      "Мастера видят расписание и отзывы",
      "Менеджер контролирует загрузку и выручку",
    ],
  },
];

const courseCaseMap: Record<string, string[]> = {
  BSA00: ["delivery", "barbershop"],
  BSA01: ["delivery"],
  BSA02: ["delivery"],
  BSA03: ["delivery"],
  BSA04: ["barbershop"],
  BSA05: ["delivery", "barbershop"],
  BSA06: ["delivery"],
  BSA07: ["barbershop"],
};

const hashString = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const getCaseForTopic = (
  courseCode: string,
  topicId: string,
  studentName?: string
) => {
  const key = courseCode.toUpperCase();
  const poolIds = courseCaseMap[key] || CASES.map((item) => item.id);
  const pool = CASES.filter((item) => poolIds.includes(item.id));
  const seed = `${key}:${topicId}:${studentName || "anon"}`;
  const index = hashString(seed) % pool.length;
  return pool[index];
};
