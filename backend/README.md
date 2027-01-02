# Backend Services

This directory contains a Docker Compose configuration for the backend services of my personal website. The individual services include:

- **PostgreSQL Database**: A relational database used by other services to store data.
- **Redis Cache**: An in-memory data structure store used for caching and improving performance.
- **Umami Analytics**: A self-hosted web analytics service that provides insights into website traffic and user behavior.

Start the backend services using the following command in the backend directory:

```bash
docker compose up -d
```

## PostgreSQL server

This server contains a database for Umami. There is an initialization script that creates the database and user with the appropriate permissions. This script should be automatically executed when the database container is first started, and it will only run if the database is empty.

## Umami

The Umami analytics service is available at `http://localhost:8081`. You can log in with the default credentials:

- Username: admin
- Password: umami

You will need to add a site in the Umami dashboard to start collecting analytics data. Use `localhost:4321` as the domain. Take note of the generated website ID, as you will need to add it to your `.env` file.
