# Mental Load Manager — Product Document

## Product Vision

The Mental Load Manager is a household task management app designed for busy parents (especially moms) who carry the invisible "mental load" of keeping track of everything that needs to happen in a family. It provides a place to brain-dump all to-dos, then uses AI to intelligently sort, prioritize, and delegate tasks to family members based on due dates, urgency, and age-appropriate capabilities.

The core insight: parents shouldn't have to organize the list *and* do the work. The app takes on the organizing so the user can focus on doing.

---

## Product Requirements

### Core Features

1. **Brain Dump Input** — A fast, frictionless way for the user to dump all tasks/to-dos out of their head into the app (free-text, voice, or quick-add).

2. **AI-Powered Sorting & Prioritization** — An LLM analyzes tasks and prioritizes them based on:
   - Due dates and times
   - Urgency and importance
   - Dependencies between tasks

3. **Smart Task Delegation** — The AI assigns tasks to family members based on:
   - Age-appropriate capabilities (e.g., a 9-year-old can dust; a 15-year-old can handle more complex chores; only adults can drive)
   - Availability and workload balance
   - User-defined household member profiles (name, age, capabilities)

4. **Household Member Profiles** — Users define family members with:
   - Name
   - Age
   - Capabilities/restrictions (e.g., "can drive," "can cook," "can do laundry")

5. **Feedback & Continuous Improvement** — A reinforcement loop where:
   - User can reject or reassign AI suggestions ("No, I didn't want it this way")
   - User can correct priorities ("This is my real priority")
   - The system ingests feedback to improve future sorting and delegation
   - Prompt-based learning that adapts to the family's preferences over time

---

## Specifications

### Technical Stack
- **Frontend:** React (Create React App)
- **Hosting:** Vercel
- **AI/LLM:** LLM API (e.g., OpenAI, Anthropic) for task analysis, prioritization, and delegation
- **Data Storage:** Local storage or lightweight backend (Firebase, Supabase) for task persistence and user preferences

### Data Model

| Entity | Fields |
|--------|--------|
| Task | id, title, description, dueDate, priority (AI-assigned), assignedTo, status, category, createdAt |
| Family Member | id, name, age, capabilities[], restrictions[] |
| Feedback | id, taskId, feedbackType (reassign, reprioritize, other), content, timestamp |
| User Preferences | priorityRules, delegationRules, feedbackHistory (used to refine LLM prompts) |

### AI/LLM Integration

- The LLM receives: task list, family member profiles, user preferences/feedback history
- The LLM returns: prioritized task order, suggested assignments with reasoning
- Feedback is appended to the system prompt context so the model improves over sessions

---

## Metrics of Success

| Metric | Target |
|--------|--------|
| Task input speed | < 10 seconds to add a task (brain dump should feel instant) |
| AI delegation accuracy | > 80% of assignments accepted without override after 2 weeks of use |
| Feedback loop effectiveness | Rejection/override rate decreases over time as the system learns |
| User engagement | Daily active use (at least one brain dump session per day) |
| Task completion rate | > 70% of assigned tasks marked complete by family members |
| Cognitive relief | User reports feeling less mental burden (qualitative, self-reported) |

---

## Desired UI/UX

### Design Principles
- **Fast and frictionless** — Adding tasks should feel like texting, not filling out a form
- **Calm and uncluttered** — Reduce visual noise; the whole point is to reduce mental load, not add to it
- **Clear delegation view** — At a glance, see who is responsible for what
- **Mobile-first** — Most brain dumps happen on-the-go (in the car, at the store, before bed)

### Key Screens

1. **Brain Dump Screen (Home)**
   - Large text input area (or voice input button)
   - "Just type everything" — supports multiple tasks in one entry
   - AI parses and splits into individual tasks automatically

2. **Prioritized Task Board**
   - Tasks sorted by priority (AI-determined)
   - Color-coded by urgency or category
   - Each task shows: title, due date, assigned person
   - Drag-to-reassign or tap to override

3. **Family Dashboard**
   - Each family member has a column or card
   - Shows their assigned tasks for the day/week
   - Progress indicators (completed vs. pending)

4. **Feedback Interface**
   - Simple thumbs up/down or swipe on AI suggestions
   - "Why?" prompt for rejections (optional, helps the AI learn faster)
   - "Actually, this should go to [person]" quick reassign

5. **Settings / Family Profiles**
   - Add/edit family members (name, age, what they can do)
   - Set general rules ("No screen-related tasks for kids on weekdays")
   - Review and adjust AI behavior

### Interaction Flow
```
Brain Dump → AI Sorts & Assigns → User Reviews → Feedback (if needed) → Tasks Distributed
     ↑                                                        |
     └────────────── AI Learns from Feedback ←────────────────┘
```
