# UTE Intelligence Flow Diagrams

Below are the architectural diagrams detailing how the `Analyse` and `Chat` modes interact with the Google Gemini AI Agent and Supabase data sources.

## Analyse Mode Flow
The Analyse mode is responsible for parsing raw text or documents, extracting structured project requirements, and subsequently querying Supabase to find matching talent profiles via Gemini.

```mermaid
sequenceDiagram
    participant User
    participant Frontend as App.tsx (Frontend)
    participant API as routes.ts (Backend)
    participant Gemini as Gemini AI Agent
    participant Supabase as Supabase (Database)

    User->>Frontend: Enter text/upload file & click "Send" (Analyse mode)
    Frontend->>API: POST /api/match/analyze { content }
    API->>Gemini: Prompt: Extract requirements, skills, timelines
    Gemini-->>API: JSON Structured Data (Title, Skills, Tags)
    API-->>Frontend: Return Extracted Specs
    
    Note over Frontend: UI transitions to Match Engine mode
    
    Frontend->>API: POST /api/match/evaluate { projectDescription, requiredSkills }
    API->>Supabase: GET Employees Database
    Supabase-->>API: Return pool of Employee Profiles
    API->>Gemini: Prompt: Cross-reference Project Specs vs Employees
    Gemini-->>API: Ranked Match Results & Justifications
    API-->>Frontend: Return Top Candidates
    Frontend-->>User: Display Shortlisted Candidates UI
```

## Chat Mode Flow
The Chat mode is a direct conversational interface that leverages contextual data but acts primarily as a direct conduit to the Gemini AI Agent without invoking full database queries.

```mermaid
sequenceDiagram
    participant User
    participant Frontend as App.tsx (Frontend)
    participant API as routes.ts (Backend)
    participant Gemini as Gemini AI Agent

    User->>Frontend: Type query & click "Send" (Chat mode)
    Note over Frontend: Injects current Project Specs as context (if available)
    Frontend->>API: POST /api/gemini/chat { message, context }
    API->>Gemini: Prompt: Act as UTE Advisor, respond to message using context
    Gemini-->>API: Generative Text Response
    API-->>Frontend: Return Markdown Response
    Frontend-->>User: Render Message in ChatWidget UI
```
