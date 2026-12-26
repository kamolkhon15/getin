# Детектор «похоже на текст ИИ»

Две модели: слова и пары слов (`src/lib/essay-ai-model*.json`, браузер) и небольшая нейросеть MiniLM (`src/server/essay-ai/model.onnx`, наш сервер).

1. `pip install scikit-learn pandas pyarrow torch transformers onnx onnxruntime`
2. Скачать в `data/` (имена файлов видны в `build.py`):

| Набор | Лицензия | Зачем |
|---|---|---|
| PERSUADE 2.0 | CC BY 4.0 | школьные эссе людей |
| `chillies/ielts-writing-task2-essays` | CC BY 4.0 | эссе на неродном английском |
| `WxWx/ChatGPT-Detector-Bias` | MIT | настоящие эссе для поступления и TOEFL, версии от GPT |
| `browndw/human-ai-parallel-corpus-2` | MIT | блоги, книги, новости и их версии от ИИ |
| Ghostbuster | CC BY 3.0 | студенческие эссе |
| `webis/tldr-17` | CC BY 4.0 | личные истории людей |
| LLMTrace | Apache-2.0 | английские и русские тексты, десятки моделей |
| `dropslop/ai-tells-student-essays` | CC BY 4.0 | эссе моделей конца 2026 года |
| latkes stories (Opus 5.5, GPT-5.5, Qwen 3.8), Sonnet 4.6 stories, Gemini stories | CC BY 4.0, Apache-2.0, MIT | истории от новых моделей |
| `wasitaigeneratedcom/ai-detector-benchmark-2026-09` | своя у каждого текста | только проверка, в обучение не брать |

`Atharva1244/college_essays` не использовать: часть «настоящих» эссе там похожа на ответы ChatGPT, лицензия не указана.

3. `build.py`, `base.py`, проверка `cv_words.py` и `cv_net.py`, итог `final_words.py` и `final_net.py`.

Очистка текста в `build.py` и токены в `text.py` должны совпадать с `src/lib/essayDetect.ts`.
