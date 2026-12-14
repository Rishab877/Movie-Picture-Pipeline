# Setup, verification, and submission guide

## 1. Repository setup

Extract the ZIP, then copy the contents of the `Movie-Picture-Pipeline` folder (including `.github/`, `setup/`, `starter/`, and `README.md`) directly into the root of your GitHub repository. Do not create a nested `Movie-Picture-Pipeline/Movie-Picture-Pipeline` folder. Commit and push the files to your repository's `main` branch.

## 2. Check workflows

The required workflow filenames are exactly `frontend-ci.yaml`, `backend-ci.yaml`, `frontend-cd.yaml`, and `backend-cd.yaml` under `.github/workflows/`. Do not rename them to `.yml` or alter the workflow display names. The two CI workflows require pull requests to `main` with changes under their respective application directories. Make a feature branch and change both frontend and backend files in a test PR to trigger both CI workflows together. Confirm that lint, test, and Docker build all pass.

The two CD workflows can run manually from GitHub Actions or automatically when application changes are merged to `main`. Do not run CD until the AWS infrastructure and GitHub secrets are configured.

## 3. AWS setup

The Terraform configuration is under `setup/terraform`. Follow [`../setup/README.md`](../setup/README.md). It provisions billable cloud resources. Use the Udacity Cloud Gateway account/session and region specified by the course. Configure the `github-action-user` IAM access key as GitHub Actions secrets. Terraform's EKS access entry authorizes that user to deploy to the cluster.

## 4. Deploy backend, then frontend

Run Backend CD first. Obtain the backend LoadBalancer address using `kubectl get service backend -o wide`; the service listens on port `5000`. Verify `http://<backend-host>:5000/movies`. Then set the GitHub variable `REACT_APP_MOVIE_API_URL` to `http://<backend-host>:5000` (no `/movies` suffix) and run Frontend CD. Frontend CD validates this variable before attempting to build/push the image. Obtain the frontend external address using `kubectl get service frontend` and open it in a browser.

## 5. Capture evidence

Capture actual screenshots for all four successful workflow runs, the backend JSON response, and the frontend movie list. Save them in `evidence/` using the filenames in the main README. Include the real workflow run URLs and service URLs in your final submission.

## 6. Cleanup

After evidence is captured, destroy the resources using `terraform plan -destroy` and `terraform destroy` from the same Terraform state and AWS identity. Keep the state until teardown is complete. Remove unused credentials.

## Known environment boundary

Frontend CI and CD use the npm package manifest as the cache key, so an absent `package-lock.json` does not prevent cache restore. Backend `Pipfile` pins Werkzeug 2.2.3 to remain compatible with Flask 2.2.3. The workflow source and project configuration are supplied here. This archive cannot create your AWS account resources, create GitHub Actions secrets, authorize an EKS cluster in your account, or truthfully generate live service URLs/screenshots. Those steps must be executed and verified in the configured account.


## Review fixes

- Backend Pipenv installation runs with `CFLAGS="-std=gnu17"` because the pinned uWSGI 2.0.21 source fails against modern GCC without this compatibility flag.
- Frontend dependencies include `eslint-plugin-jest` so the CRA Jest ESLint environment is available.
- React Testing Library checks await movie rendering after the asynchronous API response.
- Frontend installation uses `npm install` because the source bundle does not require a pre-existing lockfile.

## Student Note (complete with actual values after deployment)

The same fill-in template is provided in the repository-root file `STUDENT_NOTE.md`.

- **GitHub repository:** `https://github.com/Rishab877/Movie-Picture-Pipeline`
- **Frontend LoadBalancer URL:** `PASTE_VERIFIED_FRONTEND_LOADBALANCER_URL_HERE`
- **Backend LoadBalancer `/movies` URL:** `PASTE_VERIFIED_BACKEND_LOADBALANCER_URL_WITH_/movies_HERE`
- **Frontend CI run:** `PASTE_SUCCESSFUL_GITHUB_ACTIONS_RUN_URL_HERE`
- **Backend CI run:** `PASTE_SUCCESSFUL_GITHUB_ACTIONS_RUN_URL_HERE`
- **Frontend CD run:** `PASTE_SUCCESSFUL_GITHUB_ACTIONS_RUN_URL_HERE`
- **Backend CD run:** `PASTE_SUCCESSFUL_GITHUB_ACTIONS_RUN_URL_HERE`

Replace every `PASTE_..._HERE` entry with the real URL obtained from your own GitHub Actions and AWS environment. These are intentionally marked as pending rather than fabricated.

## Latest review correction: Backend Docker build

`starter/backend/Dockerfile` uses `python:3.10-slim-bookworm` with `libpcre3-dev`, `build-essential`, and `python3-dev`. The Bookworm base image provides the PCRE development package needed by the uWSGI build. Keep the `CFLAGS="-std=gnu17"` flag for the uWSGI source compilation.

After updating the repository, rerun Backend CI and Backend CD. Backend CD must complete the ECR push and EKS rollout before recording its `/movies` LoadBalancer URL. Then set `REACT_APP_MOVIE_API_URL` to the verified backend base URL (include the port if using the service's configured port) and run Frontend CD. Populate `STUDENT_NOTE.md` only with the real URLs and successful Actions run URLs.


## Latest reviewer status and next actions

The Docker build failure in run #49013834230 occurred before the Bookworm base-image fix and reported `libpcre3-dev` unavailable from Debian Trixie repositories. The current backend Dockerfile explicitly pins `python:3.10-slim-bookworm`; rerun Backend CI on current `main` and record the new green run.

The CD runs #49013629277 and #49156584659 stopped at deployment configuration validation because `AWS_REGION` and `EKS_CLUSTER_NAME` were empty; Frontend CD also lacked `REACT_APP_MOVIE_API_URL`. Configure GitHub Actions secrets and repository variables exactly as described in `setup/README.md`, then run Backend CD first and Frontend CD second. Both workflows now wait for external LoadBalancer addresses; Backend CD also verifies the `/movies` API response.

See [`FINAL_REVIEW_ACTIONS.md`](FINAL_REVIEW_ACTIONS.md) for the required sequence and exact evidence checklist. A live green run or endpoint cannot be added to a static ZIP without the learner's GitHub/AWS environment.
