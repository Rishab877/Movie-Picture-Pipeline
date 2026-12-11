# Movie Picture — CI/CD Pipeline

A React + Flask movie-catalog application with GitHub Actions workflows for continuous integration and deployment. The workflows automate linting, testing, Docker image building, publishing images to Amazon Elastic Container Registry (ECR), and deploying applications to Amazon Elastic Kubernetes Service (EKS).

> **Deployment Status:** This repository contains the project implementation. Actual GitHub Actions execution, AWS infrastructure setup, deployment URLs, and screenshots must be verified in your own GitHub and AWS environment.

## 1. Project Overview

The project contains two applications:

| Application | Technology | Purpose | Port |
|---|---|---|---|
| Frontend | React, JavaScript | Displays the movie catalog | 3000 |
| Backend | Python, Flask | Provides movie data through REST API | 5000 |

The backend API exposes the following endpoint:

`GET /movies`

Sample movies:
- Top Gun: Maverick
- Sonic the Hedgehog
- A Quiet Place

## 2. Project Structure

```text
Movie-Picture-Pipeline/
│
├── .github/
│   └── workflows/
│       ├── frontend-ci.yaml
│       ├── frontend-cd.yaml
│       ├── backend-ci.yaml
│       └── backend-cd.yaml
│
├── docs/
│   ├── PROJECT_NOTES.md
│   └── SETUP_AND_SUBMISSION.md
│
└── starter/
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   ├── k8s/
    │   └── Dockerfile
    │
    └── backend/
        ├── app.py
        ├── test_app.py
        ├── Pipfile
        ├── k8s/
        └── Dockerfile
```

## 3. GitHub Actions Workflows

Four GitHub Actions workflows are implemented.

| Workflow | Trigger | Description |
|---|---|---|
| Frontend CI | Pull Request to main | Linting, testing and Docker build |
| Backend CI | Pull Request to main | Linting, testing and Docker build |
| Frontend CD | Push to main | Test, build, push to ECR and deploy |
| Backend CD | Push to main | Test, build, push to ECR and deploy |

All workflows support manual execution using `workflow_dispatch`.

The CI workflows execute linting and testing jobs in parallel. The Docker build job runs only after both jobs succeed.

The CD workflows build Docker images using the Git commit SHA as the image tag and deploy them to Kubernetes using Kustomize.

## 4. Local Application Setup

### Backend Setup

Requirements:
- Python 3.10
- Pipenv

Run the following commands:

```bash
cd starter/backend

python -m pip install pipenv

pipenv install --dev

pipenv run lint

pipenv run test

pipenv run serve
```

The backend API will be available at:

`http://localhost:5000`

Verify the API:

```bash
curl http://localhost:5000/movies
```

Expected response:

```json
{
  "movies": [
    {"id": "123", "title": "Top Gun: Maverick"},
    {"id": "456", "title": "Sonic the Hedgehog"},
    {"id": "789", "title": "A Quiet Place"}
  ]
}
```

### Frontend Setup

Requirements:
- Node.js 18.14.2
- npm

Run:

```bash
cd starter/frontend

npm install

npm run lint

CI=true npm test -- --watchAll=false

REACT_APP_MOVIE_API_URL=http://localhost:5000 npm start
```

Open the application:

`http://localhost:3000`

The frontend communicates with the backend using the `REACT_APP_MOVIE_API_URL` environment variable.

> **Important:** The frontend package needs a valid `package-lock.json` because the CI workflow and Dockerfile use `npm ci`. Generate it with `npm install --package-lock-only` and verify it with `npm ci` before running the workflows.

## 5. Docker Build Instructions

Build the backend image:

```bash
docker build -t movie-picture-backend:local ./starter/backend
```

Build the frontend image:

```bash
docker build \
  --build-arg REACT_APP_MOVIE_API_URL=http://localhost:5000 \
  -t movie-picture-frontend:local \
  ./starter/frontend
```

The frontend build argument configures the backend API URL used by the production frontend.

For deployment, configure a backend URL accessible from users' browsers.

## 6. GitHub Secrets and Variables

Navigate to:

GitHub Repository → Settings → Secrets and variables → Actions.

### Required Secrets

| Secret | Description |
|---|---|
| AWS_ACCESS_KEY_ID | AWS deployment access key |
| AWS_SECRET_ACCESS_KEY | AWS secret access key |

Never store AWS credentials directly inside workflow files or source code.

Use a dedicated IAM identity with appropriate permissions. GitHub OIDC with short-lived credentials is preferable where configured.

### Repository Variables

| Variable | Example |
|---|---|
| AWS_REGION | us-east-1 |
| EKS_CLUSTER_NAME | cluster |
| FRONTEND_ECR_REPOSITORY | frontend |
| BACKEND_ECR_REPOSITORY | backend |
| REACT_APP_MOVIE_API_URL | Backend LoadBalancer URL |

Create the ECR repositories and EKS cluster before executing the deployment workflows.

## 7. Deployment Process

Follow these steps to deploy the applications:

1. Push the project to your GitHub repository.
2. Verify both CI workflows.
3. Create the ECR repositories.
4. Create the EKS cluster.
5. Configure GitHub Secrets and repository variables.
6. Configure IAM permissions for the deployment identity.
7. Execute Backend Continuous Deployment first.
8. Verify the backend deployment.

Check backend deployment:

```bash
kubectl get deployment backend

kubectl get service backend
```

Verify the API:

```bash
curl http://<backend-load-balancer-hostname>:5000/movies
```

9. Configure the frontend API URL using the backend LoadBalancer address.
10. Execute Frontend Continuous Deployment.
11. Verify the frontend deployment.

```bash
kubectl get deployment frontend

kubectl get pods

kubectl get service frontend
```

Open the frontend LoadBalancer URL and verify that the movie catalog is displayed correctly.

## 8. Testing and Verification

The following checks should be completed before submission:

- Frontend linting completes successfully.
- Frontend unit tests pass.
- Backend linting completes successfully.
- Backend unit tests pass.
- Docker images build successfully.
- Docker images are uploaded to Amazon ECR.
- Kubernetes deployments complete successfully.
- Backend API returns the movie list.
- Frontend displays the movie catalog using the deployed backend API.

## 9. Submission Evidence

Capture genuine screenshots of the following:

1. Frontend Continuous Integration successful execution.
2. Backend Continuous Integration successful execution.
3. Frontend Continuous Deployment successful execution.
4. Backend Continuous Deployment successful execution.
5. Backend API returning the movie JSON response.
6. Frontend displaying the movie catalog.

Include the screenshots in an `evidence/` directory.

Update this README with your actual GitHub repository URL, successful workflow run URLs, and verified application endpoints.

## 10. AWS Resource Cleanup

After completing the project and collecting the required screenshots, remove the AWS resources to avoid unnecessary charges.

If Terraform was used:

```bash
cd setup/terraform

terraform plan -destroy

terraform destroy
```

Review the destruction plan before confirming.

If resources were created manually, delete the resources created specifically for this project.

Remove unused AWS access keys and GitHub deployment secrets after the project is complete.

> Note: The Terraform configuration must be taken from the original Udacity Project Workspace if it is not present in this repository.

## 11. Conclusion

This project demonstrates the implementation of a CI/CD pipeline using GitHub Actions for a React frontend and Flask backend application.

It integrates automated linting, unit testing, Docker image creation, Amazon ECR image publishing, and Kubernetes deployment using Amazon EKS.

The automated pipeline helps improve application reliability, reduce manual deployment activities, and streamline the software development and release process.
