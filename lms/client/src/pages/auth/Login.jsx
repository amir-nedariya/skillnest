import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();
  const { saveAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await authApi.login({ email, password });
      saveAuth(res.data.token, res.data.user);
      toast.success("Login successful!");

      if (res.data.user.role === "admin") navigate("/admin");
      else navigate("/student");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-md bg-white border rounded-xl p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Login</h1>
        <input className="w-full border p-3 rounded" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input className="w-full border p-3 rounded" placeholder="Password" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <button className="w-full bg-blue-600 text-white py-3 rounded">Login</button>
        <p className="text-sm text-gray-600">
          New user? <Link className="text-blue-600" to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;