# HRMS microservices

This project contains a React frontend and four Spring Boot services:

| Service | Port | Purpose |
| --- | ---: | --- |
| API gateway | 8030 | Public API entry point and service routing |
| Eureka | 8031 | Internal service registry |
| Employee and attendance | 8032 | Employee and attendance APIs |
| Payroll | 8033 | Payroll APIs |
| Web app | 8034 | Employee, attendance, and payroll dashboard |

The employee, attendance, and payroll APIs are available through the gateway. The web app uses the reference Hrms-project screens and is configured to send API requests through that gateway. Run the stack locally with Docker Compose, or use the same Compose deployment on an AWS EC2 Linux host.

## Run locally with Docker Compose

Requirements: Docker Desktop with the Compose plugin.

1. From this directory, create a local environment file: `Copy-Item .env.example .env` (PowerShell) or `cp .env.example .env` (Linux/macOS).
2. Set `MYSQL_ROOT_PASSWORD` in `.env` to a strong random password.
3. Start the services: `docker compose up --build -d`.
4. Follow startup logs with `docker compose logs -f`.
5. Open the web app at `http://localhost:8034`. The API gateway is also available at `http://localhost:8030`; employee/attendance routes use `/api/v1/**` and payroll routes use `/api/payroll/**`.

The web app and gateway ports are published. The database, Eureka registry, and internal service ports remain on the private Compose network. MySQL stores its data in the `mysql_data` volume. Back it up before removing that volume; `docker compose down -v` deletes the database.

## Deploy on AWS EC2

This is a self-managed single-host deployment suitable for a development or small demonstration environment. It is not a highly available production architecture.

1. Launch an Ubuntu EC2 instance with enough memory for four Java services and MySQL. Attach a static Elastic IP if you need a stable public address.
2. In the EC2 security group, allow SSH (port 22) only from your current IP. Allow TCP 8034 from the intended client IPs. Keep ports 3306, 8030, 8031, 8032, and 8033 private.
3. Install Docker Engine and its Compose plugin using the current official Docker instructions for Ubuntu.
4. Copy this `hrms_microservices` directory to the instance, for example with `scp -r`.
5. In the directory on EC2, create `.env` from `.env.example` and set a unique strong `MYSQL_ROOT_PASSWORD`. Keep `.env` private and out of version control.
6. Run `docker compose up --build -d` and inspect `docker compose ps` and `docker compose logs`.
7. Access the web app through `http://<EC2-public-IP>:8034` (or the Elastic IP). Configure HTTPS with a domain and a reverse proxy or load balancer before exposing real employee data.

For production, move MySQL to private Amazon RDS, store credentials in AWS Secrets Manager, terminate HTTPS with an Application Load Balancer, and use ECS or another managed container platform for service health, replacement, and scaling. The included Compose setup keeps MySQL on the EC2 host and does not provide TLS, automated backups, or high availability.

## Configuration

Database URLs, credentials, service ports, and Eureka URLs are configurable through environment variables. Do not put AWS credentials, database passwords, or production secrets in source control. The `.env.example` file contains a placeholder only.
