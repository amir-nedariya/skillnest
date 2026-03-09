import { useEffect, useState } from "react";
import { getAllUsers, changeUserRole } from "../../api/admin.api";
import { 
  Users, Shield, GraduationCap, User, 
  Search, Filter, MoreVertical, Mail, 
  CheckCircle2, AlertCircle 
} from "lucide-react";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      await changeUserRole(userId, newRole);
      // Update local state so UI reflects change immediately
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      // You could add a toast notification here
    } catch (err) {
      alert("Failed to update role");
    }
  };

  const filteredUsers = users.filter(u => 
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleStyles = (role) => {
    switch (role) {
      case "admin":
        return { bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200", icon: <Shield size={12} /> };
      case "instructor":
        return { bg: "bg-indigo-50", text: "text-indigo-700", border: "border-indigo-200", icon: <GraduationCap size={12} /> };
      default:
        return { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-200", icon: <User size={12} /> };
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8 animate-in fade-in duration-700">
      
      {/* Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Users className="text-blue-600" size={32} />
            User Directory
          </h2>
          <p className="text-slate-500 mt-1">Manage permissions and monitor platform access.</p>
        </div>

        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input 
            type="text"
            placeholder="Search by name or email..."
            className="pl-10 pr-4 py-2.5 w-full md:w-80 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">User Profile</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Contact Details</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">Current Role</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Access Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-400">Loading directory...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-400">No users found matching your search.</td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const style = getRoleStyles(u.role);
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Name Column */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                              {u.name?.charAt(0) || u.email?.charAt(0).toUpperCase()}
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 leading-none">{u.name || "Anonymous"}</p>
                            <p className="text-xs text-slate-400 mt-1 uppercase font-semibold">ID: {u._id.slice(-6)}</p>
                          </div>
                        </div>
                      </td>

                      {/* Email Column */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          <span className="text-sm">{u.email}</span>
                        </div>
                      </td>

                      {/* Role Badge Column */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold ${style.bg} ${style.text} ${style.border}`}>
                          {style.icon}
                          {u.role}
                        </span>
                      </td>

                      {/* Action Column */}
                      <td className="px-6 py-4 text-right">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleUpdate(u._id, e.target.value)}
                          className="bg-white border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-1.5 focus:ring-4 focus:ring-blue-500/10 outline-none hover:border-slate-300 transition-all cursor-pointer font-medium"
                        >
                          <option value="student">Student</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer info */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-200 flex justify-between items-center">
            <p className="text-xs text-slate-500 font-medium">
                Showing <span className="text-slate-900">{filteredUsers.length}</span> of {users.length} total users
            </p>
            <div className="flex gap-2">
                <button className="p-1.5 rounded-md hover:bg-slate-200 text-slate-400 transition-colors">
                    <MoreVertical size={16} />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}