# `src/components/common/` — Shared UI Primitives (Owner: **F1**)

> The app deliberately uses **no external component library** (`RULES.md` §1.3).
> All screens across F1 and F4 import shared UI controls from here using
> granular imports (no barrel file). Additions or changes to this shared surface
> go through a short PR.

## Rules

- **Tokens only**: all colors reference `frontend/global.css` semantic tokens;
  light and dark themes switch automatically via `prefers-color-scheme`.
- **Accessible by default**: native `<button>` / `<input>` elements, explicit
  `<label htmlFor>`, visible `focus-visible` outlines, and keyboard support.
- **No domain copy or chess UI**: keep primitives generic.

## Primitives

### `Button` — `@/components/common/button`

- **Props**:
  - `variant?: "primary" | "secondary" | "danger"` (default `"primary"`)
  - `loading?: boolean` (renders spinner, sets `aria-busy`, disables presses)
  - `disabled?: boolean`
  - `type?: "button" | "submit" | "reset"` (default `"button"`)
  - Standard `<button>` HTML attributes (`onClick`, `className`, `aria-label`, etc.)

### `Input` — `@/components/common/input`

- **Props**:
  - `label: string`
  - `hint?: string`
  - `error?: string` (sets `aria-invalid` and renders an `alert` message)
  - `id?: string` (auto-generated with `useId()` when omitted)
  - Standard `<input>` HTML attributes (`value`, `onChange`, `maxLength`, `placeholder`, etc.)

### `Card` — `@/components/common/card`

- **Props**:
  - `children` + standard `<div>` HTML attributes (`className`, etc.)
- Server-safe surface container (`bg-surface`, `border-border`, `rounded-xl`, `p-6`).

### `Dialog` — `@/components/common/dialog`

- **Props**:
  - `open: boolean`
  - `onClose: () => void`
  - `title: string`
  - `description?: string`
  - `className?: string`
  - `children?: ReactNode`
- Traps `Tab` / `Shift+Tab` focus inside the modal, closes on `Escape` or
  backdrop click, and restores focus to the trigger element on close.

### `Toast` — `@/components/common/toast`

- **Props**:
  - `open: boolean`
  - `message: string`
  - `variant?: "info" | "success" | "error"` (default `"info"`)
  - `durationMs?: number` (default `3500`; pass `0` to disable auto-dismiss)
  - `onDismiss: () => void`
  - `className?: string`
- Announces updates via `role="status"` / `aria-live="polite"` (`role="alert"` /
  `aria-live="assertive"` for `"error"`) and includes a keyboard-operable
  dismiss button.
