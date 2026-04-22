# MeetMind AI — Intelligent Meeting Analysis Platform

## Project Report

---

## 1. Project Overview

**MeetMind AI** is a full-stack AI-powered SaaS (Software as a Service) web application that transforms raw meeting transcripts into structured, actionable intelligence using a **Multi-Agent AI Pipeline**. Instead of manually taking notes during meetings, users simply upload or paste their meeting transcript, and five specialized AI agents work sequentially to produce comprehensive analysis including summaries, speaker profiles, key decisions, and action items.

### Problem Statement

In today's corporate environment:
- Professionals spend **31 hours/month** in unproductive meetings (Atlassian research)
- Meeting notes are often incomplete, biased, or lost entirely
- Action items discussed in meetings frequently go untracked
- There is no standardized way to measure meeting effectiveness

### Solution

MeetMind AI solves these problems by applying **Natural Language Processing (NLP)** through a multi-agent architecture that:
1. Parses and structures raw conversation text
2. Identifies speakers and their roles automatically
3. Generates layered summaries (TL;DR, executive bullets, detailed)
4. Extracts key decisions with rationale and attribution
5. Creates assigned action items with priorities and deadlines

---

## 2. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16 (React 19) | Server-side rendered React framework with App Router |
| **Language** | TypeScript | Type-safe JavaScript for fewer runtime errors |
| **Styling** | Tailwind CSS | Utility-first CSS framework for rapid UI development |
| **Database** | SQLite (via Prisma ORM) | Lightweight relational database for development |
| **ORM** | Prisma 7 | Type-safe database access layer with schema migrations |
| **Authentication** | NextAuth.js | Industry-standard auth with JWT session management |
| **AI/NLP** | OpenAI GPT-4o-mini | Large Language Model for transcript analysis |
| **Password Security** | bcrypt | One-way hashing algorithm for password storage |
| **Icons** | Lucide React | Open-source icon library |
| **Date Handling** | date-fns | Lightweight date formatting utility |

### Why These Technologies?

- **Next.js** was chosen for its hybrid rendering (static + server-side), built-in API routes (eliminating the need for a separate backend server), and excellent developer experience.
- **TypeScript** ensures type safety across the entire codebase, catching errors at compile time rather than runtime.
- **Prisma ORM** provides type-safe database queries that are auto-generated from the schema, preventing SQL injection and query errors.
- **SQLite** was chosen for zero-configuration development — no database installation required. The architecture supports easy migration to PostgreSQL for production.
- **OpenAI GPT-4o-mini** offers the best cost-to-quality ratio for NLP tasks, with a fallback to mock data for demo/offline usage.

---

## 3. System Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │  Login/   │ │Dashboard │ │  Upload  │ │  Meeting Results │   │
│  │  Signup   │ │   Home   │ │   Page   │ │  (5 Tab Views)   │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘   │
└──────────────────────┬──────────────────────────────────────────┘
                       │ HTTP/HTTPS Requests
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    SERVER (Next.js API Routes)                   │
│  ┌──────────────┐ ┌───────────────┐ ┌────────────────────────┐  │
│  │ Auth Routes  │ │Meeting Routes │ │ Processing Route       │  │
│  │ /api/auth/*  │ │/api/meetings/*│ │ /api/meetings/process  │  │
│  └──────────────┘ └───────────────┘ └──────────┬─────────────┘  │
│                                                 │                │
│                                    ┌────────────▼────────────┐  │
│                                    │  Multi-Agent Pipeline   │  │
│                                    │  ┌──────────────────┐   │  │
│                                    │  │ Agent 1: Parser   │   │  │
│                                    │  │ Agent 2: Profiler │   │  │
│                                    │  │ Agent 3: Summary  │   │  │
│                                    │  │ Agent 4: Decisions│   │  │
│                                    │  │ Agent 5: Actions  │   │  │
│                                    │  └──────────────────┘   │  │
│                                    └─────────────────────────┘  │
└──────────────────────┬──────────────────────────────────────────┘
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
┌──────────────────┐    ┌──────────────────┐
│    SQLite DB     │    │  OpenAI API      │
│   (Prisma ORM)  │    │  (GPT-4o-mini)   │
└──────────────────┘    └──────────────────┘
```

### 3.2 Multi-Agent AI Pipeline (Core NLP Component)

The heart of MeetMind AI is a **5-agent sequential pipeline** where each agent is a specialized prompt sent to the OpenAI API. Each agent processes the transcript and produces structured JSON output:

```
Raw Transcript
      │
      ▼
┌─────────────────────┐
│ Agent 1:            │   Cleans raw text, identifies speaker turns,
│ Transcript Parser   │   adds timestamps, structures the dialogue
│                     │   Output: Structured transcript array
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Agent 2:            │   Analyzes each speaker's contributions,
│ Speaker Profiler    │   infers their role (Decision Maker, Tech Lead, etc.),
│                     │   identifies topics they own, calculates speaking time %
│                     │   Output: Speaker profile array
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Agent 3:            │   Generates three layers of summary:
│ Summarizer          │   - TL;DR (one sentence)
│                     │   - Executive bullets (3-5 key points)
│                     │   - Full detailed summary (paragraph form)
│                     │   Also classifies meeting type and generates tags
│                     │   Output: Summary object
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Agent 4:            │   Identifies explicit decisions made during the meeting,
│ Decision Extractor  │   attributes who made each decision, extracts the
│                     │   rationale behind it, and timestamps when it occurred
│                     │   Output: Decisions array
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Agent 5:            │   Extracts actionable tasks from the conversation,
│ Action Item         │   assigns them to the appropriate person,
│ Assigner            │   sets priority (high/medium/low),
│                     │   infers due dates, adds context
│                     │   Output: Action items array
└─────────┴───────────┘
          │
          ▼
    Final Result
    (stored in DB)
```

#### Why Multi-Agent Architecture?

Using multiple specialized agents instead of a single prompt provides:

1. **Higher accuracy** — Each agent focuses on one task, avoiding the confusion that occurs when a single prompt tries to do everything
2. **Better structured output** — Each agent produces a specific JSON schema
3. **Debuggability** — If speaker profiling is wrong but summaries are good, we know exactly which agent to fix
4. **Modularity** — Agents can be upgraded independently

#### How Each Agent Works (Code Example)

Each agent is implemented as an OpenAI API call with a specialized system prompt:

```typescript
// Example: Agent 3 - Summarizer
const summaryResponse = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [
    {
      role: 'system',
      content: `You are a meeting summarizer. Analyze the transcript and produce:
        1. A one-sentence TL;DR
        2. 3-5 executive bullet points
        3. A detailed paragraph summary
        4. Meeting type classification
        5. Relevant topic tags
        Return as JSON.`
    },
    {
      role: 'user',
      content: transcript
    }
  ],
  response_format: { type: 'json_object' }
});
```

#### Demo Mode (No API Key Required)

The system includes a **mock data generator** (`lib/agents/mock-data.ts`) that produces realistic results without calling OpenAI. This allows:
- Demonstrating the full UI without incurring API costs
- Testing the application offline
- Running automated tests

---

## 4. Database Schema

The application uses a relational database with 8 interconnected tables:

```
┌──────────────┐       ┌──────────────────┐
│    User      │───┐   │    Meeting       │
│──────────────│   │   │──────────────────│
│ id           │   └──>│ userId (FK)      │
│ name         │       │ title            │
│ email        │       │ rawTranscript    │
│ passwordHash │       │ type             │
│ role         │       │ status           │
│ teamSize     │       │ duration         │
│ useCase      │       │ efficiencyScore  │
│ createdAt    │       │ shareToken       │
└──────────────┘       │ isPublic         │
                       └────────┬─────────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                  │
              ▼                 ▼                  ▼
    ┌─────────────────┐ ┌──────────────┐ ┌────────────────┐
    │ MeetingSummary  │ │   Speaker    │ │   Decision     │
    │─────────────────│ │──────────────│ │────────────────│
    │ tldr            │ │ name         │ │ decision       │
    │ executiveBullets│ │ inferredRole │ │ madeBy         │
    │ fullSummary     │ │ topicsOwned  │ │ rationale      │
    │ meetingType     │ │ speakingTime │ │ timestamp      │
    │ tags            │ └──────────────┘ └────────────────┘
    └─────────────────┘
                                │
                                ▼
                      ┌────────────────┐
                      │  ActionItem    │
                      │────────────────│
                      │ task           │
                      │ assignedTo     │
                      │ dueDate        │
                      │ priority       │
                      │ status         │
                      │ context        │
                      └────────────────┘
```

### Why This Schema?

- **One-to-Many relationships**: One User → Many Meetings, One Meeting → Many Speakers/Decisions/ActionItems
- **One-to-One relationship**: One Meeting → One MeetingSummary
- **Normalization**: Data is properly normalized to avoid redundancy
- **Audit fields**: `createdAt`/`updatedAt` on all tables for tracking

---

## 5. Authentication & Security

### 5.1 Authentication Flow

```
User enters email + password
        │
        ▼
  ┌─────────────┐     ┌──────────────┐
  │  Signup API  │────>│  bcrypt.hash │──> Store hashed password in DB
  └─────────────┘     └──────────────┘
        │
        ▼
  ┌─────────────┐     ┌───────────────┐
  │  Login API   │────>│ bcrypt.compare│──> Verify password
  └─────────────┘     └───────────────┘
        │
        ▼ (if valid)
  ┌─────────────┐
  │  JWT Token  │──> Stored in HTTP-only cookie
  │  Generated  │    Contains: userId, email, role
  └─────────────┘
```

### 5.2 Security Measures

| Measure | Implementation |
|---------|---------------|
| **Password Hashing** | bcrypt with salt rounds (one-way hash, cannot be reversed) |
| **Session Management** | JWT tokens with expiration, stored in HTTP-only cookies |
| **API Protection** | All API routes check for valid session before processing |
| **Input Validation** | Zod schema validation on all inputs |
| **CSRF Protection** | Built-in NextAuth CSRF tokens |

---

## 6. Application Features & Pages

### 6.1 Pages Overview

| # | Page | Route | Description |
|---|------|-------|-------------|
| 1 | **Login** | `/login` | Email/password authentication with split-screen layout |
| 2 | **Signup** | `/signup` | Multi-step registration with onboarding (name, use case, team size) |
| 3 | **Dashboard** | `/dashboard` | Metric cards, recent meetings table, quick actions |
| 4 | **Upload Meeting** | `/dashboard/upload` | Drag-drop file upload, paste textarea, template loading, AI processing animation |
| 5 | **Meeting Results** | `/dashboard/meetings/[id]` | 5-tabbed results view (Summary, Speakers, Decisions, Actions, Transcript) |
| 6 | **My Meetings** | `/dashboard/meetings` | Grid view of all processed meetings |
| 7 | **Shared With Me** | `/dashboard/shared` | Meetings shared by teammates |
| 8 | **Templates** | `/dashboard/templates` | 6 pre-built meeting templates with category filters |
| 9 | **Analytics** | `/dashboard/analytics` | Charts and insights across all meetings |
| 10 | **Settings** | `/dashboard/settings` | Profile, workspace, notifications, API keys |
| 11 | **Billing** | `/dashboard/billing` | Plan comparison (Free/Pro/Team) |
| 12 | **Shared View** | `/shared/[token]` | Public read-only meeting results |

### 6.2 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/auth/signup` | Register new user |
| `POST` | `/api/auth/[...nextauth]` | Handle login/logout/session |
| `GET` | `/api/meetings` | List user's meetings |
| `POST` | `/api/meetings/process` | Run AI pipeline on transcript |
| `GET` | `/api/meetings/[id]` | Get meeting details + all related data |
| `DELETE` | `/api/meetings/[id]` | Delete a meeting |
| `PUT` | `/api/meetings/[id]/action-items` | Update action item status |
| `POST` | `/api/meetings/[id]/share` | Generate shareable link |
| `GET` | `/api/shared/[token]` | Get publicly shared meeting |

### 6.3 Key Features

#### Meeting Results — 5 Tabbed Views

1. **Summary Tab**: TL;DR card with gradient background, numbered executive bullets, expandable detailed summary, auto-generated topic tags
2. **Speakers Tab**: Speaker cards with avatar, inferred role, animated speaking-time progress bars, topic ownership pills
3. **Decisions Tab**: Vertical timeline layout with decision cards, maker attribution badges, expandable rationale sections, timestamp markers
4. **Action Items Tab**: Dual view — Kanban board (To Do / In Progress / Done columns) or Table view. Includes status updates, priority badges, CSV export, Notion/Jira integration placeholders
5. **Transcript Tab**: Full transcript with color-coded speaker names (each speaker gets a unique color), full-text search functionality

#### Meeting Templates

6 pre-built templates, each with a realistic sample transcript:
- **Daily Standup** (Engineering) — blockers, progress, plans
- **Sprint Review** (Engineering) — demos, velocity, feedback
- **Sales Call** (Sales) — objections, pricing, next steps
- **1-on-1 Meeting** (HR) — career growth, feedback
- **Board Meeting** (General) — financials, strategy, resolutions
- **Brainstorming** (General) — ideation, voting, top picks

#### Analytics Dashboard

Built with pure CSS (no chart library dependencies):
- **Bar charts**: Meetings per week, most active speakers, decision velocity
- **Donut chart**: Action item completion percentage with SVG animation
- **Metric cards**: Total meetings, decisions made, average score, active speakers

---

## 7. NLP Concepts Used

| Concept | Application in MeetMind AI |
|---------|---------------------------|
| **Named Entity Recognition** | Identifying speaker names from transcript text |
| **Text Classification** | Classifying meeting type (standup, sales call, board meeting, etc.) |
| **Summarization** | Generating TL;DR, executive bullets, and detailed summaries |
| **Information Extraction** | Pulling out decisions, action items, and deadlines |
| **Role Inference** | Determining speaker roles (Decision Maker, Tech Lead, etc.) |
| **Topic Modeling** | Identifying topics owned by each speaker |
| **Sentiment/Tone Analysis** | Contributing to meeting efficiency scoring |
| **Keyword Extraction** | Auto-generating tags for each meeting |
| **Coreference Resolution** | Understanding "I'll do it" refers to a specific person |
| **Temporal Expression Extraction** | Parsing "by Friday", "next week", "end of Q2" into due dates |

---

## 8. Project Structure

```
meetmind-ai/
├── app/                          # Next.js App Router (pages + API)
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Root redirect to dashboard
│   ├── login/page.tsx            # Login page
│   ├── signup/page.tsx           # Multi-step signup
│   ├── dashboard/
│   │   ├── layout.tsx            # Dashboard layout (sidebar + content)
│   │   ├── page.tsx              # Dashboard home
│   │   ├── upload/page.tsx       # Upload & process meetings
│   │   ├── meetings/
│   │   │   ├── page.tsx          # My Meetings grid
│   │   │   └── [id]/page.tsx     # Meeting results (5 tabs)
│   │   ├── shared/page.tsx       # Shared with me
│   │   ├── templates/page.tsx    # Meeting templates
│   │   ├── analytics/page.tsx    # Analytics charts
│   │   ├── settings/page.tsx     # Settings (4 tabs)
│   │   └── billing/page.tsx      # Billing plans
│   ├── shared/[token]/page.tsx   # Public shared meeting view
│   └── api/                      # Backend API routes
│       ├── auth/
│       │   ├── [...nextauth]/route.ts  # NextAuth handler
│       │   └── signup/route.ts         # User registration
│       ├── meetings/
│       │   ├── route.ts                # List meetings
│       │   ├── process/route.ts        # AI pipeline processing
│       │   └── [id]/
│       │       ├── route.ts            # Get/Delete meeting
│       │       ├── action-items/route.ts  # Update action status
│       │       └── share/route.ts      # Generate share link
│       └── shared/[token]/route.ts     # Public meeting data
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx           # Collapsible sidebar navigation
│   │   └── header.tsx            # Top header with search
│   └── providers/
│       ├── theme-provider.tsx    # Dark/light mode toggle
│       └── providers.tsx         # Combined providers wrapper
├── lib/
│   ├── prisma.ts                 # Database client singleton
│   ├── auth.ts                   # NextAuth configuration
│   ├── utils.ts                  # Utility functions
│   ├── agents/
│   │   ├── types.ts              # TypeScript interfaces for pipeline
│   │   ├── pipeline.ts           # Multi-agent orchestrator
│   │   └── mock-data.ts          # Demo mode data generator
│   └── templates/
│       └── defaults.ts           # Default template configurations
├── prisma/
│   └── schema.prisma             # Database schema definition
├── prisma.config.ts              # Prisma 7 configuration
├── tailwind.config.ts            # Tailwind CSS theme customization
├── .env                          # Environment variables
└── package.json                  # Dependencies and scripts
```

---

## 9. How to Run the Project

### Prerequisites
- **Node.js** v18 or higher
- **npm** (comes with Node.js)

### Steps

```bash
# 1. Navigate to project directory
cd meetmind-ai

# 2. Install dependencies
npm install

# 3. Set up the database
npx prisma db push

# 4. Start the development server
npm run dev
```

The application will be available at **http://localhost:3000**

### Environment Variables (.env)

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY="your-openai-api-key"    # Optional: works without it (demo mode)
```

---

## 10. User Flow

```
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌─────────────┐
│  Signup   │───>│  Login   │───>│  Dashboard   │───>│   Upload    │
│  (email,  │    │  (email, │    │  (metrics,   │    │  (paste or  │
│  password)│    │  password)│   │  meetings)   │    │  drag-drop) │
└──────────┘    └──────────┘    └──────────────┘    └──────┬──────┘
                                                           │
                                                    Click "Process"
                                                           │
                                                           ▼
                                                   ┌──────────────┐
                                                   │  AI Pipeline │
                                                   │  (5 agents   │
                                                   │  animated)   │
                                                   └──────┬───────┘
                                                          │
                                                   Auto-redirect
                                                          │
                                                          ▼
                                                   ┌──────────────┐
                                                   │   Results    │
                                                   │  (5 tabs:    │
                                                   │  Summary,    │
                                                   │  Speakers,   │
                                                   │  Decisions,  │
                                                   │  Actions,    │
                                                   │  Transcript) │
                                                   └──────────────┘
```

---

## 11. Design Decisions & Trade-offs

| Decision | Reasoning |
|----------|-----------|
| **SQLite over PostgreSQL** | Zero setup for development and demonstration. Schema is database-agnostic via Prisma — switching to PostgreSQL requires only changing the adapter. |
| **Sequential agent pipeline over parallel** | Each agent depends on previous agents' output. Sequential ensures data consistency. |
| **GPT-4o-mini over GPT-4o** | 10x cheaper with comparable quality for structured extraction tasks. Suitable for a SaaS product's unit economics. |
| **Mock data fallback** | Allows full demonstration without API costs. Essential for development, testing, and offline demos. |
| **JWT over database sessions** | Stateless authentication scales better. No database query needed to validate each request. |
| **CSS charts over Recharts/D3** | No additional dependencies. Simpler deployment. Adequate for the analytics use case. |
| **Server-side API routes over separate backend** | Next.js API routes co-locate frontend and backend in one codebase, simplifying deployment and reducing latency. |

---

## 12. Future Enhancements

1. **Audio/Video Upload** — Integrate Whisper API for speech-to-text transcription
2. **Real-time Processing** — WebSocket-based live status updates during pipeline execution
3. **Google OAuth** — Social login integration
4. **Team Collaboration** — Multi-user workspaces with role-based access control
5. **Integration APIs** — Export to Notion, Jira, Slack, Google Calendar
6. **PostgreSQL Migration** — For production deployment with connection pooling
7. **Meeting Scheduling** — Calendar integration to auto-record meetings
8. **Custom AI Training** — Fine-tune models on organization-specific terminology

---

## 13. Conclusion

MeetMind AI demonstrates a practical application of Natural Language Processing in a real-world business context. By leveraging a multi-agent AI architecture, the system transforms unstructured meeting conversations into structured, actionable data — reducing manual effort and improving organizational productivity.

The project showcases:
- **Full-stack web development** with modern frameworks (Next.js, React, TypeScript)
- **Applied NLP** using Large Language Models for information extraction
- **Database design** with proper normalization and ORM integration
- **Authentication & security** best practices
- **UI/UX engineering** with responsive design and interactive visualizations
- **Software architecture** principles including modularity, separation of concerns, and graceful degradation

---

*Project developed using Next.js 16, TypeScript, Prisma 7, and OpenAI GPT-4o-mini.*
