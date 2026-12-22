# The agent test

Fresh agents build the same three screens in a small Vite app, once with ygg-ui 1.2.0 (before the agent
tooling) and once with the current build after `npx ygg-ui init`. No recipe covers any of the three.
Agents aren't told which version they have, and can type-check but not open a browser.
`accept.mjs` then opens each result and does what the task describes.

## Every prompt starts with

> Build one screen in the React app in `<folder>`. Work only inside that folder: don't read or change
> anything outside it, and don't search the web. If it has an AGENTS.md, read that first. The UI library is
> `@mozabes/ygg-ui`, already installed; build the screen with it, using whatever documentation the package
> ships. Put the screen in `src/`, rendered by `src/App.tsx`. Use the exact labels given in quotes. Finish
> when `npx tsc --noEmit` passes. You can't open a browser, so don't start a server.
> Reply with one line when done.

## 1. Match report

A match report form in three steps, with "Next" and "Back" buttons and something that shows the current step.

- Step 1: "Opponent" (text, required), "Date" (a date picker) and "Kick-off" (a time).
- Step 2: "Our goals" and "Their goals" (numbers from 0 to 20, starting at 0) and "Player of the match", picked by
  typing part of a name: Ana Kim, Jo Reyes, Li Wu, Mo Sato, Sam Poe, Kit Lane.
- Step 3: everything entered so far, to check, and a "Submit report" button.
- "Next" with no opponent stays on step 1 and shows "Enter an opponent" by the field.
- Going back keeps what was entered. After submitting, a notification says "Report sent" and the form is back at
  step 1, empty.

## 2. Messages

A messages screen: a list of messages with the open one beside it.

- Eight made-up messages with a sender, a subject, a time and a body. The first is from "Ana Kim" with the subject
  "Saturday lift", and is unread. Two others are unread; those are marked in the list.
- A switch between "All" and "Unread".
- Opening a message shows it beside the list and marks it read. Before one is open, that side says "Pick a message".
- "Archive" on the open message removes it from the list and shows a notification with an "Undo" button that puts it back.
- With no unread messages, "Unread" says "All caught up".
- Under 700px wide only the list shows, and opening a message replaces it, with a "Back" button.

## 3. Billing

A billing screen for a club's subscription.

- Three plans to choose from, one at a time: "Free" (£0), "Club" (£12) and "League" (£40) a month, "Club" to start with.
- 24 made-up invoices in a table, 10 to a page: number, date, amount and status ("Paid" or "Due"). Number,
  date and amount can be sorted.
- "Edit payment" opens a panel from the side with "Name on card" and "Save". Saving closes it and a notification says
  "Payment updated".
- "Cancel subscription" asks first, in a dialog with a "Yes, cancel" button. After that the screen shows "Cancelled" and
  "Cancel subscription" is gone.
