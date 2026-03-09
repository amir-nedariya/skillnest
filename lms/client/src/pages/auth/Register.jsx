import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../../api";
import { toast } from "sonner";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await authApi.register({ ...form, role: "student" });
      toast.success("Registered! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Register failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-md bg-white border rounded-xl p-6 space-y-4">
        <h1 className="text-2xl font-semibold">Register</h1>
        <input className="w-full border p-3 rounded" placeholder="Name" value={form.name} onChange={(e)=>setForm({ ...form, name: e.target.value })} />
        <input className="w-full border p-3 rounded" placeholder="Email" value={form.email} onChange={(e)=>setForm({ ...form, email: e.target.value })} />
        <input className="w-full border p-3 rounded" placeholder="Password" type="password" value={form.password} onChange={(e)=>setForm({ ...form, password: e.target.value })} />
        <button className="w-full bg-blue-600 text-white py-3 rounded">Create Account</button>
        <p className="text-sm text-gray-600">
          Already have account? <Link className="text-blue-600" to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;