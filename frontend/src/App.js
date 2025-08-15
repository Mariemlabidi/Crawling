// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import ConnectAccounts from './components/ConnectAccounts';
import PrivateRoute from './components/PrivateRoute';
import TwitterAnalytics from './components/TwitterAnalytics';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            <Route path="/twitter-analytics" element={
              <PrivateRoute>
                <TwitterAnalytics />
              </PrivateRoute>
            } />
            <Route path="/connect" element={
              <PrivateRoute>
                <ConnectAccounts />
              </PrivateRoute>
            } />
            <Route path="/" element={<Dashboard />} />
          </Routes>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;