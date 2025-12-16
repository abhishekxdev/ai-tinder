import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Feed } from './pages/Feed';
import { Matches } from './pages/Matches';
import { Chat } from './pages/Chat';
import { Login } from './pages/Login';
import { Onboarding } from './pages/Onboarding';
import { Profile } from './pages/Profile';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  console.log("App Component Rendering..."); // Debug log to confirm render

  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <div className="fixed inset-0 bg-gray-100 flex items-center justify-center font-sans overflow-hidden">
            <Routes>
              {/* Public Route */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/onboarding" element={<Onboarding />} />
                
                <Route path="/" element={<Layout />}>
                  <Route index element={<Feed />} />
                  <Route path="matches" element={<Matches />} />
                  <Route path="chat/:id" element={<Chat />} />
                  <Route path="profile" element={<Profile />} />
                </Route>
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
