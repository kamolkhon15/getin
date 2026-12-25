# Модель «похоже на текст ИИ»

1. `pip install scikit-learn pandas pyarrow`
2. Скачать в `data/` с Hugging Face: `browndw/human-ai-parallel-corpus-2` (файлы `h2_hape2-text_*.parquet`), `dropslop/ai-tells-student-essays` (`ai_essays.csv` как `drop_ai.csv`), `author-ai-text-detect/human-ai-text-detector_final-generation` (`topic_writing_user/test.parquet` как `tw.parquet`), `ramensoft/daigt_v3` (`v3.csv`), `chillies/ielts-writing-task2-essays` (`ielts.parquet`), `WxWx/ChatGPT-Detector-Bias` (`liang.json`), `Atharva1244/college_essays` (`coll.csv`), `textsightai/ai-text-detection-benchmark-2026` (`ts_*.jsonl`).
3. `python prep.py`, потом `python cv.py` (честная проверка) и `python train.py` (пишет `src/lib/essay-ai-model.json`).

Токены в `prep.py` и `src/lib/essayDetect.ts` должны совпадать.
