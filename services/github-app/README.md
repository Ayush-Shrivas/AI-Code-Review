# GitHub App Notes

Use this directory for GitHub App bootstrap assets:

- PEM private key material should be injected through environment variables, not committed.
- Register the webhook URL as `/api/v1/github/webhook`.
- Grant pull request read access and issues write access for comment publishing.
