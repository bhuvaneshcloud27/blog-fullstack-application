# Blog REST API (Spring Boot + MySQL)

A beginner-friendly CRUD REST API using Java 21, Spring Boot 4.2.0, Spring MVC, Spring Data JPA/Hibernate, MySQL 8.4, Flyway, Actuator and springdoc-openapi.

## Requirements

- JDK 21 (`java -version`)
- Maven 3.9 or newer (`mvn -version`)
- Docker Desktop / Docker Engine (recommended for the included MySQL container), or a local MySQL 8.x server

## 1. Start MySQL with Docker

```bash
cp .env.example .env
# Edit .env and change the example passwords before using this outside a local tutorial.
docker compose up -d
```

Wait for the MySQL container health check:

```bash
docker compose ps
```

The database `blog_db` and application user are created by the MySQL image from `.env` values.

### Use an existing local MySQL server instead

Create a database and user, then grant permissions:

```sql
CREATE DATABASE blog_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'blog_user'@'%' IDENTIFIED BY 'blog_password';
GRANT ALL PRIVILEGES ON blog_db.* TO 'blog_user'@'%';
FLUSH PRIVILEGES;
```

Set the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` environment variables to match your server. Flyway creates the `blog_posts` table on the first application start.

## 2. Run the API

```bash
mvn clean test
mvn spring-boot:run
```

Or build and run the executable JAR:

```bash
mvn clean package
java -jar target/blog-api-1.0.0.jar
```

The application listens on `http://localhost:8080` by default.

## 3. Useful URLs

| Purpose | URL |
|---|---|
| Swagger UI | http://localhost:8080/swagger-ui.html |
| OpenAPI JSON | http://localhost:8080/v3/api-docs |
| Health | http://localhost:8080/actuator/health |
| Info | http://localhost:8080/actuator/info |
| CRUD collection | http://localhost:8080/api/v1/posts |

## 4. API endpoints

| Method | Endpoint | Purpose | Success status |
|---|---|---|---|
| POST | `/api/v1/posts` | Create a post | 201 Created |
| GET | `/api/v1/posts?page=0&size=10` | List posts (paginated) | 200 OK |
| GET | `/api/v1/posts/{id}` | Get a post | 200 OK |
| PUT | `/api/v1/posts/{id}` | Replace a post | 200 OK |
| DELETE | `/api/v1/posts/{id}` | Delete a post | 204 No Content |

Example request body:

```json
{
  "title": "Learning Spring Boot",
  "content": "This is my first blog post.",
  "author": "Ada Lovelace",
  "published": true
}
```

Validation failures return HTTP 400 with field-level messages. A missing post returns HTTP 404.

## 5. Postman

Import both files from `postman/`:

1. `Blog-API.postman_collection.json`
2. `Blog-API.local.postman_environment.json`

Select the `Blog API - Local` environment and run the requests in order. The create request stores the created ID in the `postId` collection variable; later requests reuse it.

## 6. Database migrations

Flyway scripts live in `src/main/resources/db/migration` and use the naming pattern `V<number>__description.sql`. The first migration creates `blog_posts`. For future schema changes, add a new migration such as `V2__add_category.sql`; do not edit an already-applied migration in a shared environment.

Hibernate is configured with `ddl-auto=validate`, so it checks the schema without silently changing it.

## 7. Project structure

```text
src/main/java/com/example/blogapi/
  BlogApiApplication.java
  config/       OpenAPI configuration
  controller/   HTTP routes and request/response handling
  dto/          Request, response and error records
  entity/       JPA entity mapped to a table
  exception/    Not-found exception and global error handler
  repository/   Spring Data JPA interface
  service/      Business logic and transaction boundary
src/main/resources/
  application.properties
  db/migration/V1__create_blog_posts.sql
src/test/java/  Unit tests
postman/        Collection and local environment imports
```

See `../docs/Blog-Spring-Boot-Step-by-Step-Tutorial.docx` when this project is delivered in the full ZIP package, or open the standalone tutorial file beside this project.
