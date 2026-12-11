# Setup, deployment and evidence checklist

## 1. Start from your own repository

1. Fork the official Udacity starter repository (or create your own repository and upload this ZIP's contents).
2. Keep the repository root as the project root; `.github/workflows` must sit beside `starter/`.
3. Inspect the actual starter branch and compare application files. This package includes a small compatible Movie Picture app rather than copying the unrelated learner solution linked in the assignment. If the course workspace contains additional required starter files, preserve and merge those into this package before submission.
4. Commit and push to `main`.

## 2. Run continuous integration first

Create a pull request targeting `main` after adding a small change under each app folder. Confirm the matching CI workflow starts. Frontend and backend lint/test jobs should run side by side and the Docker build should wait for both. Also use Actions → workflow → Run workflow to test `workflow_dispatch`.

The frontend CI test command uses non-interactive Jest mode. The backend uses the project Pipenv scripts. Intentionally make a test fail on a temporary branch and verify the build job is skipped; revert the test change afterwards.

## 3. Provision AWS only after CI passes

Use the project's course-provided Terraform files and the Udacity Cloud Gateway account. Review `terraform plan` before applying. The guide assumes `us-east-1` and cluster name `cluster`; check Terraform outputs rather than relying on defaults. Keep your Terraform state and credentials private. Do not commit `.tfstate`, `.tfvars`, access keys, or local AWS config.

Create GitHub repository Actions secrets:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

Create repository Actions variables:

- `AWS_REGION=us-east-1`
- `EKS_CLUSTER_NAME=cluster`
- `BACKEND_ECR_REPOSITORY=backend`
- `FRONTEND_ECR_REPOSITORY=frontend`
- `REACT_APP_MOVIE_API_URL=http://<backend-load-balancer-hostname>`

The backend host must be externally reachable from the browser; a Kubernetes-only service DNS name will not work in a user's browser. Include the scheme and omit `/movies`.

Ensure the GitHub Actions IAM identity can push to both ECR repositories and update the EKS cluster. Follow the exact access configuration provided by your Terraform version/course instructions. Use a dedicated least-privilege deployment identity; do not use your Terraform administrator key in GitHub secrets.

## 4. Deploy backend, then frontend

Merge a backend change to `main` or run Backend Continuous Deployment manually. Wait for deployment rollout. Find the backend LoadBalancer hostname:

```bash
kubectl get svc backend
curl http://<backend-hostname>:5000/movies
```

If the LoadBalancer exposes port 80 instead of 5000, use that port. Set `REACT_APP_MOVIE_API_URL` to the base URL that successfully returns the API when `/movies` is appended.

Then run Frontend Continuous Deployment. Wait for the deployment rollout and inspect:

```bash
kubectl get pods
kubectl get deployments
kubectl get svc frontend
```

Open the frontend service's external address in a browser. Confirm all three titles appear. The frontend fetches the API in the browser, so the backend service must allow browser-origin requests (CORS is enabled in the included API) and the configured URL must be reachable from the client network.

## 5. Evidence to collect yourself

Add genuine screenshots under `evidence/`:

- `backend-ci.png`
- `frontend-ci.png`
- `backend-cd.png`
- `frontend-cd.png`
- `backend-api.png` showing the `/movies` JSON response
- `frontend-application.png` showing the rendered movie list

Update this README with your actual repository URL, the verified endpoint URLs and workflow run links. The repository ZIP does not include fabricated proof or prefilled live URLs.

## 6. Tear down cloud resources

After capturing evidence and completing submission, destroy only the resources created for this project. From the same Terraform workspace/state and AWS identity used for creation:

```bash
cd setup/terraform
terraform plan -destroy
terraform destroy
```

Review the destroy plan before confirming. Verify EKS, ECR and associated load balancers are gone. Delete the GitHub AWS access keys and remove repository secrets once no further deployment is needed. Do not delete a shared AWS account's unrelated resources.

## Troubleshooting

- **No runner trigger:** verify the changed files match each workflow's `paths` filters and the target branch is `main`.
- **ECR access denied:** check the dedicated IAM user's policy and confirm both secrets are current and from the same access-key pair.
- **EKS forbidden:** verify the workflow IAM principal has an EKS access entry/authorization in the cluster.
- **Image pull failure:** inspect ECR image URI, node role ECR read permissions and the pod events (`kubectl describe pod ...`).
- **Frontend has no movies:** verify the built `REACT_APP_MOVIE_API_URL`, browser network console, backend hostname and CORS response.
- **Terraform cleanup blocked:** retain the original state and credentials until dependent resources are removed. Never delete state to bypass a destroy error.
