# 🎓 Master Dinanath Mangeshkar College, Aurad Shahajani

**Developer Name:** Prathamesh Giri  
**Developer Website URL:** [https://prathameshgiri.in/](https://prathameshgiri.in/)  
**Build Website Name:** [https://build.prathameshgiri.in/](https://build.prathameshgiri.in/)  
**Developed for:** Someshwari Swami (For College Project)

---

## 📑 Abstract

The Master Dinanath Mangeshkar College, Aurad Shahajani is an advanced, full-stack digital solution crafted to centralize and streamline the administrative and academic operations of educational institutions. It provides three isolated, secure portals—Admin, Teacher, and Student—to ensure every stakeholder has access to relevant tools. From managing faculty records to tracking real-time attendance and fee statuses, this application completely eliminates the need for manual paperwork, offering a rich, modern, and highly interactive user interface powered by glassmorphism aesthetics.

---

## 📖 Introduction - Project Overview

In today's fast-paced educational environments, maintaining accurate data regarding student admissions, attendance, assignments, and financial records via traditional methods is tedious and error-prone. The Master Dinanath Mangeshkar College, Aurad Shahajani is built to overcome these challenges by bridging the gap between institution administration, faculty members, and students. By distributing responsibilities across three dedicated node servers running concurrently, it ensures high availability and organized data flow. Real-time updates, analytical dashboards, and Indian Rupee (₹) integrations make this localized for Indian institutional standards.

---

## 🎯 Project Aim

The primary aim of this project is to develop a reliable, user-friendly, and cost-effective centralized web application that automates the daily workflow of a college or university. It aims to:
- Reduce administrative workload through automation.
- Improve communication between teachers and students via announcements and assignments.
- Provide students with complete transparency regarding their academic performance and fee dues.
- Ensure secure access control with role-based authentication.

---

## ⚙️ How to Run the Project

Follow these steps to set up and run the system on your local machine:

1. **Clone or Download** the project repository.
2. **Open Terminal** in the project directory.
3. **Install Dependencies** by running:
   ```bash
   npm install
   ```
4. **Start the System** (This will launch all three servers simultaneously):
   ```bash
   node start.js
   ```
5. **Open your Browser** and visit the portal URLs provided below.

---

## 🔐 Credentials

### 👨‍💼 Admin Portal (Port 7000)
- **URL:** [http://localhost:7000](http://localhost:7000)
- **Email:** `admin@mdmc.com`
- **Password:** `admin123`
- **Role:** Full CRUD control over Students, Teachers, Courses, and System Analytics.

### 👨‍🏫 Teacher Portal (Port 6500)
- **URL:** [http://localhost:6500](http://localhost:6500)
- **Login:** Use the **"⚡ Auto Fill Random Teacher"** button on the login page for quick access (picks from 10 generated demo teachers).
- **Role:** Mark attendance, create assignments, grade results, and send academic notifications.

### 🎓 Student Portal (Port 5000)
- **URL:** [http://localhost:5000](http://localhost:5000)
- **Login:** Use the **"⚡ Auto Fill Random Student"** button on the login page for quick access (picks from 50 generated demo students).
- **Role:** View personal attendance, download assignments, check results, and track fee payments.

---

## 💻 Hardware & Software Requirements

### Hardware Requirements
- **Processor:** Intel Core i3 (or equivalent) and above.
- **RAM:** Minimum 4 GB (8 GB recommended for concurrent servers).
- **Storage:** 200 MB of free hard disk space.

### Software Requirements
- **Operating System:** Windows 10/11, macOS, or Linux.
- **Environment:** Node.js (v14.x or higher).
- **Package Manager:** NPM (Node Package Manager).
- **Web Browser:** Google Chrome, Mozilla Firefox, Safari, or Microsoft Edge.
- **Code Editor:** Visual Studio Code (recommended).

---

## 📊 Feasibility Study

1. **Technical Feasibility:** The system is built using lightweight, widely adopted technologies (Node.js, Express, HTML/CSS/Vanilla JS). No heavyweight relational database is strictly required for this demo phase since it efficiently utilizes flat JSON files for storage, ensuring it runs smoothly on any local setup.
2. **Economic Feasibility:** As an open-source architecture built entirely on free-to-use frameworks and vanilla browser APIs, the cost of development and deployment is essentially zero, barring hosting expenses if deployed online.
3. **Operational Feasibility:** The highly intuitive, responsive, and categorized UI ensures that administrators, teachers, and students require zero technical training to navigate the portals and perform their daily tasks.

---

## 🛠️ Technologies Used

- **Frontend:**
  - HTML5 & CSS3 (Modern Glassmorphism Design, CSS Grid/Flexbox)
  - Vanilla JavaScript (DOM Manipulation, Fetch API)
- **Backend:**
  - Node.js
  - Express.js (RESTful API architecture)
- **Database:**
  - JSON File Storage (Lightweight & Portable)
- **Tools & Utilities:**
  - NPM (Package Management)
  - Concurrent Process Manager (`start.js`)
- **Fonts & Aesthetics:**
  - Google Fonts (Inter)
  - Custom SVG Icons
