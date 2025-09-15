# S3 Remote - S3 Explorer

## Overview

S3 Remote is a full-stack web application that provides a user-friendly interface to manage files stored in an AWS S3 bucket. It allows users to upload, browse, search, rename, and delete files and folders directly from a modern web UI.

The backend is built with Go using the Gin web framework, exposing RESTful API endpoints to interact with AWS S3. The frontend is a React application using Material-UI components for a polished user experience.

---

## Features

- Upload files to AWS S3 with optional folder prefix
- Browse files and folders with pagination support
- Search files by name
- Rename files inline
- Delete files with confirmation
- Health check endpoint for backend status
- Configurable via environment variables for AWS credentials and server settings

---

## Technology Stack

- **Backend:** Go, Gin framework, AWS SDK v2 for Go
- **Frontend:** React, React Router, Material-UI, Axios
- **Storage:** AWS S3

---

## Prerequisites

- AWS account with an S3 bucket
- AWS Access Key ID and Secret Access Key with permissions to the bucket
- Go 1.18+ installed
- Node.js 16+ and npm/yarn installed

---

## Environment Variables

### Backend

Create a `.env` file in the `backend/` directory or set environment variables directly:

```env
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=your_aws_region
AWS_BUCKET=your_s3_bucket_name
PORT=8080
```

- `PORT` defaults to 8080 if not set.

### Frontend

Create a `.env` file in the `frontend/` directory with:

```env
VITE_API_URL=http://localhost:8080
```

Set `VITE_API_URL` to the backend server URL.

---

## Setup and Running

### Backend

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies and build:

```bash
go mod download
go build -o s3-remote
```

3. Run the backend server:

```bash
./s3-remote
```

The server will start on the configured port (default 8080).

### Frontend

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Start the development server:

```bash
npm run dev
# or
yarn dev
```

4. Open your browser and go to `http://localhost:3000` (default Vite port).

---

## Usage

- Use the file explorer UI to navigate folders by clicking folder names.
- Upload files using the "Upload File" button; files will be uploaded to the current folder.
- Search files by typing in the search box.
- Rename files by clicking the edit icon next to a file name, typing the new name, and pressing Enter.
- Delete files by clicking the delete icon and confirming the prompt.
- Pagination controls allow navigating through large file lists.

---

## API Endpoints

| Method | Endpoint          | Description                  |
|--------|-------------------|------------------------------|
| GET    | `/health`         | Health check endpoint         |
| POST   | `/files/upload`   | Upload a file (multipart)     |
| GET    | `/files`          | List files with pagination    |
| DELETE | `/files/delete`   | Delete a file by path         |
| PUT    | `/files/rename`   | Rename a file                 |

---

## Testing

Backend tests are located in `backend/tests/`. To run tests:

```bash
cd backend
go test ./...
```

---

## Project Structure

```
backend/          # Go backend source code
frontend/         # React frontend source code
```

---

## License

This project is open source and available under the MIT License.

---

## Contribution

Contributions are welcome! Please open issues or pull requests for improvements or bug fixes.

---

## Contact

For questions or support, please contact the project maintainer.
