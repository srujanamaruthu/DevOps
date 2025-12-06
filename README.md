# Event Registration & Ticketing System (DevOps Capstone)

A robust, containerized web application for managing events, registrations, and ticketing, built with a DevOps-first approach.

## 🚀 Project Overview
This project solves the problem of manual event coordination by providing a **centralized platform** for:
-   **Admins** to create, manage, and delete events.
-   **Users** to register, manage capacity, and receive PDF tickets via email.
-   **System** to handle high concurrency and data persistence.

## 🏗️ Architecture & Technology Stack
The application follows a **Microservices-ready** architecture using **Docker**.

| Service | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | React + Vite | Dynamic "Liquid Glass" UI, responsive, and fast. |
| **Backend** | Node.js + Express | REST API, Business Logic, PDF Generation, Auth. |
| **Database** | PostgreSQL 15 | Persistent relational data storage. |
| **SMTP** | MailHog | Email capture and testing service (DevOps tool). |

## 🐳 DevOps Features
-   **Containerization**: Entire stack is containerized using `Docker` and orchestrated via `Docker Compose`.
-   **Persistence**: Database data survives container restarts using Docker Volumes (`postgres_data`).
-   **Networking**: Internal bridge network `app_network` isolates traffic between containers.
-   **Environment Config**: Configuration via environment variables (12-Factor App principle).
-   **Infrastructure**: Hosted on Linux (simulated/compatible).

## 🛠️ Setup & Installation

### Prerequisites
-   Docker & Docker Compose

### Steps
1.  **Clone the repository**:
    ```bash
    git clone <repository_url>
    cd <repository_folder>
    ```

2.  **Start Services**:
    ```bash
    docker compose up -d --build
    ```

3.  **Access Applications**:
    -   **Frontend**: [http://localhost:5173](http://localhost:5173) (User Interface)
    -   **Backend**: [http://localhost:5000](http://localhost:5000) (API Status)
    -   **MailHog**: [http://localhost:8025](http://localhost:8025) (Check Emails)

## 🔑 Key Features
-   **Authentication**: Secure Register/Login with JWT.
-   **Role-Based Access**: Specialized 'Admin' dashboard for content management.
-   **Dynamic PDF Tickets**: Automatic generation of visual tickets.
-   **Live Capacity Tracking**: Real-time updates of remaining seats.

## 🧪 Testing
-   **User Flow**: Register -> Login -> View Events -> Register for Event -> Receive Email.
-   **DevOps Flow**: Check `docker ps` for health, `docker logs` for monitoring.

---
*Created for DevOps Project Submission, 2025.*
