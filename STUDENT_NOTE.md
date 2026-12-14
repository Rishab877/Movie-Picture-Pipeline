# Student Note — Rishab877 Movie Picture CI/CD Pipeline

**GitHub repository:** https://github.com/Rishab877/Movie-Picture-Pipeline

## Verified deployment endpoints

**Frontend LoadBalancer URL:** `PENDING — add the real URL after Frontend CD succeeds`

**Backend LoadBalancer `/movies` URL:** `PENDING — add the real URL after Backend CD succeeds`

## Successful GitHub Actions evidence

- **Frontend Continuous Integration:** `PENDING — add a successful run URL`
- **Backend Continuous Integration:** `PENDING — rerun on current main after the Bookworm Dockerfile fix, then add successful run URL`
- **Frontend Continuous Deployment:** `PENDING — add a successful run URL after AWS variables/secrets are configured`
- **Backend Continuous Deployment:** `PENDING — add a successful run URL after AWS variables/secrets are configured`

## Required browser evidence

- `evidence/backend-api.png` — browser showing the live `/movies` JSON response with address bar visible.
- `evidence/frontend-application.png` — browser showing the populated Movie List with address bar visible.
- `evidence/backend-ci.png` — all Backend CI jobs green.
- `evidence/backend-cd.png` — Backend CD including ECR push and EKS rollout green.
- `evidence/frontend-cd.png` — Frontend CD including ECR push and EKS rollout green.

**Important:** Do not submit this note with `PENDING` entries. Use actual URLs and screenshots from your own GitHub Actions and AWS lab account. No successful run or live LoadBalancer URL is fabricated in this package.
