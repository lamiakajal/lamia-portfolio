# Contributing

Thank you for taking a look at this project. It is my **personal portfolio**, so it is
not an open-source project that takes new features from outside. I still welcome help in
a few ways.

## What is welcome

- **Bug reports:** something is broken, looks wrong on a device or does not work with a
  keyboard or screen reader.
- **Accessibility feedback:** low contrast, missing labels, confusing focus order.
- **Typos and small fixes** in the text or in the documentation.
- **Ideas and questions:** open an issue and tell me what you think.

## What is not accepted

- New features or redesigns that I did not ask for.
- Changes to personal content: my photos, certificates, client reviews, blog posts and
  other personal information.

If you are unsure, open an issue first and ask. It saves us both time.

## Reporting a bug

1. Search the [existing issues](../../issues) first.
2. Open a new issue with the **Bug report** template.
3. Tell me the page, what you expected, what happened, and your device, browser and
   theme (light or dark). A screenshot helps a lot.

**Security problems:** please do not open a public issue. Follow [SECURITY.md](SECURITY.md).

## Running the project locally

The full steps are in the [README](README.md#getting-started). In short:

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Before you open a pull request

- Keep the change small and focused on one thing.
- Run both checks and make sure they pass without errors:

  ```bash
  npm run lint
  npm run build
  ```

- Follow the style of the existing code: TypeScript (`strict`), Tailwind CSS classes, small
  components, and comments that explain *why*.
- Keep it accessible: keyboard works, focus is visible, text has enough contrast in both
  the light and the dark theme, and motion respects `prefers-reduced-motion`.
- Write the commit message like this (Conventional Commits):

  | Prefix | Use it for |
  |---|---|
  | `feat:` | a new feature |
  | `fix:` | a bug fix |
  | `docs:` | documentation only |
  | `style:` | looks or formatting, no logic change |
  | `refactor:` | code cleanup without a change in behaviour |
  | `chore:` | tooling, dependencies, configuration |

- Fill in the pull request template.

## License

This project is under a [proprietary license](LICENSE). By opening a pull request you
agree that I may use your contribution in this project. Please read the license before
you copy any part of the code.
