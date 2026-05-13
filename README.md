# TSM

TSM is a .NET 10 Web API that self-hosts a React + TypeScript front end.

## Backend

- Target framework: `net10.0`
- Login endpoint: `POST /api/auth/login`
- User management endpoints: `GET /api/users`, `POST /api/users`, `PUT /api/users/{id}`, `DELETE /api/users/{id}`
- Database: Microsoft SQL Server
- User table: `[dbo].[User]` with `Username` and `Password` columns
- Schema management: EF Core migrations in `src/TSM/Migrations`

The master user is configured in `appsettings.json` under `MasterUser`. On startup, the application applies pending EF Core migrations and seeds the configured master user.

## Frontend

The React app lives in `src/TSM/ClientApp`, calls `/api/auth/login`, and shows a responsive post-login shell with a left menu, header logout button, footer, and master user management page. During publish, the Vite production build is copied into the ASP.NET Core `wwwroot` output so the .NET app serves both the API and the React app.

## Run

1. Update `ConnectionStrings:DefaultConnection` and `MasterUser` in `src/TSM/appsettings.Development.json`.
2. Run the API:

   ```bash
   dotnet run --project src/TSM/TSM.csproj
   ```

3. Open `https://localhost:7001`.

For local React-only development, run:

```bash
cd src/TSM/ClientApp
npm install
npm run dev
```
