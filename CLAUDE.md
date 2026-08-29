# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A live-training demo project for QA/AI workflows, not a production app. It pairs a tiny vanilla-JS checkout page with Playwright and WebdriverIO test suites, plus a set of prompt templates used to demonstrate AI-assisted test generation/review and Slack-to-Jira bug triage.

Demo themes: Continue + Ollama in VS Code, Playwright/WebdriverIO test generation and review, and a Claude Connectors style Slack-to-Jira-to-regression workflow.

## Commands

```bash
npm install
npx playwright install       # first-time browser install for Playwright

npm start                    # serves app/ at http://localhost:4173
npm run test:playwright      # runs Playwright suite (auto-starts the server)
npm run test:playwright:headed
npm run test:wdio            # runs WebdriverIO suite (spawns/kills its own server via wdio.conf.js)
```

Run a single Playwright test:
```bash
npx playwright test -c playwright.config.ts playwright/tests/checkout-promo.spec.ts -g "keeps payment step visible"
```

Run a single WebdriverIO spec: edit the `specs` glob in [wdio.conf.js](wdio.conf.js) or pass `--spec`:
```bash
npx wdio run wdio.conf.js --spec webdriverio/test/specs/checkout-promo.e2e.js
```

There is no lint/build/typecheck script configured.

## Architecture

**The app under test** ([app/index.html](app/index.html), [app/script.js](app/script.js)) is a single static checkout page — no framework, no build step, served directly via `http-server`. All interactive elements use `data-testid` attributes, which both test suites rely on as stable locators.

**Intentional bug** (the centerpiece of the demo, see [README.md](README.md)): applying promo code `SAVE20` at a mobile viewport width (`window.innerWidth <= 720`, see [app/script.js](app/script.js)) causes the payment step to render blank after clicking "Continue to payment". This only reproduces on mobile viewports — desktop is unaffected. Neither existing Playwright nor WebdriverIO suite currently exercises a mobile viewport against this flow, so the regression gap is itself part of the training exercise (see `docs/sample-slack-bug-thread.md` and the missing-regression-test theme).

**Two parallel test stacks** cover the same checkout-promo user story independently — don't assume changes need mirroring between them unless asked:
- Playwright: [playwright/tests/](playwright/tests/) — `checkout-promo.spec.ts` is the "good" reference example (test-ID locators, no hard waits); `weak-checkout-test.spec.ts` is a deliberately weak example (generic `input`/`button` locators, `waitForTimeout`) used to demonstrate AI-assisted test review.
- WebdriverIO: [webdriverio/test/](webdriverio/test/) — uses a page-object pattern (`test/pageobjects/checkout.page.js`); `wdio.conf.js` manages its own `http-server` lifecycle via `onPrepare`/`onComplete` rather than Playwright's built-in `webServer` config.

**docs/** holds the source material the prompts operate on: the user story with acceptance criteria, a sample Slack bug thread, and a severity/priority rubric (severity = impact, priority = urgency).

**prompts/** contains the actual prompt text used in the live demo (test generation, test review, Slack-to-Jira triage). When asked to "generate a Playwright/WebdriverIO test" or "triage this bug," check these files first — they encode the exact requirements/format the demo expects (e.g., stable locators only, no hard waits, list assumptions before code; triage output must separate facts from assumptions and recommend human approval before Jira creation).
