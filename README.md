# OutreachFlow – Backend

## Description

OutreachFlow is a multi-tenant outreach management platform built using NestJS, Node.js, TypeScript, and MongoDB.

The backend provides RESTful APIs to support authentication, workspace management, user management, contact management, email templates, campaigns, and dashboard analytics.

It follows a modular architecture with controllers, services, and repositories to maintain separation of concerns, scalability, and maintainability.

## Technologies Used

- Node.js
- NestJS
- TypeScript
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Nodemailer
- Cloudinary
- Class Validator
- Class Transformer

## Architecture

The backend follows a modular and layered architecture.

- **Modules:** Organize application features into independent functional units.
- **Controllers:** Handle incoming HTTP requests and return API responses.
- **Services:** Contain business logic and coordinate application operations.
- **Repositories:** Handle database operations and data access.
- **Schemas:** Define MongoDB document structures using Mongoose.
- **DTOs:** Validate and transfer request data.

### Multi-Tenant Architecture

OutreachFlow follows a multi-tenant architecture where multiple workspaces operate within a shared application and database.

- A Super Admin manages the platform and creates workspaces.
- Workspace users can access their assigned workspaces.
- Workspace membership determines the user's role and access permissions.
- Workspace-specific data is isolated using workspace identifiers.
- Users can belong to multiple workspaces with different roles.

## Key Functionalities

### 1. Authentication and Authorization

- Super Admin authentication.
- JWT-based authentication.
- Password hashing and verification.
- Email activation and verification.
- Forgot password and reset password functionality.
- Role-based and route-based access control.

### 2. Workspace Management

- Create and manage workspaces.
- Assign users to workspaces.
- Manage workspace memberships.
- Support multiple workspaces within the same platform.

### 3. User Management

- Create workspace users.
- Assign workspace roles.
- Manage user activation status.
- Retrieve workspace user details.
- Manage user profiles.

### 4. Contact Management

- Create, update, retrieve, and delete contacts.
- Manage contact information.
- Categorize contacts using tags.
- Maintain workspace-specific contact records.

### 5. Email Template Management

- Create and manage email templates.
- Support text-based and image-based templates.
- Upload template images using Cloudinary.
- Store template content for campaign usage.

### 6. Campaign Management

- Create and manage email campaigns.
- Associate campaigns with email templates and contacts.
- Support campaign statuses:
    - Draft
    - Running
    - Completed
- Store campaign message snapshots.
- Track message delivery statuses such as pending, sent, and failed.
- Send campaign emails using Nodemailer.

### 7. Dashboard and Analytics

- Retrieve workspace dashboard statistics.
- Display campaign and contact summaries.
- Generate date-range-based dashboard data.
- Provide information for dashboard charts and reports.

## Project Structure

    outreachflow-backend/
    │
    ├── src/
    │   ├── auth/
    │   ├── users/
    │   ├── workspaces/
    │   ├── workspace-members/
    │   ├── contacts/
    │   ├── templates/
    │   ├── campaigns/
    │   ├── home/
    │   ├── email/
    │   │
    │   ├── common/
    │   │   ├── decorators/
    │   │   ├── guards/
    │   │   ├── repositories/
    │   │   └── ...
    │   │
    │   ├── config/
    │   ├── app.module.ts
    │   └── main.ts
    │
    ├── test/
    ├── .env.example
    ├── .gitignore
    ├── nest-cli.json
    ├── package.json
    ├── tsconfig.json
    └── README.md

_Note: The structure represents the main application modules. Individual files and folders may vary as the project evolves._

## Installation

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

    git clone <repository-url>

### 2. Navigate to the Project Directory

    cd outreachflow-backend

### 3. Install Dependencies

    npm install

### 4. Configure Environment Variables

Create a `.env` file in the root directory and configure the required environment variables.

    PORT=3000

    MONGODB_URI=your_mongodb_connection_string

    JWT_SECRET=your_jwt_secret
    JWT_EXPIRES_IN=your_jwt_expiration

    SMTP_HOST=your_smtp_host
    SMTP_PORT=your_smtp_port
    SMTP_USER=your_smtp_username
    SMTP_PASS=your_smtp_password

    CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
    CLOUDINARY_API_KEY=your_cloudinary_api_key
    CLOUDINARY_API_SECRET=your_cloudinary_api_secret

_Note: These are example configuration values. Refer to the actual application configuration for the exact environment variable names and required values. Never commit your `.env` file or expose credentials._

### 5. Run the Application

Start the application in development mode:

    npm run start:dev

Build the application:

    npm run build

Run the application in production mode:

    npm run start:prod

The backend runs at:

    http://localhost:3000

The global API prefix is:

    http://localhost:3000/api

## API Overview

The backend exposes RESTful APIs for the following modules:

| Module            | Description                                         |
| ----------------- | --------------------------------------------------- |
| Auth              | Authentication, activation, and password management |
| Users             | User profiles and user management                   |
| Workspaces        | Workspace creation and management                   |
| Workspace Members | Workspace membership and role management            |
| Contacts          | Contact management                                  |
| Templates         | Email template management and image uploads         |
| Campaigns         | Campaign creation, execution, and tracking          |
| Home              | Dashboard statistics and analytics                  |

All API endpoints use the `/api` global prefix.

## Frontend Integration

The backend is integrated with two separate Angular applications:

| Application    | Local URL             |
| -------------- | --------------------- |
| Admin Frontend | http://localhost:4200 |
| User Frontend  | http://localhost:4201 |

Both frontend applications communicate with the same NestJS backend.

CORS is configured to allow requests from the authorized frontend origins.

## Available Scripts

| Command              | Description                          |
| -------------------- | ------------------------------------ |
| `npm install`        | Install project dependencies         |
| `npm run start`      | Start the application                |
| `npm run start:dev`  | Start in development mode with watch |
| `npm run build`      | Build the application                |
| `npm run start:prod` | Run the production build             |
| `npm run test`       | Run unit tests                       |
| `npm run test:e2e`   | Run end-to-end tests                 |
| `npm run test:cov`   | Generate test coverage               |

## Contributing

Contributions are welcome.

To contribute to this project, follow these steps:

1. Fork the repository.
2. Clone the forked repository to your local machine.
3. Create a new feature branch.

       git checkout -b feature/your-feature-name

4. Install the project dependencies.

       npm install

5. Implement your changes.
6. Test your changes locally.
7. Stage the modified files.

       git add .

8. Commit your changes with a meaningful commit message.

       git commit -m "feat: Add your feature description"

9. Push your changes to your forked repository.

       git push origin feature/your-feature-name

10. Open a Pull Request describing your changes.
