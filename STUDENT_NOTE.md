# Student Note — Rishab877 Movie Picture CI/CD Pipeline

**GitHub repository:** https://github.com/Rishab877/Movie-Picture-Pipeline

## Current deployment evidence

The CI checks have been run in GitHub Actions. The CD pipelines require AWS infrastructure and GitHub Actions secrets/variables in the learner's AWS account. Do not treat the project as deployed until both CD workflows pass and real service endpoints are available.

**Frontend URL:** Pending successful Frontend CD deployment.

**Backend API URL:** Pending successful Backend CD deployment (`/movies`).

## Required GitHub Actions configuration

Repository variables: `AWS_REGION=us-east-1`, `EKS_CLUSTER_NAME=cluster`, `BACKEND_ECR_REPOSITORY=backend`, `FRONTEND_ECR_REPOSITORY=frontend`. After Backend CD succeeds, set `REACT_APP_MOVIE_API_URL` to the actual backend LoadBalancer base URL, including scheme and port 5000, without `/movies`.

Repository secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_SESSION_TOKEN` only when using temporary credentials. Never put credential values in this file or in Git.

## Evidence to capture after deployment

- `evidence/backend-ci.png` — successful Backend CI run.
- `evidence/frontend-ci.png` — successful Frontend CI run.
- `evidence/backend-cd.png` — successful backend ECR push and EKS rollout.
- `evidence/frontend-cd.png` — successful frontend ECR push and EKS rollout.
- `evidence/backend-api.png` — browser showing the live `/movies` JSON response with address bar visible.
- `evidence/frontend-application.png` — browser showing all three movies rendered with address bar visible.

Add the real successful workflow run URLs and LoadBalancer URLs here only after verifying them. No live URL or screenshot is fabricated in this package.
