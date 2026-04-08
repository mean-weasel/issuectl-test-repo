# issuectl-test-repo

Test fixture repository for [issuectl](https://github.com/mean-weasel/issuectl) integration tests.

**Do not use this repo for real work.** Issues, branches, and labels in this repo are created and destroyed by automated tests.

## Purpose

- Provides a real GitHub repo for issuectl integration tests
- Tests can create issues, apply labels, create branches, and record deployments
- Avoids polluting personal/production repositories

## Test Issues

Seed issues are created for testing common scenarios:
- Basic issue with body text and file references
- Issue with multiple comments
- Issue with no body (edge case)
