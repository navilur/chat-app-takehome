# PulseChat Implementation & Thought Process Write-Up

## 1. Architectural & Library Choices
- **Next.js (App Router) & React 18**: Built with a single, highly-performant Next.js 14 stack for seamless server/client boundary separation and unified routing across the landing page (`/`), application (`/app`), and documentation (`/api-docs`).
- **Tailwind CSS & Lucide Icons**: Chosen for lightweight, component-scoped styling and responsive layout rendering without heavy runtime UI library overhead.
- **Optimistic UI Updates**: Message sending uses optimistic updates to make rendering feel instant, rendering local state immediately before network confirmation.
- **Custom Smart Auto-Scroll Hook**: Implemented threshold calculations via `scrollTop` and `scrollHeight`. If the user scrolls up past 150px, auto-scroll locks off to preserve reading state; otherwise, it automatically scrolls to new incoming messages.

## 2. Creative Landing Page Design Philosophy (Part 2)
- **Dark Spectrum Aesthetic**: Designed with a high-contrast dark gradient theme (`slate-950` to `indigo-950`) to emphasize a modern, production-grade SaaS product interface.
- **Visual Hierarchy & CTA Flow**: Provides clear value-driven calls-to-action leading directly into the live `/app` experience and standard `/api-docs`.

## 3. AI Usage Disclosure
- **Tool Used**: ChatGPT / Claude for boilerplate layout scaffolding and quick TypeScript interface definitions.
- **Refinement**: Manually refactored state management, error state fallbacks, and scroll position mechanics to ensure zero UI jumps during high-frequency message streams.

## 4. Edge Cases & API Observations
- **API Endpoint Behavior**: Handled dynamic backend cold-starts on Render by integrating instant local state fallbacks to keep UI responsive.