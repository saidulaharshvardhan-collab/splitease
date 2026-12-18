SplitEase – Smart Expense Splitting Application

SplitEase is a full-stack expense management application that helps users manage personal expenses and share group expenses conveniently. It provides an intuitive dashboard, expense tracking, group management, and equal expense splitting.

Features and Functionality

- Expense Management: Add, view, and delete expenses.
- Dashboard: View expense statistics and spending summaries.
- Search and Filtering: Search expenses and filter them by category.
- Group Management: Create groups and manage group members.
- Shared Expenses: Record group expenses and identify who paid.
- Equal Expense Splitting: Divide group expenses equally among members.
- Expense History: View previously recorded group expenses.
- Database Persistence: Store application data using MongoDB.

Technologies Used

Technology| Purpose
React.js| Frontend development
Vite| Frontend development server and build tool
Node.js| Backend runtime
Express.js| Backend API
MongoDB| Database
Mongoose| MongoDB object modeling
CSS| UI styling
Git & GitHub| Version control
Code0| AI-assisted development

Application Architecture

SplitEase follows a MERN-based client-server architecture.

SplitEase/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── server.js
│   ├── models/
│   ├── routes/
│   └── package.json
│
└── README.md

The React frontend communicates with the Express backend through API requests. The backend processes requests and interacts with MongoDB for persistent data storage.

Installation and Setup

Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git

1. Clone the repository

git clone https://github.com/saidulaharshvardhan-collab/splitease.git
cd splitease

2. Install frontend dependencies

cd frontend
npm install

3. Install backend dependencies

Open another terminal:

cd backend
npm install

4. Configure environment variables

Create a ".env" file inside the backend directory and configure your MongoDB connection string and other required environment variables.

5. Run the application

Start the backend:

cd backend
npm run dev

Start the frontend in another terminal:

cd frontend
npm run dev

Open the local URL displayed by Vite in your browser.

AI Development Experience – Code0

Code0 was used as an AI-assisted development tool during the development of SplitEase.

It helped accelerate development, improve code quality, troubleshoot issues, and support implementation.

Specific Code0 Contributions

code0 helped in designing the basic structure of the project
or we can say the initial structure of the project and eventually
i improved the UI.


Learning Experience

Working with AI-assisted development helped me understand how AI tools can support real-world software development. I learned to review generated code, troubleshoot errors, integrate different application components, and understand the importance of testing and debugging.

Author

Harshvardhan Saidula

B.Tech – Computer Science and Engineering (AI & ML)

GitHub: "saidulaharshvardhan-collab" (https://github.com/saidulaharshvardhan-collab)

---

Built as a full-stack project to simplify expense tracking and group expense management.
