import type { Locale } from "./types";

const ERRORS: Record<string, Record<Locale, string>> = {
  bad_email: { ru: "Проверь email.", en: "Check the email.", uz: "Emailni tekshir." },
  weak_password: { ru: "Пароль: минимум 8 символов.", en: "Password: at least 8 characters.", uz: "Parol: kamida 8 ta belgi." },
  terms_required: { ru: "Нужно принять оферту и политику конфиденциальности.", en: "Please accept the terms and privacy policy.", uz: "Ommaviy oferta va maxfiylik siyosatini qabul qilish kerak." },
  email_taken: { ru: "Такой email уже зарегистрирован. Войди.", en: "This email is already registered. Sign in instead.", uz: "Bu email allaqachon roʻyxatdan oʻtgan. Hisobingga kir." },
  bad_credentials: { ru: "Неверный email или пароль. Если входил через Google, нажми кнопку Google.", en: "Wrong email or password. If you used Google before, press the Google button.", uz: "Email yoki parol notoʻgʻri. Oldin Google orqali kirgan boʻlsang, Google tugmasini bos." },
  rate_limited: { ru: "Слишком много попыток. Попробуй завтра или напиши в поддержку.", en: "Too many attempts. Try again tomorrow.", uz: "Urinishlar juda koʻp. Ertaga urinib koʻr." },
  too_large: { ru: "Слишком много данных. Сократи эссе и попробуй ещё раз.", en: "Too much data. Shorten your essays and try again.", uz: "Maʼlumot juda koʻp. Esselarni qisqartirib, qayta urinib koʻr." },
  not_signed_in: { ru: "Сессия закончилась. Войди ещё раз.", en: "Your session ended. Sign in again.", uz: "Sessiya tugadi. Qaytadan kir." },
  bad_link: { ru: "Ссылка устарела. Запроси новую.", en: "This link has expired. Request a new one.", uz: "Havola eskirgan. Yangisini soʻra." },
  wrong_email: { ru: "Это не email твоего аккаунта.", en: "That isn't this account's email.", uz: "Bu hisobingdagi email emas." },
  google_expired: { ru: "Время вышло. Нажми «Войти через Google» ещё раз.", en: "That took too long. Press \"Continue with Google\" again.", uz: "Vaqt tugadi. «Google orqali kirish»ni yana bos." },
  google_error: { ru: "Вход через Google не получился. Попробуй ещё раз или войди по почте.", en: "Google sign-in didn't work. Try again or use your email.", uz: "Google orqali kirib boʻlmadi. Yana urinib koʻr yoki email bilan kir." },
  no_email: { ru: "Восстановление по почте пока не подключено. Нажми «Оставить отзыв» внизу страницы, напиши нам и оставь контакт.", en: "Email recovery isn't available yet. Tap \"Leave feedback\" at the bottom of the page, write to us and leave a contact.", uz: "Pochta orqali tiklash hali ulanmagan. Sahifa pastidagi «Fikr qoldirish»ni bos, bizga yoz va aloqa uchun kontakt qoldir." },
  network: { ru: "Нет связи с сервером. Попробуй ещё раз.", en: "Can't reach the server. Try again.", uz: "Server bilan aloqa yoʻq. Yana urinib koʻr." },
};

const FALLBACK: Record<Locale, string> = { ru: "Что-то пошло не так. Попробуй ещё раз.", en: "Something went wrong. Try again.", uz: "Nimadir notoʻgʻri ketdi. Yana urinib koʻr." };
/** A readable message for an API error code. No code at all means the server didn't answer. */
export const errorText = (code: string | null | undefined, l: Locale) => (code ? ERRORS[code] ?? FALLBACK : ERRORS.network)[l];
