# Movie Picture Pipeline

An original CI/CD implementation for the Movie Picture React frontend and Flask API. The repository is structured to match the Udacity project rubric and uses GitHub Actions, Docker, Amazon ECR and Amazon EKS.

## Repository layout

- `starter/frontend` — React application, Dockerfile and Kubernetes manifests.
- `starter/backend` — Flask API, tests, Dockerfile and Kubernetes manifests.
- `.github/workflows` — separate frontend/backend CI and CD workflows.
- `setup/terraform` — the course-provided Terraform infrastructure configuration belongs here. Review it against your workspace version before applying.
- `docs/SETUP_AND_SUBMISSION.md` — GitHub/AWS setup, validation and evidence checklist.

## Local validation

Backend:

```bash
cd starter/backend
pip install pipenv
pipenv install --dev
pipenv run lint
pipenv run test
```

Frontend:

```bash
cd starter/frontend
# Node 18.14.x
npm ci
npm run lint
CI=true npm test -- --watchAll=false
```

Build images from their application directories:

```bash
cd starter/backend && docker build -t mp-backend:local .
cd ../frontend && docker build --build-arg REACT_APP_MOVIE_API_URL=http://localhost:5000 -t mp-frontend:local .
```

Run the API locally with `pipenv run serve`. The frontend's API URL is compiled into the static bundle; set the build argument to the reachable backend URL.

## GitHub Actions

CI workflows run on pull requests targeting `main` and support manual dispatch. Each application has independent lint and test jobs; Docker build runs only after both succeed. CD workflows run on pushes to `main` affecting the corresponding app, and support manual dispatch. They repeat lint/tests, build and push a SHA-tagged image to ECR, then deploy with Kustomize to EKS.

Configure repository **Secrets** `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` for the dedicated `github-action-user` identity. Configure repository **Variables**:

- `AWS_REGION` (default `us-east-1`)
- `EKS_CLUSTER_NAME` (default `cluster`)
- `FRONTEND_ECR_REPOSITORY` (default `frontend`)
- `BACKEND_ECR_REPOSITORY` (default `backend`)
- `REACT_APP_MOVIE_API_URL` (backend service's externally reachable base URL, without `/movies`; must be reachable by users' browsers)

Do not put AWS credentials in source files or workflow YAML. The workflow uses GitHub Secrets for authentication. Prefer short-lived OIDC credentials when your AWS IAM setup supports GitHub OIDC; the provided rubric setup expects access-key secrets.

## Important deployment limitation

The ZIP cannot provision your AWS account, create GitHub repository secrets, run hosted GitHub Actions, or prove a live EKS deployment. Complete the setup and validation steps in `docs/SETUP_AND_SUBMISSION.md`, then capture your own workflow/API/frontend screenshots and add them to `evidence/`. Do not submit fabricated screenshots or claim a live URL before checking it.
