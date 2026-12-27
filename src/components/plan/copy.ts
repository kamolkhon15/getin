import type { StageId, Text } from "@/lib/plan";
import type { Area } from "@/lib/coach";

const T = (ru: string, en: string, uz: string): Text => ({ ru, en, uz });

export const STAGE: Record<StageId, { name: Text; goals: Text[] }> = {
  base: { name: T("Фундамент", "Foundation", "Poydevor"), goals: [T("Понять, какая сфера твоя", "Find out which field is yours", "Qaysi soha seniki ekanini bilish"), T("Оценки и английский без провалов", "Steady grades and English", "Baho va ingliz tilida uzilishsiz"), T("Первый маленький проект", "A first small project", "Birinchi kichik loyiha")] },
  profile: { name: T("Сильная сторона", "Your strength", "Kuchli tomon"), goals: [T("Проект, которым пользуются люди", "A project people use", "Odamlar foydalanadigan loyiha"), T("Участие в конкурсе", "Entering a contest", "Tanlovda qatnashish"), T("Глубина в своей сфере", "Depth in your field", "Oʻz sohangda chuqurlik")] },
  results: { name: T("Результаты", "Results", "Natijalar"), goals: [T("Подготовка к экзаменам без перегруза", "Exam prep without overload", "Ortiqcha yuklamasiz imtihonga tayyorgarlik"), T("Проект и конкурс с цифрами", "Project and contest with numbers", "Raqamli loyiha va tanlov"), T("Список вузов проверен", "University list checked", "Universitetlar roʻyxati tekshirilgan")] },
  apply: { name: T("Заявка", "Application", "Ariza"), goals: [T("Эссе от идеи до финала", "Essays from idea to final", "Gʻoyadan yakuniygacha esselar"), T("Рекомендации и документы", "Recommendations and documents", "Tavsiyanoma va hujjatlar"), T("Все заявки отправлены вовремя", "Every application sent on time", "Barcha arizalar vaqtida yuborilgan")] },
  wait: { name: T("Ответы вузов", "Decisions", "Universitetlar javobi"), goals: [T("Собеседования и стипендии", "Interviews and scholarships", "Suhbat va stipendiyalar"), T("Не уронить оценки", "Keep your grades up", "Bahoni tushirmaslik"), T("Сравнить предложения", "Compare offers", "Takliflarni solishtirish")] },
  move: { name: T("Переезд", "Moving", "Koʻchish"), goals: [T("Виза и жильё", "Visa and housing", "Viza va turar joy"), T("Итоговый аттестат", "Final certificate", "Yakuniy attestat"), T("Подготовка к первому курсу", "Getting ready for year one", "Birinchi kursga tayyorgarlik")] },
};

export const AREA_COLOR: Record<Area, string> = {
  sat: "bg-pink", english: "bg-pink", admission: "bg-pink", language: "bg-pink",
  project: "bg-lilac", activities: "bg-lilac", subject: "bg-mint", grades: "bg-warn", review: "bg-warn",
  essays: "bg-hot", recs: "bg-hot", interview: "bg-hot", unis: "bg-hot", docs: "bg-hot", apply: "bg-hot", event: "bg-mint", custom: "bg-ink",
};

export const GROUPS: { id: string; name: Text; color: string; areas: Area[] }[] = [
  { id: "exams", name: T("Экзамены и языки", "Exams and languages", "Imtihon va tillar"), color: "bg-pink", areas: ["sat", "english", "admission", "language"] },
  { id: "project", name: T("Проект и конкурсы", "Project and contests", "Loyiha va tanlovlar"), color: "bg-lilac", areas: ["project", "activities"] },
  { id: "field", name: T("Своя сфера", "Your field", "Oʻz sohang"), color: "bg-mint", areas: ["subject"] },
  { id: "school", name: T("Школа и итоги недели", "School and weekly review", "Maktab va hafta yakuni"), color: "bg-warn", areas: ["grades", "review"] },
  { id: "apply", name: T("Эссе и заявка", "Essays and application", "Esse va ariza"), color: "bg-hot", areas: ["essays", "recs", "interview", "unis", "docs", "apply"] },
];
