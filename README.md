# College Event Management App

A comprehensive College Event Management application built with **Node.js, Express, MongoDB, and EJS**. This platform allows students to register for events securely, while providing an admin dashboard to manage events, track registrations, and handle contact messages.

## ✨ Features

### User Features
*   **Authentication**: Secure login/signup system with JWT (JSON Web Tokens) and HTTP-only cookies.
*   **Google OAuth Integration**: Users can quickly sign in or sign up using their Google account.
*   **Profile Pictures**: Users can upload profile pictures during sign up (handled by Multer).
*   **Password Reset**: Forgot password functionality built-in.
*   **Event Exploration**: View upcoming college events on the home page.
*   **Event Registration**: Logged-in users can easily register for events.
*   **Contact Form**: Send messages directly to the administration.

### Admin Features
*   **Secure Admin Portal**: Dedicated login for administrators.
*   **Event Management**: Add new events, edit existing event details, and delete past events.
*   **Dashboard**: View all registered students and their details across different events.
*   **Message Center**: Read messages submitted through the contact form.

## 🛠️ Technologies Used

*   **Backend**: Node.js, Express.js
*   **Database**: MongoDB (Mongoose ODM)
*   **Frontend**: EJS (Embedded JavaScript templates), HTML, CSS, JavaScript
*   **Authentication**: JWT (`jsonwebtoken`), Google Auth (`google-auth-library`), `cookie-parser`
*   **File Uploads**: Multer
*   **Environment Variables**: `dotenv`

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

*   [Node.js](https://nodejs.org/) installed
*   [MongoDB](https://www.mongodb.com/) installed and running locally on port `27017`

### Installation

1.  **Clone the repository** (if you haven't already):
    ```bash
    git clone https://github.com/anshikas09/Backend-project.git
    cd Backend-project
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up Environment Variables**:
    Create a `.env` file in the root directory and add the following:
    ```env
    JWT_SECRET=your_super_secret_key
    GOOGLE_CLIENT_ID=your_google_oauth_client_id
    ```

4.  **Start MongoDB**:
    Ensure your local MongoDB server is running. The app connects to `mongodb://127.0.0.1:27017/collegeEventDB`.

5.  **Run the application**:
    ```bash
    npm start
    ```
    *(This runs the app using `node --watch server.js` for automatic restarts during development)*

6.  **Access the app**:
    Open your browser and navigate to `http://localhost:3000`.

## 📁 Project Structure

```
├── models/             # Mongoose schemas (User, Admin, Event, Message, Registration)
├── public/             # Static assets (CSS, JS, Uploaded images)
│   └── uploads/        # User profile pictures stored here
├── views/              # EJS template files (UI)
│   └── partials/       # Reusable header, footer components
├── .env                # Environment variables (ignored in Git)
├── .gitignore          # Ignored files
├── package.json        # Dependencies and scripts
└── server.js           # Main application entry point and routes
```

## 📝 License

This project is licensed under the ISC License.
