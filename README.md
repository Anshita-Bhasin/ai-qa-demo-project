# AI QA Demo Project

Use this project for a live training session on:

- Continue + Ollama in VS Code
- Playwright automation generation and review
- WebdriverIO automation generation and review
- Claude Connectors style Slack-to-Jira-to-regression workflow

## Demo Story

A shopper applies promo code `SAVE20` during checkout. The discount should appear and the user should continue to payment.

Intentional bug:

- In a mobile-size viewport, applying `SAVE20` makes the payment step go blank.
- This supports the Claude Connectors demo: Slack bug thread -> Jira-ready report -> missing regression test.

## Setup

```bash
npm install
npx playwright install
```

## Run App

```bash
npm start
```

Open:

```text
http://localhost:4173
```

## Run Playwright

```bash
npm run test:playwright
```

## Run WebdriverIO

```bash
npm run test:wdio
```

## Suggested VS Code Tabs

Open these before the session:

- `docs/user-story-checkout-promo.md`
- `docs/sample-slack-bug-thread.md`
- `playwright/tests/weak-checkout-test.spec.ts`
- `playwright/tests/checkout-promo.spec.ts`
- `webdriverio/test/specs/checkout-promo.e2e.js`
- `prompts/playwright-generate.txt`
- `prompts/claude-connectors-triage.txt`

## Training Flow

1. Show the user story.
2. Ask Continue + Ollama to generate or improve a Playwright test.
3. Ask Continue + Ollama to review the weak test.
4. Compare WebdriverIO approach.
5. Use the Slack thread sample to demonstrate Claude Connectors style triage.
6. Connect the triage output back to a missing regression test.

