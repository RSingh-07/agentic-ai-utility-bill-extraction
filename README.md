# Zero Carbon One – AI-Powered Utility Bill Extraction Platform

<p align="center">

<img src="https://img.shields.io/badge/Node.js-22-green?logo=node.js">
<img src="https://img.shields.io/badge/React-Vite-blue?logo=react">
<img src="https://img.shields.io/badge/Express.js-Backend-black?logo=express">
<img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb">
<img src="https://img.shields.io/badge/BullMQ-Queue-red">
<img src="https://img.shields.io/badge/Redis-Cache-red?logo=redis">
<img src="https://img.shields.io/badge/Ollama-LLM-blue">
<img src="https://img.shields.io/badge/Tesseract-OCR-orange">
<img src="https://img.shields.io/badge/Docker-Compose-blue?logo=docker">

</p>

<p align="center">

AI Powered • Hybrid OCR • BullMQ Queue • Human Review • Registry Pattern • React • Node.js • MongoDB

</p>

| Feature | Status |
|---------|--------|
| Electricity Bills | ✅ Implemented |
| OCR | ✅ Hybrid |
| Classification | ✅ AI |
| Extraction | ✅ AI |
| Validation | ✅ |
| Human Review | ✅ |
| Background Queue | ✅ |
| Docker | ✅ |
| Multiple Bill Types | 🚧 Future |

# Table of Contents

- [Project Overview](#project-overview)
- [Assignment Objectives](#assignment-objectives)
- [Scope of Implementation](#scope-of-implementation)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Why These Technologies Were Chosen](#why-these-technologies-were-chosen)
- [High-Level Architecture](#high-level-architecture)
- [Design Principles](#design-principles)
- [Project Folder Structure](#project-folder-structure)
- [UI Walkthrough](#ui-walkthrough)
- [Setup Instructions](#setup-instructions)
  - [Prerequisites](#prerequisites)
  - [Docker Setup](#option-a--docker-setup-recommended)
  - [Local Development](#option-b--local-development)
  - [Environment Variables](#environment-variables)
  - [Running the Complete System](#running-the-complete-system)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Processing Status Values](#processing-status-values)
- [Approval Workflow](#approval-workflow)
- [Processing Pipeline](#processing-pipeline)
- [Complete Processing Flow](#complete-processing-flow)
- [Engineering Decisions](#engineering-decisions)
- [Security Considerations](#security-considerations)
- [Trade-offs](#trade-offs)
- [Challenges Faced During Development](#challenges-faced-during-development)
- [Bugs Fixed During Development](#bugs-fixed-during-development)
- [Edge Cases Handled](#edge-cases-handled)
- [Testing](#testing)
- [Performance Characteristics](#performance-characteristics)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)
- [Lessons Learned](#lessons-learned)
- [Conclusion](#conclusion)
- [License](#license)
- [Acknowledgements](#acknowledgements)

> Full Stack AI-powered document processing system for automatic utility bill extraction using Optical Character Recognition (OCR), Large Language Models (LLMs), and an asynchronous document processing pipeline.

---

<p align="center">
<img src="./docs/gif_github.gif" width="900">
</p>

> **Demo Flow**
>
> Upload → Queue → OCR → Classification → Extraction → Validation → Review → Approval

---

# Project Overview

This project is my submission for the **Zero Carbon One Utility Bill Extraction Assignment**.

The objective of the assignment is to build a complete end-to-end application capable of processing utility bills by automatically extracting structured information from uploaded documents using Optical Character Recognition (OCR), Artificial Intelligence, and an Agentic workflow.

Manufacturing organizations receive thousands of utility bills every year in different layouts and formats. Manually reading each document and entering information into enterprise systems is repetitive, time-consuming, and prone to human error.

The purpose of this project is to automate that workflow by creating a document processing pipeline that:

- accepts uploaded utility bills,
- extracts readable text,
- identifies the document type,
- extracts structured information,
- validates extracted data,
- allows human review,
- stores approved information inside MongoDB.

Although the assignment mentions several different document categories (Electricity, Diesel, Coal, Water, LPG, etc.), this implementation focuses on **Electricity Bills**. Rather than partially implementing every document type, the project was designed so that additional document types can be added later with minimal code changes.

The architecture prioritizes modularity, maintainability, and extensibility while following a layered backend design and asynchronous processing using BullMQ.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Assignment Objectives

The assignment required the development of a complete AI-powered utility bill processing platform capable of:

- Uploading PDF and image documents
- Performing OCR
- Identifying document category
- Detecting vendor information
- Extracting structured fields
- Validating extracted data
- Allowing manual corrections
- Storing approved output
- Processing documents asynchronously using BullMQ
- Running entirely through Docker

This project implements these requirements for Electricity Bills while designing the remaining architecture to support future document types without requiring major architectural modifications.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Scope of Implementation

While the assignment described multiple utility bill categories, I deliberately prioritized implementing one complete end-to-end workflow for Electricity Bills instead of partially implementing every document type. This allowed more time to improve architecture, validation, robustness, and maintainability.

The project fully implements the complete processing pipeline for **Electricity Bills**, including:

- Hybrid OCR
- AI-based document classification
- Vendor detection
- Structured field extraction
- Validation layer
- Human review
- Approval workflow
- MongoDB persistence
- Queue-based background processing

The remaining document types are intentionally left as future extensions. The backend architecture already supports adding them through the registry pattern without requiring changes to the overall pipeline.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Key Features

## Document Upload

- Single file upload
- Multiple file upload
- PDF support
- PNG support
- JPG support
- JPEG support
- Secure server-side validation using Multer
- Background job creation after upload

---

## Hybrid OCR Pipeline

The OCR pipeline follows a hybrid strategy.

1. Attempt direct text extraction from PDF.
2. Measure text quality.
3. If insufficient text is extracted:
   - Convert PDF pages into images.
   - Run OCR using Tesseract.
4. Combine extracted text into a single document.

This approach improves both performance and OCR accuracy.

---

## AI-Based Document Classification

After OCR, the extracted text is processed using a locally hosted Large Language Model through Ollama.

The classifier identifies:

- Document Type
- Vendor

Unsupported document types are handled gracefully without crashing the pipeline.

---

## AI-Based Structured Extraction

Once the document has been classified, the extraction stage selects the correct extractor using a registry pattern.

For Electricity Bills, the system extracts fields including:

- Utility Provider
- Consumer Number
- Account Number
- Billing Period
- Bill Date
- Due Date
- Units Consumed
- Contract Demand
- Maximum Demand
- Total Amount
- GST Amount

The extraction pipeline is designed so that adding a new document type only requires creating a new extractor module and registering it.

---

## Validation Layer

After extraction, the system validates the generated data before presenting it to the user.

Current validation includes:

- Missing mandatory fields
- Invalid numeric values
- Negative consumption
- Duplicate invoice detection
- Values that do not appear in the original OCR text
- Suspicious extraction results

Validation warnings are displayed instead of automatically rejecting the document, allowing a human reviewer to make the final decision.

---

## Human Review Workflow

The application includes a dedicated review screen where users can:

- Review extracted information
- Edit incorrect values
- Save corrections
- Approve final data

This ensures that AI-generated output remains human-verifiable before being stored as approved information.

---

## Background Processing

Document processing occurs asynchronously.

Instead of executing OCR and AI processing during the upload request, uploaded documents are placed into a BullMQ queue.

A dedicated worker process performs:

- OCR
- Classification
- Extraction
- Validation

This keeps the API responsive while allowing long-running AI tasks to execute independently.

---

## REST API

The backend exposes RESTful endpoints for:

- Uploading documents
- Listing bills
- Fetching bill details
- Polling processing status
- Updating extracted fields
- Approving reviewed documents

The frontend communicates exclusively through these APIs.

---

## MongoDB Storage

Each uploaded document stores:

- Original file information
- OCR output
- Classification results
- Extracted fields
- Validation warnings
- Processing status
- Approval status
- User modifications
- Processing timestamps

The database therefore contains both intermediate pipeline information and the final approved result.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Technology Stack

| Layer | Technology | Reason for Selection |
|--------|------------|---------------------|
| Frontend | React + Vite | Fast development experience and component-based architecture required by the assignment. |
| Routing | React Router | Supports multiple application pages such as Upload, Status, Review, and Bills List. |
| HTTP Client | Axios | Simplifies API communication and upload progress tracking. |
| Backend | Node.js + Express | Lightweight and widely used backend framework suitable for REST APIs. |
| Database | MongoDB with Mongoose | Flexible schema suitable for multiple utility bill formats and dynamic extracted fields. |
| Queue | BullMQ + Redis | Enables asynchronous background processing and prevents long-running OCR tasks from blocking API requests. |
| OCR | pdf-parse, Tesseract.js, pdf2pic | Supports both digital PDFs and scanned documents through a hybrid OCR strategy. |
| AI Model | Ollama (llama3.2) | Provides locally hosted LLM inference without relying on paid cloud APIs. |
| File Upload | Multer | Secure multipart file upload handling with server-side validation. |
| Containerization | Docker & Docker Compose | Simplifies deployment and satisfies assignment requirements. |

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Why These Technologies Were Chosen

## React

React was selected because it provides reusable UI components and efficient state management. The application contains multiple pages with changing states such as upload progress, processing status, review forms, and validation warnings, making React an appropriate choice.

---

## Node.js and Express

Express provides a lightweight REST API framework while Node.js supports asynchronous programming, making it suitable for coordinating background processing with BullMQ.

---

## MongoDB

The extracted fields differ depending on the document type.

Instead of creating numerous relational tables with nullable columns, MongoDB allows flexible document structures while still supporting indexing and efficient querying.

---

## BullMQ and Redis

OCR and AI processing require several seconds to complete.

Executing these operations during the upload request would increase response time significantly.

Using BullMQ separates uploading from processing, resulting in a faster user experience and a more scalable architecture.

---

## Ollama

Instead of relying on cloud APIs for every extraction request, the project uses Ollama to run the language model locally.

This approach provides:

- lower operational cost,
- offline capability,
- faster experimentation,
- improved privacy,
- no API usage limits during development.

---

## Docker

Docker ensures that every dependency required by the project can be started consistently across different environments.

Instead of manually installing multiple services, Docker Compose launches the complete application stack using a single command.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# High-Level Architecture

## High-Level System Architecture

```mermaid
flowchart LR
subgraph Client
    User[User]
    React[React Frontend]
end
subgraph Backend
    API[Express REST API]
    Upload[Multer Upload Validation]
end
subgraph Queue_System["Queue System"]
    Redis[(Redis)]
    Worker[BullMQ Worker]
end
subgraph Processing
    OCR[Hybrid OCR]
    Classifier[Classification Agent]
    Registry[Extractor Registry]
    Validator[Validation Layer]
end
subgraph AI
    Ollama[Ollama llama3.2]
end
subgraph Database
    Mongo[(MongoDB)]
end
User --> React
React --> API
API --> Upload
Upload --> Mongo
API --> Redis
Redis --> Worker
Worker --> OCR
OCR --> Classifier
Classifier --> Ollama
Ollama --> Classifier
Classifier --> Registry
Registry --> Validator
Validator --> Mongo
Mongo --> React
```

The separation between the API and the worker ensures that expensive OCR and AI operations do not block incoming client requests. Each processing stage updates the database so that the frontend can continuously monitor document progress.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Design Principles

- Layered Architecture
- Single Responsibility Principle
- Registry Pattern
- Human-in-the-loop AI
- Asynchronous Processing
- Separation of Concerns
- Open-Closed Principle

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Project Folder Structure

```
📦 backend
 ┣ 📂agents
 ┃ ┣ 📜classifier.js
 ┃ ┣ 📜documentAnalysisAgent.js
 ┃ ┣ 📜ocrAgent.js
 ┃ ┣ 📂extractors
 ┃ ┗ 📂validators
 ┣ 📂config
 ┃ ┣ 📜db.js
 ┃ ┗ 📜queue.js
 ┣ 📂controllers
 ┣ 📂middlewares
 ┣ 📂models
 ┣ 📂routes
 ┣ 📂services
 ┣ 📂workers
 ┣ 📂uploads
 ┣ 📜server.js
 ┗ 📜package.json

📦 frontend
 ┣ 📂src
 ┃ ┣ 📂api
 ┃ ┣ 📂components
 ┃ ┣ 📂pages
 ┃ ┣ 📜App.jsx
 ┃ ┗ 📜main.jsx

📦 docker-compose.yml
📦 README.md
```

The backend follows a layered architecture by separating routing, controllers, business logic, AI agents, and worker processes. This improves maintainability and allows individual components to evolve independently.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# UI Walkthrough

The application provides a simple workflow that guides the user from bill upload through AI extraction, validation, review, and approval.

---

# Live Processing Demo

<p align="center">
<img src="docs/demo.gif" width="900">
</p>

The following GIF demonstrates the complete lifecycle of a utility bill from upload through approval.

---

## 1. Upload Bill

Users can upload one or multiple utility bills in supported formats.

Supported formats:

- PDF
- PNG
- JPG

After selecting files, the upload request is sent to the backend where every bill is stored and queued for asynchronous processing.

<p align="center">
<img src="docs/screenshots/upload-page.png" width="900">
</p>

---

## 2. Processing Pipeline

Immediately after upload, the frontend redirects to a processing screen.

The backend updates the bill status as every stage completes.

Typical stages include:

- Identifying document type
- OCR extraction
- AI field extraction
- Validation
- Ready for review

| Document Classification | OCR Processing |
|---|---|
| ![](docs/screenshots/processing-identification.png) | ![](docs/screenshots/processing-ocr.png) |

| AI Extraction & Validation |
|---|
| ![](docs/screenshots/processing-processing.png) |

---

## 3. Bills Dashboard

Once processing finishes, every uploaded document appears in the dashboard.

The dashboard supports:

- Filename search
- Document type filtering
- Processing status filtering
- Approval status filtering
- Review/View action

<p align="center">
<img src="docs/screenshots/all-bills.png" width="900">
</p>

---

## 4. Human Review Screen

Before approval, extracted fields can be reviewed and corrected manually.

This page also displays validation warnings generated by the AI pipeline.

Example:

- Duplicate bill detection
- Missing mandatory fields
- Incorrect formats

<p align="center">
<img src="docs/screenshots/review-page.png" width="900">
</p>

---

## 5. Bill Approval

Once the extracted information has been verified, the reviewer can approve the bill.

Approved bills are marked as completed and become available for downstream workflows.

<p align="center">
<img src="docs/screenshots/approval-success.png" width="900">
</p>

### Quick Reference: All Screenshots

| Upload | Processing |
|---------|------------|
| ![](docs/screenshots/upload-page.png) | ![](docs/screenshots/processing-identification.png) |

| Bills | Review |
|---------|--------|
| ![](docs/screenshots/all-bills.png) | ![](docs/screenshots/review-page.png) |

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Setup Instructions

The application can be executed either through Docker (recommended) or by running each service locally. Docker provides the easiest setup because it starts all required services with a single command.

<details>
<summary><b>Click to expand installation steps</b></summary>

---

# Prerequisites

Before running the application, ensure the following software is installed.

## For Docker Setup (Recommended)

- Docker Desktop
- Docker Compose

---

## For Local Development

- Node.js (v18 or later)
- MongoDB
- Redis
- Ollama
- GraphicsMagick
- Ghostscript

The Ollama model must also be downloaded before running the application.

---

# Option A — Docker Setup (Recommended)

The assignment specifically requires Docker support. The project includes Dockerfiles and a Docker Compose configuration that starts the complete application stack.

Clone the repository:

```bash
git clone <repository-url>
cd <repository-folder>
```

Build and start all containers:

```bash
docker compose up --build
```

The first build may take several minutes depending on the internet connection.

---

## Pull the AI Model (One-Time Setup)

Large language models are intentionally **not included** inside the Docker image because model weights are several gigabytes in size.

After the containers start successfully, execute:

```bash
docker compose exec ollama ollama pull llama3.2
```

This downloads the required model only once. It's worth double-checking the exact Ollama image version pinned in `docker-compose.yml` actually works on your machine before relying on this step — see the note under Trade-offs below.

---

## Open the Application

Frontend

```
http://localhost:8080
```

Backend API

```
http://localhost:5000
```

---

# Option B — Local Development

If Docker is unavailable, the project can also be executed manually.

## Step 1

Clone the repository.

```bash
git clone <repository-url>
cd <repository-folder>
```

---

## Step 2

Install backend dependencies.

```bash
cd backend
npm install
```

---

## Step 3

Install frontend dependencies.

```bash
cd ../frontend
npm install
```

---

## Step 4

Create the backend environment file.

Copy

```
backend/.env.example
```

to

```
backend/.env
```

---

## Step 5

Start MongoDB.

---

## Step 6

Start Redis.

---

## Step 7

Start Ollama.

Download the required model.

```bash
ollama pull llama3.2
```

---

## Step 8

Run the backend server.

```bash
cd backend
npm run dev
```

---

## Step 9

Run the worker process.

The worker is a separate application responsible for OCR and AI processing.

```bash
cd backend
npm run worker
```

---

## Step 10

Run the frontend.

```bash
cd frontend
npm run dev
```

---

## Step 11

Open

```
http://localhost:5173
```

---

# Environment Variables

The backend uses environment variables to avoid hardcoding configuration values.

Example:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/billsdb
REDIS_HOST=localhost
REDIS_PORT=6379
OLLAMA_BASE_URL=http://localhost:11434/v1
OLLAMA_MODEL=llama3.2
```

---

## Environment Variable Explanation

| Variable | Description |
|-----------|-------------|
| PORT | Express server port |
| MONGO_URI | MongoDB connection string |
| REDIS_HOST | Redis server hostname |
| REDIS_PORT | Redis server port |
| OLLAMA_BASE_URL | OpenAI-compatible Ollama endpoint |
| OLLAMA_MODEL | Model used for classification and extraction |

Environment variables make the application portable across local development, Docker containers, and production deployments.

Note: when running through Docker Compose, these same variable names are set directly in `docker-compose.yml`'s `environment:` section, using Compose service names (`mongo`, `redis`, `ollama`) instead of `localhost` — the exact same application code runs correctly in both contexts because only the environment, not the code, changes between them.

---

# Running the Complete System

When running locally, **three separate terminals** are required.

### Terminal 1

Backend API

```bash
cd backend
npm run dev
```

---

### Terminal 2

BullMQ Worker

```bash
cd backend
npm run worker
```

---

### Terminal 3

Frontend

```bash
cd frontend
npm run dev
```

---

The backend and worker are intentionally separate processes.

The backend handles HTTP requests while the worker performs CPU-intensive OCR and AI operations.

</details>

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# API Documentation

## API Summary

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/bills/upload` | Upload bills |
| GET | `/api/bills` | List bills |
| GET | `/api/bills/:id` | Bill details |
| GET | `/api/bills/:id/status` | Processing status |
| PATCH | `/api/bills/:id` | Update fields |
| POST | `/api/bills/:id/approve` | Approve bill |

The backend follows REST principles.

---

## Upload Bills

### Endpoint

```
POST /api/bills/upload
```

### Purpose

Uploads one or more utility bills and creates background processing jobs.

---

### Request

```
Content-Type:
multipart/form-data
```

Field name:

```
files
```

Supports:

- PDF
- PNG
- JPG
- JPEG

---

### Success Response

```json
{
  "uploaded": [
    {
      "billId": "665fe123..."
    }
  ]
}
```

Status Code

```
201 Created
```

---

### Possible Errors

| Status | Reason |
|----------|---------|
| 400 | No file uploaded |
| 400 | Unsupported file type |
| 500 | Internal server error |

---

# List Bills

### Endpoint

```
GET /api/bills
```

### Purpose

Returns all uploaded bills.

---

### Success Response

```json
[
  {
    "_id": "...",
    "documentType": "electricity_bill",
    "status": "validated"
  }
]
```

---

# Get Bill Details

### Endpoint

```
GET /api/bills/:id
```

### Purpose

Returns complete information for a single bill.

---

### Success Response

```json
{
    "...":"..."
}
```

---

### Errors

| Status | Reason |
|----------|---------|
|400|Invalid ObjectId|
|404|Bill not found|

---

# Poll Processing Status

### Endpoint

```
GET /api/bills/:id/status
```

### Purpose

Returns only the current processing status.

This lightweight endpoint is continuously polled by the frontend while processing is in progress.

Example

```json
{
    "status":"validated"
}
```

Using a dedicated status endpoint reduces unnecessary database reads and network traffic compared to repeatedly requesting the entire bill document.

---

# Update Extracted Fields

### Endpoint

```
PATCH /api/bills/:id
```

### Purpose

Allows users to modify extracted fields after manual review.

---

### Example Request

```json
{
    "extractedFields":{
        "consumerNumber":"12345678",
        "totalAmount":5200
    }
}
```

Only the modified fields need to be sent.

The backend merges updated fields with existing extracted data rather than replacing the complete object.

**Note:** this endpoint only merges `extractedFields` — it does not re-run the validation agent. If a correction fixes the exact problem an existing warning was flagging, that warning will still be present in `validationWarnings` until validation is explicitly re-triggered (see Limitations).

---

### Success Response

```json
{
    "success":true,
    "bill":{
        "...":"..."
    }
}
```

---

# Approve Bill

### Endpoint

```
POST /api/bills/:id/approve
```

### Purpose

Marks a reviewed bill as approved.

---

### Success Response

```json
{
    "success":true,
    "bill":{
        "...":"..."
    }
}
```

---

### Possible Errors

| Status | Reason |
|----------|---------|
|404|Bill not found|
|409|Bill already approved|

Returning **409 Conflict** prevents accidental duplicate approvals caused by repeated button clicks or multiple requests.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Database Schema

The application stores all information inside a single MongoDB collection named:

```
bills
```

```mermaid
erDiagram
BILL {
string id
string originalFilename
string storedPath
string documentType
string vendor
string ocrText
string extractionMethod
json extractedFields
json validationWarnings
string status
string approvalStatus
datetime createdAt
datetime updatedAt
}
```

The schema is intentionally flexible because different utility bill categories contain different fields.

---

## Main Fields

| Field | Type | Purpose |
|---------|------|----------|
| originalFilename | String | Original uploaded filename |
| storedPath | String | Physical upload location |
| documentType | String | Classified document type |
| vendor | String | Vendor identified by AI |
| ocrText | String | OCR output |
| extractionMethod | String | Direct PDF or OCR |
| extractedFields | Mixed | Structured extracted values |
| validationWarnings | Array | Validation results |
| status | Enum | Current processing stage |
| approvalStatus | Enum | Pending or Approved |
| uploadedBy | ObjectId | Reserved for future RBAC |
| createdAt | Date | Upload timestamp |
| updatedAt | Date | Last modification timestamp |

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Processing Status Values

Each document moves through predefined processing stages, tracked by the `status` field:

```
queued → ocr_done → classified → extracted → validated
```

If OCR succeeds but produces insufficient readable text, `status` becomes `ocr_insufficient` and the pipeline stops there rather than continuing into classification. If the document type isn't recognized, `status` becomes `unsupported_document_type`. If any stage throws an unexpected error, `status` becomes `failed`.

The `status` enum also defines a `reviewed` value, reserved for a future state where a human has looked at a bill but not yet approved it — no code path currently sets this value automatically; right now, review and approval are represented entirely by the separate `approvalStatus` field described below.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Approval Workflow

Approval status is intentionally stored separately from processing status, in its own field: `approvalStatus` (`pending` / `approved`).

- `status` tracks how far the automated pipeline got (OCR, classification, extraction, validation).
- `approvalStatus` tracks whether a human has confirmed the final data.

Approving a bill only changes `approvalStatus` — it does not change `status`. This means a bill's `status` can remain at `validated` even after it has been approved; `approvalStatus` is the field that reflects the human decision, not `status`.

This separation avoids mixing technical processing with business approval and makes future workflow extensions (for example, a genuine "reviewed but not yet approved" intermediate state) easier to add later without touching the pipeline's own status tracking.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Processing Pipeline

The document processing pipeline is the core component of this application. Instead of processing uploaded files synchronously inside the API request, the application follows an asynchronous pipeline where each stage performs one well-defined responsibility.

```mermaid
flowchart TD
A[Upload Utility Bill]
A --> B[Validate File]
B --> C[Store File]
C --> D[Create Bill Record]
D --> E[Push Job to BullMQ]
E --> F[Worker Picks Job]
F --> G[Attempt Direct PDF Extraction]
G --> H{Enough Text?}
H -->|Yes| I[Continue]
H -->|No| J[Convert PDF Pages to Images]
J --> K[Tesseract OCR]
K --> I
I --> L[Classify Document]
L --> M[Select Extractor using Registry]
M --> N[Extract Structured Fields]
N --> O[Validate Data]
O --> P[Store Results - status: validated]
P --> Q[Frontend Polling]
Q --> R[Review Screen]
R --> S[User Corrections]
S --> T[Approve - sets approvalStatus only]
T --> U[Completed]
```

*Note: everything from "Review Screen" onward is a UI/user flow, not a change to the `status` field — the pipeline's own automated stages end at `validated`, and approval is tracked independently via `approvalStatus`, as explained above.*

This design improves scalability, simplifies debugging, and allows each processing stage to be extended independently.

Each stage performs only one responsibility before passing its output to the next stage.

This separation follows the Single Responsibility Principle and makes the pipeline easier to maintain.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Complete Processing Flow

## Step 1 — File Upload

The user uploads one or more utility bills through the React application.

The frontend sends a multipart/form-data request to the backend.

Example:

```
POST /api/bills/upload
```

The upload request contains only the file.

No OCR or AI processing happens during this HTTP request.

---

## Step 2 — File Validation

Before accepting the upload, the backend validates:

- supported file type
- MIME type
- upload size
- presence of uploaded files

Invalid files are rejected immediately.

Performing validation before saving files prevents unnecessary storage usage and avoids creating invalid processing jobs.

---

# Step 3 — File Storage

Once validated, Multer stores the uploaded document inside the uploads directory.

The backend then creates a MongoDB document containing metadata such as:

- filename
- upload path
- upload timestamp
- initial processing status

Example initial state:

```
status = queued
approvalStatus = pending
```

At this point, no OCR has been performed.

---

# Step 4 — Queue Creation

Instead of processing immediately, the backend creates a BullMQ job.

The uploaded file is represented by its database identifier.

Example:

```
Job
↓
billId
↓
Worker
```

The HTTP request finishes immediately after the job is created.

The user receives a response without waiting for OCR or AI processing.

This significantly improves user experience because OCR and LLM inference may require several seconds.

---

# Step 5 — Worker Processing

The BullMQ worker continuously listens for new jobs.

When a job becomes available, the worker retrieves:

- billId
- file path

The worker then starts the document analysis pipeline.

Unlike the API server, the worker performs CPU-intensive tasks without affecting API responsiveness.

---

# Hybrid OCR Strategy

OCR is responsible for converting uploaded documents into readable text.

However, not every PDF requires OCR.

Many PDFs already contain embedded text.

Running OCR on every document would unnecessarily increase processing time.

Therefore, this project follows a hybrid OCR strategy.

---

## Phase 1 — Direct Text Extraction

The application first attempts direct PDF parsing.

```
PDF
↓
pdf-parse
↓
Extract Text
```

If readable text is available, no OCR is performed.

Advantages:

- faster
- higher accuracy
- preserves formatting
- lower CPU usage

---

## Phase 2 — OCR Quality Check

After direct extraction, the application evaluates whether the extracted text is sufficient.

Examples of insufficient text include:

- scanned PDFs
- image-only PDFs
- blank output
- extremely short text

If the extracted content is considered unreliable, the pipeline switches to OCR.

---

## Phase 3 — Image Conversion

Scanned PDFs cannot be processed directly by Tesseract.

Each page is converted into an image.

```
PDF
↓
pdf2pic
↓
Images
```

---

## Phase 4 — OCR using Tesseract

Each generated image is processed using Tesseract.

```
Image
↓
Tesseract OCR
↓
Extracted Text
```

Multiple pages are combined into one document.

---

## OCR Output

The final OCR output is stored in MongoDB.

```
ocrText
```

The application also records how the text was obtained.

```
extractionMethod
↓
direct
or
ocr
```

This information is useful during manual review because OCR-derived text may require additional verification.

---

# Why Hybrid OCR Was Chosen

Always running OCR would have several disadvantages.

- slower processing
- higher CPU usage
- unnecessary work for digital PDFs

Only using direct extraction would fail on scanned documents.

The hybrid strategy combines the advantages of both approaches while reducing unnecessary computation.

---

# Document Classification Strategy

After OCR, the extracted text is passed to the Classification Agent.

The purpose of classification is to determine:

- document type
- vendor

Example:

```
OCR Text
↓
Classification Agent
↓
{
    documentType,
    vendor
}
```

Classification is performed using a locally hosted Large Language Model running through Ollama.

Using an LLM makes the classifier more tolerant of varying document layouts compared to rule-based approaches.

---

## Classification Validation

During development, additional validation logic was introduced to improve robustness.

The classifier now validates:

- empty responses
- invalid JSON
- unsupported document types
- empty vendor values

Unsupported document types are converted to:

```
unknown
```

instead of allowing unexpected values to continue through the pipeline.

Similarly, vendor names are trimmed and normalized so whitespace-only values become null rather than invalid strings.

These improvements prevent downstream failures and make the pipeline more reliable.

---

# Registry-Based Extraction Strategy

Once the document type is known, the extraction stage selects the correct extractor.

```mermaid
flowchart LR
A[Document Type]
A --> B[Extractor Registry]
B --> C[Electricity Extractor]
B -. Future .-> D[Diesel Extractor]
B -. Future .-> E[Water Extractor]
B -. Future .-> F[Coal Extractor]
B -. Future .-> G[LPG Extractor]
C --> H[Structured JSON]
D --> H
E --> H
F --> H
G --> H
```

Instead of writing a long series of if-else statements, the project uses a registry pattern.

Conceptually:

```
Registry
↓
electricity
↓
ElectricityExtractor
```

This provides a clean separation between document routing and extraction logic.

---

## Why the Registry Pattern?

Suppose a Diesel Bill extractor needs to be added later.

Without a registry:

```
if Electricity
else if Diesel
else if Water
else if Coal
...
```

The file continues growing as more document types are added.

With a registry:

```
Registry
↓
documentType
↓
matching extractor
```

Adding a new document type only requires:

1. creating a new extractor module
2. registering it

No changes are required elsewhere in the processing pipeline.

This follows the Open-Closed Principle because existing code remains unchanged while new functionality can be added.

---

# Structured Field Extraction

The Electricity extractor converts raw OCR text into structured information.

Typical extracted fields include:

- consumer number
- account number
- billing period
- bill date
- due date
- units consumed
- maximum demand
- contract demand
- GST
- total amount

The extractor returns structured JSON instead of plain text.

Example:

```json
{
    "consumerNumber":"12345678",
    "totalAmount":5234,
    "billDate":"2025-06-01"
}
```

Structured data is significantly easier to validate, search, edit, and store compared to raw OCR text.

---

# Validation Strategy

Extracted information is not immediately approved.

Instead, it passes through a validation stage.

The validation agent performs deterministic checks including:

- missing mandatory fields
- negative values
- invalid numbers
- suspicious extraction results
- duplicate bills
- extracted values not present in OCR text

Unlike the classifier, these checks are implemented using regular program logic rather than AI.

Deterministic validation produces consistent results and avoids unnecessary LLM usage.

---

# Security Considerations

Current security measures include:

- File type validation
- MIME type validation
- Multer upload filtering
- Request validation
- Invalid ObjectId protection
- Duplicate approval prevention

Future improvements:

- Authentication
- Authorization
- Rate limiting
- File virus scanning
- HTTPS

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Validation Warnings

Instead of rejecting documents automatically, the validator creates warnings.

Example:

```
Missing Consumer Number
↓
Validation Warning
```

Warnings allow users to review questionable information while still continuing the workflow.

This provides a balance between automation and human oversight.

---

# Human Review Workflow

Once validation completes, the document becomes available for review.

The reviewer can:

- inspect extracted values
- edit incorrect fields
- save changes
- approve the document

Human review is intentionally placed after AI processing because AI predictions may occasionally contain inaccuracies.

Keeping a manual review stage ensures higher overall data quality.

---

# Status Updates

```mermaid
stateDiagram-v2
[*] --> queued
queued --> ocr_done
ocr_done --> classified
classified --> extracted
extracted --> validated
queued --> failed
ocr_done --> failed
classified --> failed
extracted --> failed
ocr_done --> ocr_insufficient
classified --> unsupported_document_type
```

Each processing stage updates the document `status` field inside MongoDB.

Typical progression:

```
queued
↓
ocr_done
↓
classified
↓
extracted
↓
validated
```

If processing fails, the status changes to:

```
failed
```

If the uploaded document type is unsupported:

```
unsupported_document_type
```

If OCR succeeds but produces insufficient readable text:

```
ocr_insufficient
```

These explicit status values allow the frontend to display accurate progress throughout the pipeline. Note that `status` does not track review/approval — that's the separate `approvalStatus` field, described above.

---

# End-to-End Request Lifecycle

The following sequence summarizes the complete lifecycle of a document.

```mermaid
sequenceDiagram
actor User
participant React
participant API
participant Mongo
participant Queue
participant Worker
participant Ollama
User->>React: Upload Bill
React->>API: POST /upload
API->>Mongo: Save Metadata
API->>Queue: Create Job
API-->>React: billId
loop Poll Status
React->>API: GET /status
API-->>React: Current Status
end
Queue->>Worker: Start Processing
Worker->>Worker: Hybrid OCR
Worker->>Ollama: Classify Document
Ollama-->>Worker: Document Type
Worker->>Ollama: Extract Fields
Ollama-->>Worker: Structured JSON
Worker->>Worker: Validation
Worker->>Mongo: Update Bill (status: validated)
React->>API: GET Bill
API-->>React: Extracted Data
User->>React: Edit Fields
React->>API: PATCH Bill
User->>React: Approve
React->>API: POST Approve
API->>Mongo: Save approvalStatus: approved
API-->>React: Success
```

The frontend continuously polls the status endpoint while the worker processes the document in the background. Once validation is complete, the user is automatically redirected to the review page where extracted information can be verified and approved.

---

# Why This Pipeline Design Was Chosen

Several architectural decisions influenced the final pipeline.

- **Asynchronous processing** keeps the API responsive during long-running OCR and AI tasks.
- **Hybrid OCR** avoids unnecessary OCR execution for digital PDFs while still supporting scanned documents.
- **LLM-based classification** provides flexibility across varying bill layouts.
- **Registry-based extraction** simplifies future support for additional utility bill types.
- **Deterministic validation** ensures consistent and explainable verification rules.
- **Human review** provides a final quality assurance step before approval.

Overall, the pipeline balances automation, accuracy, maintainability, and extensibility while remaining suitable for future expansion.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Engineering Decisions

This project was developed with an emphasis on building a clean, maintainable, and extensible architecture rather than only satisfying the minimum assignment requirements. Throughout development, several engineering decisions were made to improve scalability, reliability, and code organization. The following sections explain the reasoning behind these decisions.

---

# Layered Backend Architecture

The backend follows a layered architecture consisting of:

```
Routes
    ↓
Controllers
    ↓
Services
    ↓
Database / Queue
```

Each layer has a single responsibility.

## Routes

Routes only map HTTP endpoints to controller methods.

Example:

```
POST /api/bills/upload
```

Routes intentionally do not contain business logic.

---

## Controllers

Controllers are responsible for:

- validating incoming requests
- calling service methods
- formatting HTTP responses
- returning appropriate status codes

Business logic is intentionally kept outside controllers.

---

## Services

The service layer contains the application's business logic.

Examples include:

- creating bill records
- updating extracted fields
- approving bills
- interacting with BullMQ
- communicating with MongoDB

Separating services from controllers makes the code easier to test and reuse.

---

# Why Business Logic Was Not Written Inside Routes

A common beginner approach is writing everything inside Express route handlers.

For example:

```
Route
↓
Validate
↓
Database
↓
Queue
↓
Response
```

Although functional, this approach quickly becomes difficult to maintain as the project grows.

Instead, controllers delegate work to service functions.

Advantages include:

- cleaner code
- easier debugging
- improved testing
- better separation of concerns
- reusable business logic

---

# Asynchronous Processing using BullMQ

OCR and AI inference are computationally expensive.

If these operations were performed during the upload request, users would need to wait several seconds before receiving any response.

Instead, the upload API only performs three tasks:

1. Validate the uploaded file.
2. Store file metadata.
3. Create a BullMQ job.

The worker then processes the job independently.

This architecture provides:

- faster API response times
- better scalability
- improved fault isolation
- independent worker scaling

---

# Why BullMQ Was Chosen

BullMQ provides reliable background job processing using Redis.

Compared to processing documents synchronously, BullMQ offers:

- retry support
- queue persistence
- worker isolation
- scalable processing
- clean separation between API and worker

It also aligns well with the assignment requirement of asynchronous document processing.

---

# MongoDB as the Primary Data Store

The application stores all document information inside a single MongoDB collection.

MongoDB was chosen because utility bills differ significantly between vendors and document categories.

Using a relational database would require numerous nullable columns or multiple related tables.

MongoDB's document model allows flexible storage through the `extractedFields` object while maintaining a consistent overall schema.

---

# Flexible Extraction Schema

Instead of creating fixed database columns for every possible field, extracted values are stored inside:

```
extractedFields
```

Advantages include:

- supports future document types
- avoids database migrations
- keeps the schema simple
- allows different document categories to store different fields

For example:

Electricity Bills may contain:

- Consumer Number
- Units Consumed

whereas Water Bills may require:

- Meter Reading
- Water Consumption

The schema can accommodate both without modification.

---

# Registry Pattern

One of the most important architectural decisions in this project is the use of the Registry Pattern for document extraction.

Instead of:

```
if electricity
else if diesel
else if water
else if coal
```

the application maintains a registry that maps each document type to its corresponding extractor.

Advantages:

- cleaner code
- easier maintenance
- supports extension
- avoids modifying existing extraction logic

Adding support for a new document type only requires:

1. Creating a new extractor.
2. Registering it.

The processing pipeline itself remains unchanged.

This follows the Open-Closed Principle.

---

# AI Only Where It Adds Value

Large Language Models are powerful but computationally expensive.

Therefore, AI is used selectively.

LLM is used for:

- classification
- structured extraction

Traditional program logic is used for:

- validation
- duplicate detection
- numeric verification
- status updates
- approval workflow

This hybrid approach combines flexibility with deterministic behavior.

---

# Hybrid OCR Design

Digital PDFs usually contain embedded text.

Running OCR on every document would unnecessarily increase processing time.

Therefore:

```
PDF
↓
Try direct extraction
↓
Enough text?
↓
YES → Continue
NO
↓
OCR
```

Benefits include:

- faster processing
- reduced CPU usage
- better accuracy for digital PDFs

while still supporting scanned documents.

---

# Human-in-the-Loop Design

AI predictions are not always perfect.

Instead of automatically approving extracted data, every document passes through a manual review stage.

Users can:

- inspect extracted values
- edit incorrect information
- save changes
- approve the final document

This approach improves data quality and reflects real-world enterprise workflows.

---

# Status-Based Workflow

Instead of maintaining several boolean fields such as:

```
isOCRComplete
isValidated
isExtracted
```

the application stores one processing status.

Example:

```
queued
↓
ocr_done
↓
classified
↓
extracted
↓
validated
```

Using a single status prevents contradictory states and simplifies frontend rendering. Approval is deliberately kept as a separate field (`approvalStatus`) rather than being folded into this same enum, since processing progress and human sign-off are two different concerns (see Approval Workflow above).

---

# Error Handling Strategy

The application performs validation at multiple stages.

Examples include:

- upload validation
- OCR validation
- classifier validation
- extraction validation
- API validation
- database validation

Handling errors close to their source improves debugging and prevents invalid data from propagating through the pipeline.

---

# Robust LLM Response Handling

During development, an important issue was identified.

Occasionally, the language model returned an empty or invalid response.

Attempting to parse such responses immediately caused runtime exceptions.

To improve reliability:

- empty responses are detected before parsing
- JSON parsing is protected
- invalid outputs are handled gracefully

These checks prevent worker crashes and allow failures to be reported cleanly.

---

# Document Type Validation

Initially, the classifier accepted any document type returned by the LLM.

This created the possibility of unsupported values entering the extraction stage.

To address this, document types are validated against an explicit allow-list.

Unsupported values automatically become:

```
unknown
```

This prevents unsupported extractors from being selected.

---

# Vendor Normalization

During testing, vendor values occasionally contained:

- empty strings
- whitespace-only values

These values were technically valid strings but semantically meaningless.

The classifier now:

- trims vendor names
- converts empty values to null

This results in cleaner database records.

---

# PATCH Merge Strategy

Users can edit extracted fields during review.

Instead of replacing the entire `extractedFields` object, updates are merged with existing values.

Example:

Original:

```json
{
    "consumerNumber":"123",
    "billDate":"2025-06-01",
    "totalAmount":5200
}
```

User updates only:

```json
{
    "totalAmount":5100
}
```

Result:

```json
{
    "consumerNumber":"123",
    "billDate":"2025-06-01",
    "totalAmount":5100
}
```

This prevents accidental loss of unchanged information.

---

# Duplicate Approval Protection

A document should only be approved once.

To prevent accidental duplicate approvals caused by repeated button clicks or multiple requests, the approval endpoint checks whether a document has already been approved.

If so, the API returns:

```
409 Conflict
```

instead of silently approving the document again.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Trade-offs

Every engineering decision involves compromises. The following trade-offs were intentionally accepted during development.

## Only Electricity Bills Implemented

Although the assignment mentions multiple utility bill categories, only Electricity Bills were fully implemented.

### Reason

Implementing one document type completely provides a stronger demonstration of the entire pipeline than partially supporting several document types.

### Trade-off

Future document types still require new extractors to be implemented.

---

## Local LLM Instead of Cloud APIs

The project uses Ollama instead of cloud-hosted AI services.

### Advantages

- no API costs
- offline capability
- improved privacy
- unlimited local experimentation

### Trade-off

Initial model download is large and inference speed depends on local hardware.

---

## Polling Instead of WebSockets

The frontend periodically polls the backend for processing status.

### Advantages

- simpler implementation
- easier debugging
- sufficient for assignment scope

### Trade-off

Polling generates more HTTP requests than event-driven approaches.

WebSockets could provide real-time updates in a production system.

---

## MongoDB Instead of SQL

MongoDB simplifies storage of varying document structures.

### Advantage

Flexible schema.

### Trade-off

Less strict relational integrity compared to traditional SQL databases.

---

## Human Review Required

Automatic approval could reduce manual effort.

However, enterprise documents often contain OCR or AI inaccuracies.

Therefore, manual review was intentionally retained.

### Trade-off

Slightly slower workflow but significantly higher accuracy.

---

## Single Worker Process

The implementation currently uses a single BullMQ worker.

### Advantages

- easier development
- simpler debugging
- lower resource usage

### Trade-off

Large document volumes would benefit from running multiple workers in parallel.

---

## Docker Model Download

The Ollama model is not bundled into the Docker image.

### Reason

Including multi-gigabyte model weights would dramatically increase image size and build time.

### Trade-off

Users must perform a one-time `ollama pull llama3.2` after starting the containers.

This keeps the Docker image lightweight while avoiding repeated downloads.

---

## Pinned Ollama Version

The Ollama image in `docker-compose.yml` is pinned to a specific version rather than `latest`.

### Reason

`latest` is not reproducible — it silently points at whatever the newest tag happens to be, which could differ between my machine and anyone else's without either of us knowing why.

### Trade-off

The pinned version needs to be manually verified and updated occasionally rather than automatically tracking newer Ollama releases.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Challenges Faced During Development

Developing this project involved several technical and architectural challenges. Rather than focusing only on implementing features, significant effort was spent improving reliability, handling edge cases, and ensuring the application remained maintainable.

The most important challenges encountered during development are described below.

---

## 1. Supporting Different Types of PDF Documents

Not all PDF files contain selectable text.

Some utility bills are digitally generated and contain embedded text, while others are scanned documents that consist only of images.

Initially, relying only on direct PDF parsing failed for scanned documents because almost no readable text was extracted.

To solve this problem, a hybrid OCR strategy was implemented.

The application first attempts direct text extraction. If insufficient text is obtained, the document is converted into images and processed using Tesseract OCR.

This approach balances performance with compatibility across different document types.

---

## 2. Handling Inconsistent AI Responses

Large Language Models do not always return perfectly formatted responses.

During testing, responses occasionally contained:

- invalid JSON
- empty responses
- unexpected document types
- incomplete field values

If these responses were accepted directly, the worker could fail or invalid data could propagate through the processing pipeline.

To improve reliability, defensive validation was added before processing AI output.

---

## 3. Designing an Extensible Extraction System

The assignment mentions multiple utility bill categories.

A straightforward implementation using large `if-else` blocks would become increasingly difficult to maintain as new document types were added.

Instead, the extraction stage was designed using a registry pattern.

This allows new extractors to be registered without modifying the existing processing pipeline.

---

## 4. Separating API Responsiveness from Processing Time

OCR and AI inference require several seconds.

Running these operations inside the upload request would significantly increase response times.

To address this, BullMQ was introduced.

The API now responds immediately after creating a background job while a dedicated worker performs document analysis independently.

---

## 5. Designing a Flexible Database Schema

Different utility bills contain different information.

Instead of creating numerous nullable database columns, extracted values are stored inside a flexible `extractedFields` object.

This makes the schema adaptable without requiring database migrations whenever new document types are introduced.

---

## 6. Getting Redis and the Worker Talking to the Same Job

Early on, it wasn't obvious that BullMQ needs the exact same Redis connection config on both the producer side (the API creating jobs) and the consumer side (the worker picking them up). Debugging "why isn't my worker seeing any jobs" usually came back to this — pulling the connection config into one shared `config/queue.js` file that both sides import fixed it and removed the risk of the two drifting apart.

---

## 7. Docker Networking

Getting the containers to actually talk to each other took a bit of trial and error at first — using `localhost` inside a container refers to that container itself, not another one. Once I understood that every service should be reached by its Compose service name (`mongo`, `redis`, `ollama`, `backend`) instead of `localhost`, the rest of the Compose setup came together quickly.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Bugs Fixed During Development

Several improvements were made during development after testing revealed weaknesses in the initial implementation.

These fixes improved both application stability and user experience.

---

## Empty LLM Response Handling

### Issue

The classifier assumed that every AI response contained valid JSON.

If the language model returned an empty response, parsing failed and the worker terminated with an exception.

### Fix

A defensive check was added before calling `JSON.parse()`.

If the response is empty or invalid, the application now handles the failure gracefully instead of crashing.

---

## Document Type Validation

### Issue

Initially, any document type returned by the language model was accepted.

Unexpected values could reach the extraction stage even though no extractor existed.

### Fix

Document types are now validated against an explicit allow-list.

Unsupported values automatically become:

```
unknown
```

This prevents unsupported extractors from being selected.

---

## Vendor Normalization

### Issue

Whitespace-only vendor names were stored as valid strings.

Example:

```
"     "
```

Although technically valid, these values contained no useful information.

### Fix

Vendor names are trimmed before storage.

Empty values are converted to:

```
null
```

This produces cleaner and more consistent database records.

---

## PATCH Update Behaviour

### Issue

Replacing the entire `extractedFields` object during manual review could unintentionally remove fields that the user did not edit.

### Fix

PATCH requests now merge updated fields with existing extracted values.

Only modified fields are overwritten.

---

## Duplicate Approval Requests

### Issue

Repeated clicks on the Approve button could generate multiple approval requests.

### Fix

The backend verifies whether a document has already been approved.

If approval has already occurred, the API returns:

```
409 Conflict
```

instead of processing the request again.

---

## Invalid MongoDB ObjectId Handling

### Issue

Passing a malformed ID (not just a nonexistent one, but a string that isn't even a valid ObjectId shape) to any `/bills/:id` route caused Mongoose to throw a `CastError`, which the generic error handler turned into a `500 Internal Server Error` — even though the actual problem was a bad request, not a server failure.

### Fix

Every route that accepts a bill ID now checks `mongoose.Types.ObjectId.isValid(id)` first and returns `400 Bad Request` if it isn't a valid shape, before the ID is ever used in a query.

---

## Duplicate BullMQ Jobs for the Same Bill

### Issue

BullMQ generates a random job ID by default, so there was no built-in link between a Bill document and its corresponding queue job.

### Fix

Jobs are now created with an explicit `jobId` equal to the Bill's own MongoDB `_id`. This makes debugging easier (a bill's ID and its job ID are always the same) and prevents duplicate jobs from being created for the same bill.

---

## Worker Could Start Before MongoDB Was Ready

### Issue

In an earlier version, the BullMQ `Worker` was created before the MongoDB connection had finished — meaning it was technically possible for a job to be picked up before the worker could actually query the database.

### Fix

The worker now calls `connectDB()` and waits for it to resolve before constructing the `Worker` instance at all, so it never starts pulling jobs until MongoDB is confirmed connected.

---

## OCR Only Processing the First Page on Certain Corrupted PDFs

### Issue

If direct text extraction threw an error before the page count could be determined, the OCR fallback originally assumed the document had only 1 page — meaning a genuinely multi-page (but slightly malformed) PDF would silently lose every page after the first.

### Fix

When the page count is unknown, the OCR fallback now converts pages incrementally (page 1, then 2, then 3, and so on) until conversion fails, instead of assuming there's only one page.

---

## Tesseract Re-initializing on Every Page

### Issue

The OCR fallback originally created a brand-new Tesseract worker for every single page of a multi-page PDF — and Tesseract's own startup cost is often slower than the actual OCR recognition step, making multi-page OCR unnecessarily slow.

### Fix

One Tesseract worker is now created per PDF and reused across all of its pages, only being shut down once the whole document is done.

---

## API Validation Improvements

Additional request validation was introduced to improve robustness.

Examples include:

- invalid ObjectId detection
- missing upload validation
- unsupported file types
- malformed requests

Invalid requests are rejected before reaching business logic.

---

## Worker Reliability Improvements

Error handling was strengthened throughout the worker pipeline.

Instead of terminating unexpectedly, failures are recorded and the corresponding document status is updated appropriately.

This allows users to understand what happened without the entire worker process stopping.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Edge Cases Handled

The application was tested against several unusual scenarios to improve reliability.

## Uploading Unsupported File Types

Files with unsupported extensions are rejected before processing begins.

---

## Empty Upload Requests

Requests that contain no uploaded files return an appropriate validation error.

---

## Invalid Bill Identifier

Requests using malformed MongoDB ObjectIds are rejected immediately instead of reaching the database layer.

---

## Missing Mandatory Fields

If required fields cannot be extracted, validation warnings are generated rather than silently accepting incomplete information.

---

## Duplicate Bills

The validator checks for duplicate documents using key extracted fields.

Potential duplicates generate warnings for manual review.

---

## Unsupported Document Types

Documents outside the supported categories are identified during classification.

Instead of crashing, processing ends gracefully with an appropriate status.

---

## OCR Producing Insufficient Text

If OCR completes but produces too little readable text, the document can be marked as having insufficient OCR quality instead of continuing with unreliable AI processing.

Although this logic was implemented and reviewed, it was not independently exercised during development because all intentionally corrupted test files resulted in OCR failures rather than low-quality OCR output.

---

## Already Approved Bills

Documents that have already been approved cannot be approved again.

This prevents duplicate business operations.

---

## Partial User Updates

Manual review allows users to edit only selected fields.

The backend preserves unchanged values instead of replacing the complete extracted object.

---

## Multiple Files Uploaded at Once

Uploading several files in one request creates one Bill document and one queue job per file, and each is processed independently — a failure on one file doesn't affect the others.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Testing

Testing was performed throughout development using both manual testing and incremental milestone verification.

---

## Backend API Testing

REST APIs were tested using Postman.

Endpoints tested included:

- Upload API
- Bill Details API
- Bill Status API
- Bill Update API
- Bill Approval API
- Bills List API

The expected HTTP status codes and response formats were verified for both successful and unsuccessful requests.

---

## OCR Testing

Testing included:

- digital PDF documents
- scanned PDFs
- image uploads
- poor-quality documents

These tests verified that the hybrid OCR strategy correctly switched between direct extraction and OCR when necessary.

---

## Queue Processing

BullMQ processing was tested to verify that:

- jobs were successfully added to the queue
- workers processed queued jobs
- processing statuses updated correctly
- failures were recorded appropriately
- the same bill never produced duplicate jobs

---

## Validation Testing

Validation rules were tested using documents with:

- missing values
- duplicate information
- invalid numeric fields

Warnings were confirmed to appear correctly on the review screen.

---

## Frontend Testing

The user interface was tested for:

- multiple uploads
- processing status updates
- navigation between pages
- editing extracted fields
- approval workflow
- the bills list view

---

## Error Handling Testing

The following failure scenarios were tested:

- unsupported uploads
- invalid request parameters
- missing files
- invalid bill identifiers
- duplicate approvals
- unexpected AI responses

The application was verified to fail gracefully without crashing.

---

### Manual Validation

The system was tested with:

- Native digital PDF electricity bills
- Mobile-captured JPEG images
- Folded and slightly noisy bill images

Results showed that OCR successfully extracted most text from both PDFs and images. Structured field extraction remained highly accurate for PDFs, while image quality directly affected extraction accuracy for some fields.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Performance Characteristics

| Operation | Behaviour |
|-----------|-----------|
| Upload | Immediate response |
| OCR | Background |
| AI Extraction | Background |
| Validation | Background |
| User Review | Manual |
| Approval | Instant |

The API remains responsive because CPU-intensive work executes inside BullMQ workers instead of the request thread.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Known Limitations

Although the application satisfies the assignment requirements for Electricity Bills, several limitations remain.

## Only Electricity Bills are Fully Supported

The architecture supports additional utility bill categories, but only Electricity Bills have been implemented.

---

## Validation Warnings Are Not Automatically Re-Checked After Edits

The `PATCH /api/bills/:id` endpoint merges corrected fields into `extractedFields`, but it does not re-run the validation agent. This means if a user corrects a value that was the actual cause of a warning, that warning stays in `validationWarnings` until validation is explicitly re-triggered — it won't clear itself just because the underlying value was fixed. A more complete version would re-run validation after every save.

---

## AI Responses Can Be Non-Deterministic on Low-Quality Input

During testing, the same badly-OCR'd (garbled) input text was occasionally classified differently across separate runs, and extracted vendor/consumer numbers could vary slightly run to run. This is because the model call isn't pinned to `temperature: 0`. On clean, good-quality OCR text this wasn't observed to be a problem — it only showed up when the underlying text itself was already degraded.

---

## Local AI Performance Depends on Hardware

Inference speed varies depending on the machine running Ollama.

Systems without dedicated hardware acceleration may experience slower processing.

---

## Polling Instead of Real-Time Communication

The frontend currently polls the backend for status updates.

Although sufficient for this assignment, WebSockets would provide more efficient real-time communication.

---

## Single Worker Configuration

The project currently runs a single BullMQ worker.

Higher workloads would benefit from multiple worker processes.

---

## Docker Compose `depends_on` Doesn't Guarantee Readiness

`depends_on` only controls the order containers start in — it doesn't wait for MongoDB or Redis to actually finish initializing before the backend/worker try to connect. `restart: unless-stopped` helps here (Compose will automatically retry a container that exits), but it doesn't solve the underlying race condition directly. A complete fix would add connection-retry logic to `config/db.js`, or use Compose's healthcheck-based `depends_on` conditions.

---

## Authentication Not Implemented

Role-Based Access Control (RBAC) was intentionally left for future work.

The schema already includes fields that simplify adding authentication later.

---

### OCR Accuracy & Extraction Trade-offs

The platform currently uses OCR followed by rule-based (regex) field extraction.

This approach works well for clean PDFs and high-quality images but may produce incorrect values when:

- Mobile photos are blurry, folded, tilted, or poorly lit.
- Documents contain multiple languages (e.g., English + Kannada).
- OCR misreads similar-looking characters (e.g., `BESCOM` → `WoW DES`, `1` ↔ `I`, `O` ↔ `0`).
- Multiple nearby numeric values cause regex to match the wrong field.

Example:
- OCR correctly extracts most of the document text.
- However, downstream extraction may incorrectly identify fields such as units consumed, maximum demand, or consumer number if similar values exist nearby.

Possible future improvements include:
- Image preprocessing (deskewing, denoising, contrast enhancement)
- Provider-specific extraction templates
- Confidence scoring for extracted fields
- Validation against expected field formats
- AI/LLM-assisted extraction for low-confidence documents

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Future Improvements

The architecture was intentionally designed to support future enhancements with minimal structural changes.

```mermaid
flowchart LR

Electricity --> Registry
Diesel --> Registry
Water --> Registry
Coal --> Registry
LPG --> Registry
Gas --> Registry

Registry --> Extraction
```

Possible improvements include:

- Support for Diesel, Water, LPG, Coal, and other utility bill types.
- Multiple BullMQ workers for improved throughput.
- WebSocket-based live status updates instead of polling.
- User authentication and Role-Based Access Control.
- Confidence scores for extracted fields.
- Automatic re-validation after a field correction is saved.
- Pinning `temperature: 0` on the LLM calls to reduce run-to-run variance.
- Automatic correction suggestions during review.
- Exporting approved bills to CSV or Excel.
- Dashboard analytics and reporting.
- Improved OCR preprocessing for low-quality scans.
- Health-check based Docker startup sequencing instead of simple dependency ordering.
- Automatic retry strategies for transient AI failures.
- Improved monitoring and centralized logging.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Lessons Learned

Developing this project provided practical experience with several software engineering concepts beyond simple CRUD application development.

The most important lessons learned include:

- Designing software around clearly defined responsibilities improves maintainability.
- Background processing significantly improves user experience for long-running tasks.
- AI systems require deterministic validation to ensure reliable outputs.
- Human review remains an essential component of enterprise AI workflows.
- Defensive programming greatly improves application robustness.
- Building extensible architectures early reduces future development effort.
- Incremental testing throughout development helps identify issues before they become difficult to debug.

Overall, this project reinforced the importance of combining software engineering principles with AI techniques rather than relying solely on machine learning models.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# Conclusion

This project demonstrates the development of a complete end-to-end AI-powered utility bill extraction platform using modern full-stack technologies.

The application combines React, Node.js, MongoDB, BullMQ, OCR, and a locally hosted Large Language Model to automate the extraction of structured information from Electricity Bills while maintaining a human review process for final approval.

Although the current implementation focuses on Electricity Bills, the overall architecture has been designed to support additional utility bill categories with minimal changes through modular extractors and a registry-based design.

Throughout development, emphasis was placed not only on implementing functionality but also on writing maintainable code, handling failures gracefully, validating AI-generated outputs, and designing the system for future extensibility.

The project successfully demonstrates asynchronous document processing, hybrid OCR, AI-assisted extraction, validation, and human-in-the-loop verification while following clean architectural principles. It also provided valuable experience in full-stack development, background job processing, AI integration, and practical software engineering practices.

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>

---

# License

This project was developed as part of the Zero Carbon One Full Stack AI Assignment.

It is intended for educational and evaluation purposes.

---

# Acknowledgements

Built using:

- React
- Node.js
- Express
- MongoDB
- BullMQ
- Redis
- Ollama
- Tesseract OCR
- pdf-parse
- pdf2pic

<p align="center">

<img src="https://skillicons.dev/icons?i=react,nodejs,express,mongodb,redis,docker,vite,git" />

</p>

<p align="right"><a href="#table-of-contents">⬆ Back to Top</a></p>