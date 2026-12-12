# Project notes

## Purpose

Automate the validation and delivery of the Movie Picture frontend and backend with GitHub Actions.

## Workflow design

- CI triggers on pull requests targeting `main` when the relevant application's path changes.
- CI lint and test jobs run independently in parallel.
- The CI Docker build depends on both checks passing.
- CD triggers on pushes to `main` when the relevant application path changes, and also supports manual dispatch.
- CD runs lint and tests before building/pushing an image tagged with `${GITHUB_SHA}`.
- The deployment job uses Kustomize to update the image and applies the manifests to EKS.

## App behavior

- Backend: `GET /movies` returns the movie catalog as JSON.
- Backend: `GET /health` returns `{"status":"ok"}` for Kubernetes health checks.
- Frontend: fetches `${REACT_APP_MOVIE_API_URL}/movies` in the browser.

## Environment-specific requirements

- AWS ECR repositories named `frontend` and `backend`.
- EKS cluster named `cluster` in `us-east-1` unless the workflow variables and Terraform configuration are updated together.
- GitHub Secrets for AWS credentials.
- GitHub Repository Variables for region, cluster, ECR repository names, and frontend backend-API base URL.

## Evidence status

No live deployment or successful reviewer evidence is bundled. Add genuine Actions screenshots, endpoint captures, workflow links, and LoadBalancer URLs after completing the environment setup.


## Review fixes

- Backend Pipenv installation runs with `CFLAGS="-std=gnu17"` because the pinned uWSGI 2.0.21 source fails against modern GCC without this compatibility flag.
- Frontend dependencies include `eslint-plugin-jest` so the CRA Jest ESLint environment is available.
- React Testing Library checks await movie rendering after the asynchronous API response.
- Frontend installation uses `npm install` because the source bundle does not require a pre-existing lockfile.
