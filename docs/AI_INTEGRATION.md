# AI Integration (OpenRouter)

## Architecture
- Centralized OpenRouter gateway inside `backend/src/modules/ai/`.
- OpenRouter API keys never leave the backend.
- Configurable model IDs stored in `ai_model_configs` + env defaults so models can be switched without mobile app updates.
- Separate adapters for **text** (explanations, summaries, translations) and **image** (background generation for Quote Studio).
- Quote Studio rule: Generate background images via AI, render Hindi/Sanskrit Devanagari text locally on-device using native typography / React Native Skia.

## Profit Protection & Reliability
- AI credit wallet (`ai_credit_wallets`) with atomic deduction only after successful generation.
- Failed requests automatically refund credits.
- Per-user rate limits, daily spending caps, token & USD/INR cost tracking (`ai_usage`, `ai_requests`).
- Only minimum necessary selected PDF text is sent to OpenRouter with user consent.
