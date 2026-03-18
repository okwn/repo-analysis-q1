# Release Checklist

Use this checklist before tagging a public release.

## Pre-Release

- [ ] All CI jobs pass (lint, typecheck, test, build)
- [ ] `pnpm lint` passes
- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes
- [ ] `pnpm build` succeeds
- [ ] Update `CHANGELOG.md` (if maintained)
- [ ] Update version in `package.json` and app `package.json` files
- [ ] Replace `YOUR_ORG` in CONTRIBUTING.md, config.yml, README with actual org/repo

## Documentation

- [ ] README clone URL is correct
- [ ] Screenshots added (replace placeholders in README)
- [ ] Roadmap reflects current state
- [ ] docs/README.md links are valid

## Security & Hygiene

- [ ] No secrets or credentials in code
- [ ] `.env` files in `.gitignore` (never committed)
- [ ] SECURITY.md contact info updated
- [ ] LICENSE year and holder correct

## Tagging

```bash
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin v0.1.0
```

## Post-Release

- [ ] Create GitHub release with notes
- [ ] Update repo description and topics
- [ ] Announce in community channels (if applicable)
