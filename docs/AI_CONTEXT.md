# AI Agent Context — AdofOS

> Read this FIRST before editing any file. This saves tokens and prevents mistakes.

## Project: AdofOS (Company Brain)
- **Framework**: Next.js 16 App Router (Server Components default)
- **DB**: Supabase (PostgreSQL + pgvector + RLS)
- **AI**: NVIDIA NIM API (40 req/min, Llama 3.3 70B)
- **State**: Zustand stores
- **Styling**: Vanilla CSS with custom properties (NO Tailwind)

## Multi-Tenant Rule
Every DB table has `company_id`. Every query MUST filter by it.
Two companies: `adoflabs` and `adofmedia`. Never mix data.

## File Map (What's Where)

### `/src/lib/` — Shared Logic (NO UI)
| File | Purpose | Exports |
|------|---------|---------|
| `supabase/client.ts` | Browser Supabase client | `createClient()` |
| `supabase/server.ts` | Server Supabase client | `createServerClient()` |
| `supabase/types.ts` | Generated DB types | `Database`, table types |
| `ai/nim-client.ts` | NIM API wrapper | `nimChat()`, `nimEmbed()` |
| `ai/agent.ts` | Agent loop orchestrator | `runAgent()` |
| `ai/tools.ts` | Function calling definitions | `TOOLS`, `executeTool()` |
| `ai/memory.ts` | Memory search/store | `searchMemory()`, `storeMemory()` |
| `ai/rate-limiter.ts` | Token bucket (40/min) | `rateLimiter` |
| `ai/prompts.ts` | System prompt loader | `getSystemPrompt()` |

### `/src/app/(dashboard)/` — Dashboard Pages
Each page is a Server Component that fetches data, passes to client children.

### `/src/components/` — UI Components
| Directory | Contains |
|-----------|----------|
| `ui/` | Button, Input, Card, Modal, Badge, Select |
| `layout/` | Sidebar, Header, CompanySwitcher |
| `chat/` | ChatSidebar, MessageBubble, ToolResult |
| `crm/` | LeadCard, Pipeline, LeadForm |
| `projects/` | TaskBoard, TaskCard, ProgressBar |
| `marketing/` | AtomCard, ChannelChart |
| `finance/` | InvoiceRow, RevenueChart |
| `assets/` | AssetGrid, FileUpload |

### `/src/stores/` — Zustand State
| Store | State |
|-------|-------|
| `company-store.ts` | `activeCompanyId`, `companies[]` |
| `chat-store.ts` | `messages[]`, `sessions[]`, `isLoading` |
| `ui-store.ts` | `sidebarOpen`, `chatOpen`, `theme` |

## Edit Rules for AI Agents
1. **NEVER replace an entire file** — use surgical line-level edits
2. **NEVER add dependencies** without checking package.json first
3. **Follow existing patterns** — look at similar files before writing new ones
4. **Server Components by default** — only add 'use client' when interactivity needed
5. **Every component gets its own .css file** — no inline styles, no Tailwind
6. **TypeScript strict** — no `any`, no `@ts-ignore`
7. **Imports**: Use `@/*` alias for all src/ imports

## CSS Pattern
```css
/* component-name.css */
.componentName { /* camelCase class names */ }
.componentName__element { /* BEM-like for children */ }
.componentName--modifier { /* BEM-like for variants */ }
```

## Data Flow
```
User Action → Server Component/Action → Supabase (with RLS) → Return data
AI Chat → API Route → Rate Limiter → NIM API → Tool Execution → Response
```
