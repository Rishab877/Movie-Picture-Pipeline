# AWS infrastructure setup

This folder contains the Terraform configuration used by the Movie Picture CI/CD project. It provisions an AWS VPC, public/private subnets, an EKS cluster and node group, two ECR repositories, and a dedicated IAM user for GitHub Actions. The IAM user is granted an EKS access entry by Terraform.

## Important cost and account warning

Applying this configuration creates chargeable AWS resources, including an EKS control plane, EC2 worker node, load balancers created by Kubernetes Services, ECR repositories, and networking resources. Use the Udacity Cloud Gateway/account specified by your course. Verify the AWS region and account before applying. Do not apply in a personal account unless you understand and accept the charges.

The configuration targets `us-east-1` and defaults to Kubernetes `1.35`. Confirm this version is currently offered in your Udacity AWS lab region before applying. Confirm these versions are supported by your course account and region before `terraform apply`.

## Prerequisites

- An AWS account/session with the permissions granted by the Udacity Cloud Gateway.
- AWS CLI authenticated with that account.
- Terraform 1.3.9 or newer.

## Provision

Run from this directory:

```bash
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
```

Review the plan and confirm only when you intend to create the resources. Record the outputs:

```bash
terraform output
```

The relevant outputs are `frontend_ecr`, `backend_ecr`, `cluster_name`, and `github_action_user_arn`.

## GitHub Actions credentials

After Terraform creates `github-action-user`, create an access key for that IAM user in the AWS console. Save the key pair in the GitHub repository under **Settings → Secrets and variables → Actions → Secrets**:

- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_SESSION_TOKEN` only when using temporary credentials that require a session token.

Never commit credentials, `.tfstate` files, `.tfvars` files, AWS CLI files, or secret values. Terraform state is local and is intentionally excluded from this ZIP.

Set these GitHub Actions repository variables:

- `AWS_REGION` = `us-east-1`
- `EKS_CLUSTER_NAME` = `cluster`
- `BACKEND_ECR_REPOSITORY` = `backend`
- `FRONTEND_ECR_REPOSITORY` = `frontend`
- `REACT_APP_MOVIE_API_URL` = backend LoadBalancer base URL, set after Backend CD (for example `http://<backend-host>:5000`).

Set `REACT_APP_MOVIE_API_URL` only after the backend Service has an external LoadBalancer address. It must be the browser-reachable base URL, for example `http://<backend-load-balancer-hostname>:5000`.

## Destroy resources after evidence collection

From the same directory, account, and Terraform state used to provision:

```bash
terraform plan -destroy
terraform destroy
```

Review the plan carefully before confirming. Do not delete the state file to work around destroy failures. Verify that EKS, EC2 node resources, ECR, load balancers, and networking resources created by this project have been removed.
