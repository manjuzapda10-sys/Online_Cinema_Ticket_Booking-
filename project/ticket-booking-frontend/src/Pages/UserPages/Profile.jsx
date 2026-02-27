import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar, Save, Edit2 } from "lucide-react";
import { ApiService } from "../../Services/ApiService.js";

const Profile = () => {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const id = JSON.parse(localStorage.getItem('authDetail-tickethub')).id;

    const getUserProfile = async () => {
        try {
            setLoading(true);
            const response = await ApiService.get(`/users/${id}`);
            setUser(response.data);
            setFormData({
                name: response.data.name,
                email: response.data.email,
                memberSince: response.data.createdAt.split("T")[0],
                phone: response.data.phone
            });
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getUserProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        await ApiService.put(`/users/update/${id}`, formData);
        setIsEditing(false);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center">
                <div className="text-center text-gray-300 text-xl font-medium">
                    Loading profile...
                </div>
            </div>
        );
    }

    return (
        <div 
            className="w-full min-h-screen bg-gray-900 py-16 px-4 flex justify-center items-start relative overflow-hidden"
            style={{
                backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seat-movie-theater-cinematic-background-your-project-perfect-ambiance-filmmaking-presentations-bathed-soft-370136722.jpg')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed",
            }}
        >
            {/* Background image ko thoda readable banane ke liye halka overlay */}
            <div className="absolute inset-0 bg-black/65"></div>

            {/* Profile card bilkul same rahega */}
            <div className="w-full max-w-lg bg-gray-800/90 rounded-3xl shadow-2xl p-6 border border-gray-700 backdrop-blur-sm relative z-10">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                            <User className="text-indigo-400" size={22} />
                            Personal Information
                        </h2>
                        <p className="text-sm text-gray-400 mt-1">Update your details</p>
                    </div>

                    {isEditing ? (
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-xl hover:bg-indigo-700 transition-all duration-200 shadow-md text-sm"
                        >
                            <Save size={16} /> Save
                        </button>
                    ) : (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 border border-indigo-500 text-indigo-400 px-4 py-2 rounded-xl hover:bg-indigo-950/60 hover:border-indigo-400 transition-all duration-200 text-sm"
                        >
                            <Edit2 size={16} /> Edit
                        </button>
                    )}
                </div>

                {/* Profile Center */}
                <div className="flex flex-col items-center text-center mb-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                        {user.initials}
                    </div>

                    <h3 className="text-xl font-bold mt-3 text-white">{user.name}</h3>
                    <p className="text-gray-400 text-sm mt-1">{user?.email || "Email"}</p>

                    <div className="flex gap-3 mt-4">
                        <span className="px-4 py-1 rounded-full text-xs font-medium bg-indigo-950/70 text-indigo-300 border border-indigo-800/50">
                            {user.role || "User"}
                        </span>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-8 text-center">
                    <div className="bg-gray-800/60 p-4 rounded-xl border border-gray-700">
                        <p className="text-2xl font-bold text-white">{user.totalBookings || 0}</p>
                        <p className="text-xs text-gray-400 mt-1">Bookings</p>
                    </div>
                    <div className="bg-gray-800/60 p-4 rounded-xl border border-gray-700">
                        <p className="text-2xl font-bold text-white">{user.cancelledBookings || 0}</p>
                        <p className="text-xs text-gray-400 mt-1">Cancelled</p>
                    </div>
                </div>

                {/* Editable Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="flex items-center gap-2 text-gray-300 font-medium mb-1.5 text-sm">
                            <User size={16} className="text-indigo-400" /> Full Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData?.name || ""}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500 transition-all duration-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-gray-300 font-medium mb-1.5 text-sm">
                            <Mail size={16} className="text-indigo-400" /> Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData?.email || ""}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500 transition-all duration-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-gray-300 font-medium mb-1.5 text-sm">
                            <Calendar size={16} className="text-indigo-400" /> Member Since
                        </label>
                        <input
                            type="date"
                            value={formData?.memberSince || ""}
                            disabled={!isEditing}
                            name="memberSince"
                            onChange={handleChange}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500 transition-all duration-200 text-sm"
                        />
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-gray-300 font-medium mb-1.5 text-sm">
                            <Phone size={16} className="text-indigo-400" /> Mobile
                        </label>
                        <input
                            type="text"
                            name="mobile"
                            value={formData?.phone || ""}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-800 border border-gray-700 text-gray-100 disabled:opacity-60 focus:outline-none focus:border-indigo-500 transition-all duration-200 text-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;