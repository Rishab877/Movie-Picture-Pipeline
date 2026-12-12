# Required submission evidence

Capture genuine screenshots from your own GitHub Actions and AWS environment. Do not use placeholders or screenshots from another repository.

- `frontend-ci.png`: green **Frontend Continuous Integration** run (lint, Jest, Docker build).
- `backend-ci.png`: green **Backend Continuous Integration** run (lint, Pytest, Docker build).
- `frontend-cd.png`: green **Frontend Continuous Deployment** run including ECR push and EKS rollout.
- `backend-cd.png`: green **Backend Continuous Deployment** run including ECR push and EKS rollout.
- `frontend-application.png`: browser showing the Movie List and all three fetched titles, with the full LoadBalancer URL visible in the address bar.
- `backend-api.png`: browser showing the live `/movies` JSON response, with the full backend LoadBalancer URL visible in the address bar.

Add the repository URL, all four successful Actions run URLs, the frontend LoadBalancer URL, and the backend `/movies` URL to `docs/SETUP_AND_SUBMISSION.md` before resubmitting. Do not invent deployment evidence. Destroy the Terraform-created resources after verification and evidence capture.
