# Required project evidence

Save real screenshots from your own GitHub Actions and AWS course environment. Never use placeholders or screenshots from a different repository/account.

- `frontend-ci.png` — green Frontend Continuous Integration (lint, Jest, Docker build).
- `backend-ci.png` — green Backend Continuous Integration (Flake8, Pytest, Docker build), rerun on current `main` after the Bookworm Dockerfile fix.
- `backend-cd.png` — green Backend CD showing ECR push, EKS rollout, and `/movies` endpoint verification.
- `frontend-cd.png` — green Frontend CD showing API URL build arg, ECR push, EKS rollout, and service endpoint verification.
- `backend-api.png` — browser `/movies` JSON response with address bar visible.
- `frontend-application.png` — browser Movie List loaded from the deployed API, with address bar visible.

Also add successful workflow URLs and the real frontend/backend LoadBalancer URLs to `STUDENT_NOTE.md`.
