import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import BlogDetails from "./pages/BlogDetails";
import MyPost from "./pages/MyPost";
import Create from "./pages/Create";
import UserManagement from "./pages/UserManagement";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
function App() {
  return (
    <Router>
      <div className="flex min-h-screen flex-col bg-white text-slate-950 dark:bg-slate-950 dark:text-slate-50 transition-colors duration-300">
        {/* <Header isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} /> */}

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/create" element={<Create />} />
              <Route path="/mypost" element={<MyPost />} />
            </Route>
            <Route element={<AdminRoute />}>
              <Route path="/user-management" element={<UserManagement />} />
            </Route>
            <Route path="/posts/:id" element={<BlogDetails />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>

        {/* <Footer /> */}
      </div>
    </Router>
  );
}

export default App;
