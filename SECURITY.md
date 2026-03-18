# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please report it responsibly.

**Do not** open a public GitHub issue for security vulnerabilities.

### How to Report

1. **Email** the maintainers with a description of the vulnerability
2. Include steps to reproduce, if possible
3. Allow reasonable time for a fix before public disclosure

### What to Expect

- We will acknowledge receipt within 48 hours
- We will provide an initial assessment within 7 days
- We will keep you informed of progress and any fix

### Scope

- Authentication and authorization bypasses
- SQL injection, XSS, CSRF
- Exposure of sensitive data (credentials, tokens, PII)
- Remote code execution
- Denial of service vectors

### Out of Scope

- Issues in dependencies (report to the upstream project)
- Theoretical vulnerabilities without practical impact
- Social engineering or physical access

## Security Best Practices

When deploying Repq1:

- Use strong, unique credentials for PostgreSQL and Redis
- Keep `GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET`, `JWT_SECRET`, `INTERNAL_API_KEY`, and `ANALYZER_API_KEY` secure
- Set `JWT_SECRET` for production auth; avoid `DEV_ALLOW_DEV_USER=true` in production
- Set `CORS_ORIGIN` to comma-separated allowed origins (required in production)
- Set `INTERNAL_API_KEY` for worker-to-API calls (required in production)
- Set `ANALYZER_API_KEY` to protect the analyzer service
- Use HTTPS in production
- Keep dependencies updated (`pnpm update`)
