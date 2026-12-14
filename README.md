# Rishab877 — Movie Picture Pipeline (GitHub Actions CI/CD on AWS EKS)

An original, compact React + Flask movie-catalog application with four GitHub Actions workflows. The pipelines perform linting, automated tests, Docker builds, SHA-tagged image publishing to Amazon ECR, and Kubernetes deployment to Amazon EKS with Kustomize.

> **Deployment evidence is environment-specific.** This ZIP contains the source, workflows, Terraform configuration, and instructions. It does not contain fabricated successful Actions runs, live service URLs, screenshots, AWS credentials, or Terraform state. Run the pipelines in your own GitHub/AWS environment and add genuine evidence before submitting.

## Architecture

```text
Pull request to main
  ├── Frontend CI: lint + tests (parallel) -> Docker build
  └── Backend CI:  lint + tests (parallel) -> Docker build

Push / merge to main
  ├── Frontend CD: lint + tests -> Docker build -> ECR push (commit SHA) -> EKS deploy
  └── Backend CD:  lint + tests -> Docker build -> ECR push (commit SHA) -> EKS deploy
```

The frontend reads `REACT_APP_MOVIE_API_URL` at build time and calls the backend `/movies` endpoint. The backend serves `/movies` and `/health`.

## Repository layout

```text
.
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── frontend-ci.yaml
│       ├── backend-ci.yaml
│       ├── frontend-cd.yaml
│       └── backend-cd.yaml
├── docs/
│   ├── PROJECT_NOTES.md
│   └── SETUP_AND_SUBMISSION.md
├── setup/
│   ├── README.md
│   └── terraform/
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       ├── versions.tf
│       └── .terraform.lock.hcl
└── starter/
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   ├── k8s/
    │   ├── package.json
    │   └── Dockerfile
    └── backend/
        ├── app.py
        ├── test_app.py
        ├── Pipfile
        ├── .flake8
        ├── k8s/
        └── Dockerfile
```

## Four workflows and triggers

| Workflow file | Workflow name | Trigger | Required checks/deployment |
|---|---|---|---|
| `.github/workflows/frontend-ci.yaml` | Frontend Continuous Integration | Pull request to `main` with frontend changes; manual dispatch | ESLint and Jest run in parallel; Docker build runs only after both pass |
| `.github/workflows/backend-ci.yaml` | Backend Continuous Integration | Pull request to `main` with backend changes; manual dispatch | Flake8 and Pytest run in parallel; Docker build runs only after both pass |
| `.github/workflows/frontend-cd.yaml` | Frontend Continuous Deployment | Push/merge to `main` with frontend, workflow, or Terraform changes; manual dispatch | Lint, tests, Docker build, ECR push with commit SHA, EKS deployment |
| `.github/workflows/backend-cd.yaml` | Backend Continuous Deployment | Push/merge to `main` with backend, workflow, or Terraform changes; manual dispatch | Lint, tests, Docker build, ECR push with commit SHA, EKS deployment |

The frontend CI/CD workflows use `npm install` rather than `npm ci`, so they do not fail when a checkout has no npm lockfile. Frontend lint and test jobs restore npm’s download cache with `actions/cache@v4`, keyed from `starter/frontend/package.json`; this works without an npm lockfile. They install the ESLint Jest plugin explicitly, and the Jest tests await the API-driven movie rendering to avoid React updates occurring after test completion. For repeatable local installs, run `npm install` once and commit the generated `package-lock.json` if you choose to add one.

## Local backend run and tests

Requirements: Python 3.10 and Pipenv.

```bash
cd starter/backend
python -m pip install pipenv
CFLAGS="-std=gnu17" pipenv install --dev --skip-lock
pipenv run lint
pipenv run test
pipenv run serve
```

The API listens at `http://localhost:5000`.

```bash
curl http://localhost:5000/movies
curl http://localhost:5000/health
```

Expected movie response:

```json
{
  "movies": [
    {"id": "123", "title": "Top Gun: Maverick"},
    {"id": "456", "title": "Sonic the Hedgehog"},
    {"id": "789", "title": "A Quiet Place"}
  ]
}
```

## Local frontend run and tests

Requirements: Node.js 18.14.2 and npm.

```bash
cd starter/frontend
npm install
npm run lint
npm test -- --watchAll=false
REACT_APP_MOVIE_API_URL=http://localhost:5000 npm start
```

Open `http://localhost:3000`. In PowerShell, set the variable before starting the frontend:

```powershell
$env:REACT_APP_MOVIE_API_URL = "http://localhost:5000"
npm start
```

## Build Docker images locally

From the repository root:

```bash
docker build -t movie-picture-backend:local ./starter/backend

docker build --build-arg REACT_APP_MOVIE_API_URL=http://localhost:5000 -t movie-picture-frontend:local ./starter/frontend
```

The frontend API URL is embedded in the production bundle when the image is built. For EKS, use the public backend LoadBalancer URL that users' browsers can reach. Do not use Kubernetes-only DNS such as `backend.default.svc.cluster.local` in the browser build. The Frontend CD workflow waits for the frontend LoadBalancer address and confirms that its HTTP endpoint responds. The Backend CD workflow waits for the backend LoadBalancer address and curls `/movies` to confirm the API returns data.

## GitHub Actions configuration

Open **Repository → Settings → Secrets and variables → Actions**.

### Secrets

| Name | Value |
|---|---|
| `AWS_ACCESS_KEY_ID` | Access key for the Terraform-created `github-action-user` IAM user |
| `AWS_SECRET_ACCESS_KEY` | Secret access key paired with the above key |
| `AWS_SESSION_TOKEN` | Optional; add only when your AWS credentials are temporary and require a session token |

Never paste secrets into workflow YAML, README, screenshots, or commits.

### Repository variables

| Name | Value |
|---|---|
| `AWS_REGION` | `us-east-1` |
| `EKS_CLUSTER_NAME` | `cluster` |
| `BACKEND_ECR_REPOSITORY` | `backend` |
| `FRONTEND_ECR_REPOSITORY` | `frontend` |
| `REACT_APP_MOVIE_API_URL` | Required before Frontend CD; set after Backend CD, e.g. `http://<backend-load-balancer-hostname>:5000` |

## AWS infrastructure and deployment order

Read [`setup/README.md`](setup/README.md) before provisioning AWS. The Terraform files create chargeable resources. Apply only in the course-provided AWS account/session, after reviewing the plan.

```bash
cd setup/terraform
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
terraform output
```

After provisioning, create an access key for the Terraform-created `github-action-user` IAM user and configure GitHub secrets and variables above. Terraform configures an EKS access entry for that user.

### Deploy backend first

1. Open the repository's **Actions** tab.
2. Select **Backend Continuous Deployment**.
3. Click **Run workflow** on branch `main`.
4. Wait for lint, tests, image build/push, and EKS rollout to complete.
5. Find the external address of the backend Service:

```bash
kubectl get service backend
kubectl get deployment backend
```

6. Verify the API from a terminal or browser:

```bash
curl http://<backend-load-balancer-hostname>:5000/movies
```

### Deploy frontend second

1. Set the GitHub repository variable `REACT_APP_MOVIE_API_URL` to the verified backend base URL, including `http://` and `:5000`, but without `/movies`.
2. Select **Frontend Continuous Deployment** in Actions and run it on `main`.
3. Wait for the frontend rollout to finish.
4. Find its external address:

```bash
kubectl get service frontend
kubectl get deployment frontend
kubectl get pods
```

5. Open the frontend LoadBalancer address in a browser and verify that all three movie titles render.

Both Services are Kubernetes `LoadBalancer` Services. AWS may take several minutes to provision external load balancers. The backend has CORS enabled for this demo so that the frontend browser can call its API.

## How to make CI workflows run for the reviewer

CI workflows are triggered by pull requests to `main` that change files in their respective application folder. To produce the required CI evidence:

1. Create a feature branch from `main`.
2. Make a small, legitimate change in `starter/frontend/` and another in `starter/backend/` (for example, add or improve a test).
3. Push the branch and open a pull request targeting `main`.
4. Both CI workflows should appear in the pull request checks because both application paths changed.
5. Open each run and confirm the lint, test, and Docker build jobs all succeeded.

Do not merge the pull request until the AWS configuration is ready if you want to control when CD starts. Merging application changes to `main` triggers the matching CD workflow automatically.

## Evidence checklist

Place genuine screenshots in `evidence/` and use the required names:

- `frontend-ci.png` — successful Frontend CI run with lint, tests, and Docker build.
- `backend-ci.png` — successful Backend CI run with lint, tests, and Docker build.
- `backend-cd.png` — successful Backend CD run with ECR image publish and EKS rollout.
- `frontend-cd.png` — successful Frontend CD run with ECR image publish and EKS rollout.
- `backend-api.png` — actual backend `/movies` JSON response.
- `frontend-application.png` — actual running webpage showing the movie list.

Also add the four successful GitHub Actions run URLs and the two real LoadBalancer URLs to the final submission notes. Do not use sample URLs or screenshots as proof.

## Final reviewer verification sequence

Follow [`docs/FINAL_REVIEW_ACTIONS.md`](docs/FINAL_REVIEW_ACTIONS.md) in order. In particular, rerun Backend Continuous Integration manually on `main` after the Bookworm Dockerfile correction. Both CD workflows require the actual AWS Secrets and Repository Variables to be configured before their ECR/EKS jobs can succeed. Deploy Backend CD first, set `REACT_APP_MOVIE_API_URL` to the verified backend LoadBalancer base URL, then run Frontend CD. Populate `STUDENT_NOTE.md` only with the real successful run URLs and live LoadBalancer endpoints.

## Clean up AWS resources

After capturing required evidence, remove the resources created for this project. Use the same Terraform directory, state, AWS account, and credentials used for provisioning:

```bash
cd setup/terraform
terraform plan -destroy
terraform destroy
```

Review the destroy plan carefully. Do not delete a shared account's unrelated resources. Remove the GitHub Actions secrets and deactivate the IAM access key when deployments are no longer needed.

## Notes

- `.github/dependabot.yml` configures weekly updates for GitHub Actions dependencies, as suggested in the review.
- Terraform state, credentials, local AWS configuration, node modules, and build outputs are intentionally excluded.
- The backend workflows pass `CFLAGS="-std=gnu17"` during Pipenv installation to work around the observed uWSGI 2.0.21/GCC signal-handler compilation failure. `Werkzeug==2.2.3` is pinned alongside `Flask==2.2.3` to keep the Flask test client compatible and avoid Werkzeug 3.x API changes. The frontend installs `eslint-plugin-jest` so the CRA Jest ESLint environment resolves, its `src/setupTests.js` loads the Jest DOM matchers used by the tests, and its component tests wait for asynchronous API results. Cloud deployment still requires your AWS account, configured secrets, and a live EKS cluster. Successful Actions runs and live endpoints must be captured after running it in your environment.

## Latest reviewer correction — backend Docker base image

The backend image now uses `python:3.10-slim-bookworm` so the Debian Bookworm package repositories provide `libpcre3-dev` required to compile the pinned uWSGI 2.0.21 dependency. The Docker build continues to pass `CFLAGS="-std=gnu17"` during Pipenv installation. This addresses the backend image build blocker reported in the latest review.

The Frontend and Backend CD workflows still require the learner's own provisioned AWS environment, GitHub Actions secrets, and repository variables. A successful deployment and real LoadBalancer addresses cannot be embedded before that environment is configured.
