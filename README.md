<div align="center">

<h1>Dorm &amp; Dish</h1>

<p><strong>Student housing and mess marketplace: <code>$0</code> offline demo, 91.4% smaller Docker build, 61 automated tests, and 167-resource Terraform IaC.</strong></p>

<p>
  <a href="https://github.com/prathameshlonare/Dorm-and-Dish/actions">
    <img src="https://github.com/prathameshlonare/Dorm-and-Dish/actions/workflows/ci.yml/badge.svg" alt="CI Pipeline" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License: MIT" />
  </a>
  <a href="https://prathameshlonare.me/dorm-dish/">
    <img src="https://img.shields.io/badge/Live%20Demo-prathameshlonare.me%2Fdorm--dish-2563eb?style=flat-square" alt="Live Demo" />
  </a>
</p>

<p>
  <a href="https://prathameshlonare.me/dorm-dish/"><strong>Live Demo ($0 Mock Mode)</strong></a>
  &middot;
  <a href="#key-metrics-at-a-glance">Metrics</a>
  &middot;
  <a href="docs/rca/README.md">RCA Reports</a>
  &middot;
  <a href="#screenshots">Screenshots</a>
</p>

</div>

Dorm & Dish started as a final-year B.Tech capstone project to help college students find verified PG rooms and mess services without broker fees. I then restructured and hardened it as a DevOps project with automated CI/CD, container security scanning, backend bug fixes and tests, least-privilege IAM, and modular Terraform Infrastructure as Code.

No live AWS services are kept running (`$0` cloud bill). The public demo runs directly in the browser using local mock data with 1-click **Student**, **Owner**, and **Admin** logins.

<div align="center">
  <img src="screenshots/architecture-diagram.jpg" alt="Dorm &amp; Dish Cloud and DevOps Architecture" width="900" />
</div>

## Key Metrics at a Glance

| Area | Result | How It Is Verified |
|---|---|---|
| **CI/CD Pipeline** | **4 / 4 jobs green in 1m 42s** | GitHub Actions on every push (Frontend, Backend, Docker + Trivy, Terraform) |
| **Docker Image Size** | **91.4% smaller** (`1.75 GB -> 151 MB` on disk; `310 MB -> 45.6 MB` content) | 2-stage Node + Nginx build compared against a single-stage baseline |
| **Security Scan** | **0 fixable CRITICAL / HIGH CVEs** | Trivy vulnerability scan fails the build on any fixable severe issue |
| **Automated Tests** | **61 checks passing** (`11` React Jest tests + `50` Node.js Lambda checks in `893 ms`) | Runs `node --check` on all 41 Lambdas plus unit and smoke tests |
| **Infrastructure as Code** | **167 AWS resources modeled** (`$0` cloud spend) | `terraform fmt -check`, `validate`, and `plan -var="offline_plan=true"` |
| **Incidents & Fixes** | **5 Root Cause Analysis (RCA) reports** | Real concurrency, runtime crash, security, Docker, and IaC bugs fixed and tested |

## What Was Built & Hardened

* **Clean Monorepo Structure:** Split the project into `frontend/` (React 18 + Tailwind), `backend/` (41 Node.js 22 Lambda functions + test suite), `infra/terraform/` (AWS infrastructure), and `.github/workflows/` (CI pipeline).
* **Container Optimization & Security (`frontend/Dockerfile`, `frontend/nginx.conf`):** Removed leftover template files and rebuilt the container as a 2-stage `node:20-alpine` to `nginx:alpine` image with Alpine security upgrades, `/health` monitoring, SPA route fallback, and `PUBLIC_URL=/` override so local Docker works alongside `/dorm-dish` portfolio hosting.
* **Backend Bug Fixes & Automated Testing (`backend/`):** Added a smoke test across all 41 Lambdas that caught a real cold-start import crash, fixed a missing sort key in review updates/deletes, replaced sequential booking updates with atomic DynamoDB transactions to prevent double-booking, and locked down S3 presigned image uploads.
* **Least-Privilege Terraform IaC (`infra/terraform/`):** Modeled all 7 DynamoDB tables (`Rooms`, `Mess`, `Bookings`, `Users`, `UserProfiles`, `ListingRatings`, `Reviews` + GSI), Cognito User Pool and role groups, private S3 uploads bucket, API Gateway, 41 Lambdas, and CloudWatch error alarms, replacing old wildcard `FullAccess` IAM policies with scoped resource permissions.

## Root Cause Analysis (RCA) Reports

Every real bug and architecture issue found during hardening is documented in [docs/rca/](docs/rca/README.md):

| Report | Problem Fixed | Impact |
|---|---|---|
| [RCA-01](docs/rca/01-non-atomic-room-booking-race.md) | Non-atomic room payment updates & mess lock bug | Prevents double-booking via atomic DynamoDB transactions (`409` on conflict) |
| [RCA-02](docs/rca/02-lambda-esm-import-crash-and-reviews-key.md) | Lambda ESM import crash & missing `Reviews` sort key | Catches runtime crashes across all 41 handlers and fixes composite-key queries |
| [RCA-03](docs/rca/03-s3-presigned-upload-validation-and-cors.md) | Unvalidated S3 upload paths, SVG risk & public bucket | Restricts uploads to safe raster images (`jpeg`/`png`/`webp`) and blocks public S3 reads |
| [RCA-04](docs/rca/04-docker-subpath-tailwind-and-cve-hardening.md) | Docker `/dorm-dish` asset break, Tailwind & CVEs | Fixes container asset loading, cuts disk size by `91.4%`, and passes Trivy (`0` severe CVEs) |
| [RCA-05](docs/rca/05-terraform-cognito-lambda-cycle-and-iam.md) | Terraform Cognito-Lambda cycle & wildcard IAM | Resolves dependency cycle (`167` planned resources) and enforces least-privilege IAM |

## Screenshots

| Student Login (1-Click Demo Roles) | Student Room Discovery |
|---|---|
| ![Login Page](screenshots/login.png) | ![Rooms Page](screenshots/rooms.png) |

| Room Details & Facilities | Mess & Tiffin Discovery |
|---|---|
| ![Room Detail](screenshots/room-detail.png) | ![Mess Page](screenshots/mess.png) |

| Owner Listing Management | Admin Analytics Dashboard |
|---|---|
| ![Owner Dashboard](screenshots/owner-dashboard.png) | ![Admin Dashboard](screenshots/admin-dashboard.png) |

## Quick Start

**1. Run the Frontend Locally (`$0` Demo Mode):**
```bash
git clone https://github.com/prathameshlonare/Dorm-and-Dish.git
cd Dorm-and-Dish/frontend
yarn install --frozen-lockfile
yarn start
```

**2. Run in Docker (Nginx + `/health` + SPA Routing):**
```bash
docker build -t dorm-multi frontend
docker run -d --name dorm-app -p 8080:80 dorm-multi
curl http://localhost:8080/health     # {"status":"ok"}
curl -I http://localhost:8080/rooms   # HTTP/1.1 200 OK
```

**3. Run Frontend & Backend Tests:**
```bash
# Frontend Jest suite (11 tests)
cd frontend
yarn test --watchAll=false --coverage

# Backend syntax check (41 handlers) + Node.js tests (50 checks)
cd ../backend
find lambda -name "*.mjs" -exec node --check {} +
yarn install --frozen-lockfile
yarn test
```

**4. Verify Terraform Plan Locally (`$0` AWS Credentials Needed):**
```bash
cd infra/terraform
terraform init
terraform fmt -check
terraform validate
terraform plan -var="offline_plan=true"
```

## Project Structure

```text
.github/workflows/ci.yml   # 4-job CI pipeline (Frontend, Backend, Docker+Trivy, Terraform)
backend/
  lambda/                  # 41 Node.js 22 AWS Lambda handlers
  tests/                   # All-handler import smoke tests & mocked AWS SDK unit tests
docs/rca/                  # 5 Root Cause Analysis (RCA) reports
frontend/
  src/ & public/           # React 18 + Tailwind app, offline mock engine, Jest tests
  Dockerfile & nginx.conf  # 2-stage production container (PUBLIC_URL=/ + apk upgrade)
infra/terraform/           # Modular HCL for 167 AWS resources (DynamoDB, S3, Cognito, IAM, API/Lambda, CloudWatch)
screenshots/               # Architecture diagram & UI screenshots
```

---

<div align="center">

**Author &amp; DevOps Engineering:** Prathamesh Lonare ([Portfolio](https://prathameshlonare.me/) &middot; [GitHub](https://github.com/prathameshlonare) &middot; [LinkedIn](https://www.linkedin.com/in/prathamesh-lonare21/))<br />
**B.Tech Capstone Team (Base App):** Swapnil Kumbhare, Sayukta Giradkar, Sakshi Kaurase, Sanchi Borkar &middot; **License:** [MIT](LICENSE)

</div>
