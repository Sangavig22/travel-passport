# AI usage disclosure

Codex was used as a coding assistant during development of TravelPassport. Assistance included reviewing the existing React Native architecture, suggesting and editing TypeScript/Redux Toolkit code, improving UI flows, and helping author tests and project documentation.

Country essentials are retrieved from the configured REST Countries service. Curated Japan attractions and culture notes are linked to the primary tourism and UNESCO sources listed in [`docs/TRAVEL_CONTENT_SOURCES.md`](docs/TRAVEL_CONTENT_SOURCES.md). The curated notes are intentionally limited; unsupported countries display an unavailable message. No generated reviews, ratings, or travel facts are presented as user or API content. Journal ratings and notes are private entries written by the app user and stored locally.

All implementation claims should be checked against the repository’s test and build results and any required manual device demonstration before submission.

## Specific assistance and corrections

Codex helped apply shared theme tokens across the app and prepare the responsive authentication layout. During theme work, a first style adapter returned proxy objects directly as React Native styles; the Samsung app raised a JavaScript `TypeError` about a non-configurable property. The adapter was corrected to return plain style objects and resolve their colors at access time. A later physical dark-mode screenshot exposed low contrast caused by styles being initialized from whichever theme was active at module load. Static styles were made to start from a stable palette before applying the active semantic colors, and the result was inspected on the Samsung.

After a device interaction showed that the Android keyboard crowded the authentication form, Codex also helped hide the decorative hero and footer while typing and set the Android keyboard-avoiding view to height behavior. This keeps the focused fields and sign-in action available in the reduced viewport.

No standalone ChatGPT browser/code-generation session is known for this checkout; the AI coding tool used in this work was Codex. AI-generated changes and claims still require human review and the reported automated/device checks.
