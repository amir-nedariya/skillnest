import { useEffect, useState } from "react";
import { getAdminCourses } from "../../api/admin.api";
import { 
  BookOpen, 
  Search, 
  Filter, 
  MoreVertical, 
  ExternalLink, 
  Layers, 
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminCourses()
      .then(res => setCourses(res.data))
      .finally(() => setLoading(false));
  }, []);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'published':
        return "bg-emerald-50 text-emerald-700 border-emerald-100 ring-emerald-500/20";
      case 'pending':
        return "bg-amber-50 text-amber-700 border-amber-100 ring-amber-500/20";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100 ring-slate-500/20";
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-widest mb-2">
            <Layers size={14} />
            Content Management
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Course Inventory</h1>
          <p className="text-slate-500 mt-1">Review, approve, and manage all educational content.</p>
        </div>

        <div className="flex items-center gap-3">
            <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search courses..." 
                    className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 outline-none w-64 transition-all"
                />
            </div>
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                <Filter size={20} className="text-slate-600" />
            </button>
        </div>
      </div>

      {/* --- COURSE GRID --- */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-slate-100 animate-pulse rounded-2xl border border-slate-200"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map(course => (
            <div
              key={course._id}
              className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Thumbnail Placeholder */}
              <div className="h-40 bg-slate-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen size={48} className="text-slate-300 group-hover:text-blue-400 transition-colors" />
                </div>
                
                {/* Status Badge Over Image */}
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ring-2 backdrop-blur-md ${getStatusStyle(course.status)}`}>
                  {course.status}
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex-grow">
                <div className="flex justify-between items-start mb-2">
                    <h2 className="font-bold text-slate-800 text-lg leading-snug group-hover:text-blue-600 transition-colors">
                        {course.title}
                    </h2>
                </div>
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">
                  {course.description || "No description provided for this course inventory item."}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Price</span>
                        <span className="text-lg font-black text-slate-900 flex items-center">
                            <DollarSign size={16} className="text-emerald-500" />
                            {course.price}
                        </span>
                    </div>
                    
                    <button className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-200">
                        Details <ExternalLink size={14} />
                    </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && courses.length === 0 && (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm mb-4">
                <AlertCircle className="text-slate-300" size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No courses found</h3>
            <p className="text-slate-500">Wait for instructors to upload new content.</p>
        </div>
      )}
    </div>
  );
};

export default Courses;