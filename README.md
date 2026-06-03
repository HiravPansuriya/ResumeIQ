# 🚀 ResumeIQ – Smart AI Resume Analyzer

ResumeIQ is a modern, AI-powered Resume Analysis platform designed to help job seekers optimize their resumes for Applicant Tracking Systems (ATS). By leveraging Google's Gemini AI, ResumeIQ provides deep insights, skill extraction, and job-description matching to maximize the chances of landing an interview.

---

## 📌 Project Overview

In today's competitive job market, resumes are often filtered by ATS before they even reach a human recruiter. ResumeIQ bridges this gap by offering:

- **AI-Driven Scoring:** Get an instant ATS compatibility score based on industry standards.
- **Skill Extraction:** Automatically identifies technical and soft skills from your resume.
- **Job Description Matching:** Compare your resume against specific job postings to identify gaps.
- **Intelligent Recommendations:** Receive actionable suggestions to improve your resume's content and structure.
- **Project & Interview Prep:** Get personalized project ideas and interview questions based on your profile.

---

## ✨ Features

### 🔐 Secure Authentication

- JWT-based login and registration.
- Google OAuth2 integration for seamless social login.
- Secure password hashing and role-based access control.

### 📄 Advanced Resume Parsing

- Supports **PDF** and **DOCX** formats.
- High-accuracy text extraction using Apache Tika and PDFBox.
- Secure file storage integrated with **Cloudinary**.

### 🤖 AI Analysis (Gemini API)

- Real-time analysis of resume content.
- Identification of missing keywords and skills relevant to the target role.
- Dynamic generation of interview questions and project recommendations.

### 📊 Interactive Dashboard

- Track your resume analysis history.
- Visualize skill distribution with interactive charts (Radar, Bar, Doughnut).
- Manage multiple resume versions in one place.

---

## 🛠️ Tech Stack

### **Frontend**

- **React 19** (Vite-powered)
- **Redux Toolkit** (State Management)
- **Tailwind CSS 4** (Modern Styling)
- **Chart.js** (Data Visualization)
- **Axios** (API Interceptor)
- **React Router 7** (Navigation)

### **Backend**

- **Java 21** & **Spring Boot 3.5**
- **Spring Security** (JWT & OAuth2)
- **Spring Data JPA** (MySQL Persistence)
- **Apache Tika / PDFBox** (Document Parsing)
- **Cloudinary SDK** (Media Management)
- **Maven** (Build Tool)

### **Database & Tools**

- **MySQL** (Relational Database)
- **Google Gemini API** (Generative AI)
- **Docker** (Containerization support)

---

## 📂 Project Structure

```text
ResumeIQ/
├── backend/            # Spring Boot Backend Service
│   ├── src/main/java/  # Core Logic, Controllers, Services, Security
│   ├── src/resources/  # Configuration (application.yaml)
│   └── pom.xml         # Maven Dependencies
├── frontend/           # React Frontend Application
│   ├── src/components/ # Reusable UI Components
│   ├── src/pages/      # View Components (Dashboard, Upload, Analysis)
│   ├── src/store/      # Redux Logic
│   └── vite.config.js  # Build Configuration
└── README.md           # Project Documentation
```

---

## 🚀 Getting Started

### **Prerequisites**

- **Java 21** or higher
- **Node.js 20+**
- **MySQL 8.0+**
- **Gemini API Key** (from Google AI Studio)
- **Cloudinary Account** (for file storage)

### **1. Clone the Repository**

```bash
git clone https://github.com/HiravPansuriya/ResumeIQ.git
cd ResumeIQ
```

### **2. Backend Setup**

1. Navigate to the backend folder: `cd backend`

2. Create an `.env` file or set environment variables:

   ```env
   DB_URL=jdbc:mysql://localhost:3306/resumeiq
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   GOOGLE_CLIENT_ID=your_google_id
   GOOGLE_CLIENT_SECRET=your_google_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   GEMINI_API_KEY=your_gemini_key
   ```

3. Run the application:

   ```bash

   ./mvnw spring-boot:run
   ```

### **3. Frontend Setup**

1. Navigate to the frontend folder: `cd ../frontend`

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file:

   ```env
   VITE_API_URL=http://localhost:8080
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ by the ResumeIQ Team.**
