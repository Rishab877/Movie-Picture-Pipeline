# Setup, verification, and submission guide

## 1. Repository setup

Extract this ZIP so `.github/`, `setup/`, and `starter/` are at the repository root. Commit and push the files to your GitHub repository's `main` branch.

## 2. Check workflows

The two CI workflows require pull requests to `main` with changes under their respective application directories. Make a feature branch and change both frontend and backend files in a test PR to trigger both CI workflows together. Confirm that lint, test, and Docker build all pass.

The two CD workflows can run manually from GitHub Actions or automatically when application changes are merged to `main`. Do not run CD until the AWS infrastructure and GitHub secrets are configured.

## 3. AWS setup

The Terraform configuration is under `setup/terraform`. Follow [`../setup/README.md`](../setup/README.md). It provisions billable cloud resources. Use the Udacity Cloud Gateway account/session and region specified by the course. Configure the `github-action-user` IAM access key as GitHub Actions secrets. Terraform's EKS access entry authorizes that user to deploy to the cluster.

## 4. Deploy backend, then frontend

Run Backend CD first. Obtain the backend LoadBalancer hostname using `kubectl get service backend` and verify `/movies`. Then set the GitHub variable `REACT_APP_MOVIE_API_URL` to the backend base URL and run Frontend CD. Obtain the frontend external address using `kubectl get service frontend` and open it in a browser.

## 5. Capture evidence

Capture actual screenshots for all four successful workflow runs, the backend JSON response, and the frontend movie list. Save them in `evidence/` using the filenames in the main README. Include the real workflow run URLs and service URLs in your final submission.

## 6. Cleanup

After evidence is captured, destroy the resources using `terraform plan -destroy` and `terraform destroy` from the same Terraform state and AWS identity. Keep the state until teardown is complete. Remove unused credentials.

## Known environment boundary

The workflow source and project configuration are supplied here. This archive cannot create your AWS account resources, create GitHub Actions secrets, authorize an EKS cluster in your account, or truthfully generate live service URLs/screenshots. Those steps must be executed and verified in the configured account.


## Review fixes

- Backend Pipenv installation runs with `CFLAGS="-std=gnu17"` because the pinned uWSGI 2.0.21 source fails against modern GCC without this compatibility flag.
- Frontend dependencies include `eslint-plugin-jest` so the CRA Jest ESLint environment is available.
- React Testing Library checks await movie rendering after the asynchronous API response.
- Frontend installation uses `npm install` because the source bundle does not require a pre-existing lockfile.
