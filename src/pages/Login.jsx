import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import logo from "../assets/antika_logo.png"
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/login", { email, password });
      const token = response.data.Token;
      localStorage.setItem("token", token);
      navigate("/dashboard");
    } catch (err) {
      setError("Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 text-gray-100">
      <div className="w-full max-w-lg p-10 space-y-8 bg-gray-800 rounded-xl shadow-2xl transform transition-all duration-300 hover:scale-105">
        <div className="flex justify-center">
          <img src={logo} alt="logo" className="w-32 h-32" />
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="block text-md font-medium text-gray-400">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 mt-1 bg-gray-700 border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
              placeholder="example@restaurant.com"
              disabled={loading}
            />
          </div>
          <div>
            <label className="block text-md font-medium text-gray-400">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 mt-1 bg-gray-700 border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400"
              placeholder="••••••••"
              disabled={loading}
            />
          </div>
          {error && (
            <p className="text-sm font-medium text-red-400 text-center">
              {error}
            </p>
          )}

          {loading ? (
            <div className="flex justify-center">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <button
              type="submit"
              className="w-full px-4 py-3 text-lg font-bold text-white bg-yellow-700 rounded-lg shadow-lg hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300"
            >
              Login
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;