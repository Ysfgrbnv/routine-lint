# routine-lint

`routine-lint` checks a JSON schedule of recurring personal routines for missing fields, invalid times, duplicate IDs, and overlapping steps. It is a small, dependency-light starting point for tools that exchange routine data.

## What it does

- Uses 24-hour local clock times and an explicit IANA timezone field.
- Checks overlaps only on days when both steps are scheduled.
- Reports machine-readable issue codes and readable messages.
- Does not prescribe activities, assess health, or make medical claims.

## Try the example

```sh
npm install
npm run build
npm start -- examples/week.json
```

## Use it as a library

```ts
import { validateRoutine } from "routine-lint";
const issues = validateRoutine(routine);
```

Each step needs a unique `id`, a `title`, a `start` time in `HH:MM`, and a positive integer `durationMinutes`. `days` is optional and accepts `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, and `Sun`. When omitted or empty, the step applies every day. Times are interpreted in the routine's stated timezone; this first version validates wall-clock schedules and does not resolve daylight-saving transitions.

## Project status

Early, unvalidated release. The JSON shape and overlap rules may change before a stable 1.0 release. Issues and small pull requests are welcome; please include an example schedule with bug reports.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

MIT. See [LICENSE](LICENSE).
