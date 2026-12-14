# Final review: exact actions required

The workflows and source code in this repository are designed to meet the rubric. A ZIP cannot create GitHub repository variables/secrets, create AWS resources in the course account, or produce real GitHub Actions runs and LoadBalancer addresses. Do these steps in order and record only actual successful evidence.

## A. Confirm Backend CI after the Dockerfile fix

1. Confirm `starter/backend/Dockerfile` starts with `FROM python:3.10-slim-bookworm`.
2. Open GitHub → Actions → **Backend Continuous Integration**.
3. Select **Run workflow** on branch `main`.
4. Wait for all three jobs to finish successfully: **Backend lint**, **Backend tests**, and **Backend Docker build**. The Docker build must run only after lint and tests pass.
5. Copy the successful run URL into `STUDENT_NOTE.md`.

The earlier failing run #49013834230 was a Dependabot pull-request run based on an earlier commit and its Docker build used Debian Trixie with no `libpcre3-dev` package candidate. It does not verify the Bookworm Dockerfile committed later. Run a new workflow on current `main`.

## B. Provision AWS before either CD workflow

Use only the Udacity-provided Cloud Gateway/account. Applying Terraform creates billable resources. Use the same Terraform directory, backend/state, AWS identity, and region for apply and destroy.

```bash
cd setup/terraform
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
terraform output
```

Do not proceed unless `terraform apply` succeeds and the cluster and ECR repositories exist. Confirm the course lab supports the configured Kubernetes version before applying.

## C. Add GitHub Actions secrets

GitHub repository → Settings → Secrets and variables → Actions → **Secrets**:

- `AWS_ACCESS_KEY_ID`: key for Terraform-created `github-action-user`.
- `AWS_SECRET_ACCESS_KEY`: matching secret key.
- `AWS_SESSION_TOKEN`: add only when the course credential is temporary and requires a session token.

Do not paste credentials into YAML, README, screenshots, or commits. The workflow YAML reads these only from `${{ secrets.* }}`.

## D. Add GitHub Actions repository variables

Same settings page → **Variables**:

| Variable | Value |
|---|---|
| `AWS_REGION` | `us-east-1` (or the exact region used for Terraform) |
| `EKS_CLUSTER_NAME` | `cluster` (or exact Terraform output) |
| `BACKEND_ECR_REPOSITORY` | `backend` (or exact Terraform repository name) |
| `FRONTEND_ECR_REPOSITORY` | `frontend` (or exact Terraform repository name) |
| `REACT_APP_MOVIE_API_URL` | Add after Backend CD, using `http://<backend-LoadBalancer-hostname>:5000` |

The latest failed CD runs stopped because `AWS_REGION` and `EKS_CLUSTER_NAME` were empty; Frontend CD also had an empty `REACT_APP_MOVIE_API_URL`. Setting these repository variables is a required environment step, not another source-code change.

## E. Run Backend CD before Frontend CD

1. Actions → **Backend Continuous Deployment** → Run workflow on `main`.
2. Confirm lint and tests pass, the SHA-tagged backend image pushes to ECR, the backend Deployment rolls out, and the workflow's endpoint-verification step reports the `/movies` response.
3. Copy the actual backend LoadBalancer `/movies` URL and successful run URL to `STUDENT_NOTE.md`.
4. Set `REACT_APP_MOVIE_API_URL` to the backend base URL (without `/movies`) including `:5000`.

## F. Run Frontend CD

1. Actions → **Frontend Continuous Deployment** → Run workflow on `main`.
2. Confirm lint/tests, Docker build with `REACT_APP_MOVIE_API_URL`, ECR push, EKS rollout, and endpoint check all pass.
3. Open the reported frontend LoadBalancer URL in a browser; verify all movie titles appear.
4. Copy the real frontend LoadBalancer URL and successful run URL to `STUDENT_NOTE.md`.

## G. Capture evidence and cleanup

Capture genuine screenshots, with address bar visible, of:

- Frontend page showing the Movie List populated from the backend API.
- Backend `/movies` JSON response.
- Successful Backend CI, Backend CD, and Frontend CD runs (and Frontend CI if not already captured).

Save them under `evidence/` and fill every pending entry in `STUDENT_NOTE.md`. Do not submit placeholders.

After evidence collection, destroy the project resources using the same state and account used to provision:

```bash
cd setup/terraform
terraform plan -destroy
terraform destroy
```

Review the destroy plan carefully. Do not remove the state before destroy.
