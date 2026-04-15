# Vintage Garden Design System

## Purpose & Context
Community-driven content platform. Dark mode native Reddit-inspired interface for discussing posts, voting, and nested comments with minimal visual distraction. Focus on content hierarchy and voting mechanics.

## Brand Tone
Brutalist minimalism. No decoration. High contrast, professional, familiar to Reddit users. Every element serves information hierarchy or interaction feedback.

## Color Palette

| Token | OKLCH | Hex | Usage |
|-------|-------|-----|-------|
| Background | 0.08 0.01 280 | #030609 | Page background |
| Foreground | 0.93 0.01 280 | #E8E9EA | Primary text |
| Card | 0.12 0.015 280 | #1A1A1B | Post/comment cards |
| Primary (Upvote) | 0.62 0.22 50 | #D07A2F | Upvote buttons, highlights |
| Secondary | 0.24 0.02 280 | #272729 | Inactive elements |
| Muted | 0.22 0.02 280 | #818384 | Secondary text, borders |
| Destructive | 0.55 0.22 25 | #E74C3C | Downvote state |
| Accent | 0.62 0.22 50 | #D07A2F | Karma badges, CTAs |

## Typography

| Layer | Font | Size | Weight | Usage |
|-------|------|------|--------|-------|
| Display | General Sans | 28–32px | 600 | Post titles, section heads |
| Body | General Sans | 14px | 400 | Post body, comments |
| Label | General Sans | 12px | 500 | Metadata, timestamps |
| Mono | Geist Mono | 13px | 400 | Code blocks |

## Structural Zones

| Zone | Background | Border | Treatment |
|------|-----------|--------|-----------|
| Header/Nav | `--card` | `--border` | Visible border-b, flat |
| Post/Comment | `--card` | `--border` | Subtle hover highlight |
| Sidebar | `--background` | `--border` | Border-r, community list |
| Footer | `--background` | `--border` | Border-t, spacious |

## Component Patterns

**Post Card**: Title (font-semibold), metadata (text-xs, muted), vote buttons left-aligned (upvote orange, downvote grey), comment count right-aligned, hover: `bg-muted/40`.

**Vote Buttons**: Circular or pill buttons, 24px height, icon + count, upvoted = `bg-accent/10 text-accent`, downvoted = `bg-destructive/10 text-destructive`, neutral = `text-muted-foreground`.

**Comment Thread**: Indented (border-l-2 with decreasing opacity), collapsible toggle, nested depth via reduced border opacity, reply form at bottom.

**Community Sidebar**: List of communities, `.community-item:hover = bg-muted/60`, `.community-item.active = bg-primary/15 text-primary`, icon + name.

**User Karma**: Badge with `--accent` background (10% opacity), text in accent color, displayed inline next to username.

## Spacing & Rhythm

Vertical rhythm: 16px base unit. Cards: `p-3` (`12px`), sections: `gap-4` (`16px`). Compact layout, high information density. No padding > 24px on main content.

## Motion

`fade-in` (0.3s), `slide-in-up` (0.3s) on new comments. Hover transitions: `duration-150` on vote buttons, cards. No bouncing or playful animations.

## Signature Detail

Orange upvote accent (`#D07A2F`) paired with charcoal background — Reddit native color language. High contrast text ensures readability. Flat, minimal design with semantic color feedback for voting state.

## Constraints

- **No serifs** — General Sans throughout.
- **Dark mode only** — No light mode toggle.
- **Minimal shadows** — `shadow-reddit` (0.12px), no elevation > 2 levels.
- **No gradients** — Solid colors only.
- **High contrast** — AA+ WCAG compliance, L difference ≥ 0.7 between background and foreground.
