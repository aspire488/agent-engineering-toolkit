# README Template

Copy, fill every section, delete what does not apply. Verify each command before writing it.

````markdown
# <Project name>

<One sentence: what it does and for whom.>

![Screenshot](docs/screenshot.png)  <!-- only if a real screenshot exists -->

## Features

- <Feature 1>
- <Feature 2>
- <Feature 3>

Not included yet: <deferred features>.

## Stack

- <Frontend> / <Backend, if any> / <Database or storage> / <Auth, if any>
- Why: <one line per major choice>

## Getting started

Requirements: <runtime and version>

```bash
<install command>
cp .env.example .env     # then fill in values (skip if no env vars)
<start command>
```

Open <http://localhost:PORT>.

## Environment variables

| Name | Purpose | Public or secret |
|---|---|---|
| `EXAMPLE_URL` | <what it is> | secret |

Never commit `.env`. Secret values stay on the server.

## Scripts

| Command | What it does |
|---|---|
| `<dev>` | start the dev server |
| `<build>` | production build |
| `<test>` | run tests |

## Data and storage

<Where data lives (browser storage, SQLite file, Postgres), how to export/back it up, and how migrations run.>

## Deploy

1. <Host and build/start settings>
2. <Set environment variables>
3. <Run migrations: command>
4. <Verify: open URL, create a record, reload>

## Security notes

- <Auth and ownership approach, or "no accounts; data stays in your browser">
- <Rate limits, upload limits, anything notable>

## Known limits

- <Honest list: stubbed parts, unsupported browsers, scale limits>

## License

<MIT or other>
````

Guidelines: keep it under about 100 lines; real commands only; no invented badges or statistics; mention anything stubbed.
