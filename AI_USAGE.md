# AI usage disclosure

Codex was used as a coding assistant during development of TravelPassport. Assistance included reviewing the existing React Native architecture, suggesting and editing TypeScript/Redux Toolkit code, improving UI flows, and helping author tests and project documentation.

Country essentials are retrieved from the configured REST Countries service. Curated Japan attractions and culture notes are linked to the primary tourism and UNESCO sources listed in [`docs/TRAVEL_CONTENT_SOURCES.md`](docs/TRAVEL_CONTENT_SOURCES.md). The curated notes are intentionally limited; unsupported countries display an unavailable message. No generated reviews, ratings, or travel facts are presented as user or API content. Journal ratings and notes are private entries written by the app user and stored locally.

All implementation claims should be checked against the repository’s test and build results and any required manual device demonstration before submission.
