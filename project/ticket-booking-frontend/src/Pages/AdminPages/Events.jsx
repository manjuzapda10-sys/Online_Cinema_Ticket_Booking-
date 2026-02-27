import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  Users,
  IndianRupee,
  X
} from "lucide-react";

import { ApiService } from "../../Services/ApiService";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    capacity: 100,
    price: 0
  });

  const loadEvents = async () => {
    const res = await ApiService.post("/events/list", {  
      isAdminEvent: true,
      isEventPage: true
    });
    setEvents(res.data.events);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const validateForm = () => {
    let newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Event title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.date) newErrors.date = "Event date is required";
    if (!formData.time) newErrors.time = "Event time is required";
    if (formData.capacity <= 0) newErrors.capacity = "Capacity must be greater than 0";
    if (formData.price < 0) newErrors.price = "Price cannot be negative";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const openAddModal = () => {
    setEditingEvent(null);
    setErrors({});
    setFormData({ title: "", description: "", date: "", time: "", capacity: 100, price: 0 });
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setErrors({});
    setFormData(event);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    if (editingEvent) {
      await ApiService.put(`/events/${editingEvent.id}`, formData);
    } else {
      await ApiService.post("/events", formData);
    }

    setShowModal(false);
    loadEvents();
  };

  const handleDelete = async (id) => {
    await ApiService.delete(`/events/${id}`);
    loadEvents();
  };

  const toggleStatus = async (event) => {
    await ApiService.put(`/events/${event.id}`, { active: !event.active });
    loadEvents();
  };

  return (
    <div 
      className="p-8 min-h-screen text-gray-100 relative overflow-hidden"
      style={{
        backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seats-modern-movie-theater-auditorium-dark-stage-lighting-d-film-show-rows-venue-event-space-interior-cinema-365942305.jpg')`,
        // Alternatives (copy-paste karke try kar sakte ho agar yeh pasand na aaye):
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/modern-cinema-auditorium-featuring-rows-red-velvet-seats-large-effect-displaying-screen-light-empty-facing-bright-movie-423722151.jpg')`,
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-cinema-seats-illuminated-spotlight-creating-dramatic-atmosphere-row-plush-red-bathed-soft-light-evoking-382234954.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed", // scroll karne pe background move na kare (cinematic feel)
      }}
    >
      {/* Dark overlay – cards, modal, text sab clear dikhe */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-[1px]"></div>

      {/* Content wrapper – sab overlay ke upar */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Manage Movies</h1>
            <p className="text-gray-400 mt-1">Create, edit and manage all movie events</p>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 hover:shadow-xl transition-all duration-300 shadow-lg"
          >
            <Plus size={20} /> Add Movie
          </button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const progress = ((parseInt(event.bookingCount || 0) / (event.capacity || 1)) * 100).toFixed(1);

            return (
              <div
                key={event.id}
                className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-3xl shadow-xl border border-gray-700 hover:shadow-2xl hover:scale-[1.03] hover:border-indigo-500/50 transition-all duration-300 group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="font-bold text-xl text-white group-hover:text-indigo-300 transition-colors duration-200">
                      {event.title}
                    </h2>
                    <span className={`text-xs font-medium mt-1 inline-block px-3 py-1 rounded-full ${
                      event.active 
                        ? "bg-emerald-900/60 text-emerald-300 group-hover:bg-emerald-800/80" 
                        : "bg-gray-700 text-gray-300 group-hover:bg-gray-600"
                    } transition-colors duration-200`}>
                      {event.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <Pencil
                      onClick={() => openEditModal(event)}
                      className="cursor-pointer text-indigo-400 hover:text-indigo-300 hover:scale-110 transition-all duration-200"
                      size={20}
                    />
                    <Trash2
                      onClick={() => handleDelete(event.id)}
                      className="cursor-pointer text-rose-400 hover:text-rose-300 hover:scale-110 transition-all duration-200"
                      size={20}
                    />
                  </div>
                </div>

                <p className="text-gray-300 mb-5 line-clamp-2 group-hover:text-gray-200 transition-colors duration-200">
                  {event.description}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center gap-2 bg-gray-800/70 p-3 rounded-2xl text-blue-300 hover:bg-gray-700 transition-colors duration-200">
                    <Calendar size={18} />
                    <span>{event.date?.split("T")[0] || "N/A"}</span>
                  </div>

                  <div className="flex items-center gap-2 bg-gray-800/70 p-3 rounded-2xl text-cyan-300 hover:bg-gray-700 transition-colors duration-200">
                    <Clock size={18} />
                    <span>{event.time || "N/A"}</span>
                  </div>

                  <div className="flex items-center gap-2 bg-gray-800/70 p-3 rounded-2xl text-indigo-300 hover:bg-gray-700 transition-colors duration-200">
                    <Users size={18} />
                    <span>{event.bookingCount || 0} / {event.capacity || 0}</span>
                  </div>

                  <div className="flex items-center gap-2 bg-gray-800/70 p-3 rounded-2xl text-emerald-300 hover:bg-gray-700 transition-colors duration-200">
                    <IndianRupee size={18} />
                    <span>{event.price || 0}</span>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-400 mb-1">
                    <span>Booking Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2.5 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-700 to-blue-500 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-300">Status</span>
                  <button
                    onClick={() => toggleStatus(event)}
                    className={`w-14 h-7 rounded-full relative transition-all duration-300 shadow-inner ${
                      event.active ? "bg-emerald-600" : "bg-gray-600"
                    } hover:scale-105`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all duration-300 shadow-md ${
                        event.active ? "translate-x-7" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-900 p-8 rounded-3xl w-full max-w-2xl relative shadow-2xl border border-gray-700">
              <button
                className="absolute top-5 right-5 text-gray-400 hover:text-white hover:scale-110 transition-all duration-200"
                onClick={() => setShowModal(false)}
              >
                <X size={28} />
              </button>

              <h2 className="text-2xl font-bold mb-6 text-white">
                {editingEvent ? "Edit Movie" : "Add New Movie"}
              </h2>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Movie Title</label>
                  <input
                    placeholder="Enter movie title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200 placeholder-gray-500"
                  />
                  {errors.title && <p className="text-rose-400 text-sm mt-1">{errors.title}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                  <input
                    placeholder="Enter description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200 placeholder-gray-500"
                  />
                  {errors.description && <p className="text-rose-400 text-sm mt-1">{errors.description}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Date</label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200"
                    />
                    {errors.date && <p className="text-rose-400 text-sm mt-1">{errors.date}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Time</label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200"
                    />
                    {errors.time && <p className="text-rose-400 text-sm mt-1">{errors.time}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Capacity</label>
                    <input
                      type="number"
                      placeholder="Total seats"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200 placeholder-gray-500"
                    />
                    {errors.capacity && <p className="text-rose-400 text-sm mt-1">{errors.capacity}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Price (₹)</label>
                    <input
                      type="number"
                      placeholder="Ticket price"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full p-3 bg-gray-800 border border-gray-700 rounded-2xl text-white focus:outline-none focus:border-indigo-500 focus:bg-gray-800/80 transition-all duration-200 placeholder-gray-500"
                    />
                    {errors.price && <p className="text-rose-400 text-sm mt-1">{errors.price}</p>}
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-8">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-8 py-3 bg-gray-800 text-gray-300 rounded-2xl hover:bg-gray-700 hover:shadow-md transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-8 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 hover:shadow-lg transition-all duration-200"
                  >
                    {editingEvent ? "Update Movie" : "Add Movie"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEvents;