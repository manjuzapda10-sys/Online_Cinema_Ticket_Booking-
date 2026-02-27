import { useEffect, useState } from "react";
import { Pencil, X, Download, ChevronDown, Search, XCircle } from "lucide-react";
import getStatus from "../../Helper/getStatus";
import formatDate from "../../Helper/formatDate";
import EditBookingModal from "../../Components/EditBookingModal";
import { ApiService } from "../../Services/ApiService";

export default function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("");

  const loadTickets = async () => {
    const response = await ApiService.get("/tickets/list");
    const tickets = response?.data;
    if (!tickets) {
      console.log("No ticket data received", response);
      return;
    }

    const formatted = tickets.map((item) => ({
      id: item.id,
      user: item.user?.name,
      event: item.event?.title,
      date: formatDate(item.event?.date),
      rawDate: item.event?.date,
      time: item.event?.time,
      tickets: item.seats.join(', '),
      price: item.price,
      status: getStatus(item.event?.date, item.event?.time),
      capacity: item?.event?.capacity
    }));

    setBookings(formatted);
    setFilteredBookings(formatted);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    let temp = [...bookings];

    if (searchTerm.trim() !== "") {
      temp = temp.filter((b) =>
        b.id.toString().includes(searchTerm) ||
        b.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.event.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "") {
      temp = temp.filter((b) => b.status === statusFilter);
    }

    if (eventFilter !== "") {
      temp = temp.filter((b) => b.event === eventFilter);
    }

    setFilteredBookings(temp);
  }, [searchTerm, statusFilter, eventFilter, bookings]);

  const openEditModal = (booking) => {
    setSelectedBooking(booking);
    setIsEditOpen(true);
  };

  const closeModal = () => {
    setIsEditOpen(false);
    setSelectedBooking(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSelectedBooking((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (data) => {
    await ApiService.put(`/tickets/update/${data.id}`, data);
    loadTickets();
    closeModal();
  };

  const deleteBooking = async (booking) => {
    await ApiService.delete(`/tickets/delete/${booking.id}`);
    loadTickets();
  };

  const handleExport = async (booking) => {
    try {
      const response = await ApiService.postBlob(
        "/tickets/export/excel",
        Array.isArray(booking) ? booking : [booking]
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tickets.xlsx");

      document.body.appendChild(link);
      link.click();

      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Excel download error:", error);
    }
  };

  const eventNames = bookings.map((b) => b.event);
  const uniqueEvents = [...new Set(eventNames)];

  return (
    <div
      className="w-full p-6 min-h-screen text-gray-100 relative overflow-hidden"
      style={{
        backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seats-modern-movie-theater-auditorium-dark-stage-lighting-d-film-show-rows-venue-event-space-interior-cinema-365942305.jpg')`,
        // Alternatives (agar yeh pasand na aaye to inme se try karo):
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/modern-cinema-auditorium-featuring-rows-red-velvet-seats-large-screen-displaying-effect-light-empty-facing-bright-movie-426755704.jpg')`,
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-cinema-seats-illuminated-spotlight-creating-dramatic-atmosphere-row-plush-red-bathed-soft-light-evoking-382234954.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed", // scroll pe background fixed rahega
      }}
    >
      {/* Dark overlay – table aur text clear dikhe */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-[1px]"></div>

      {/* Content sab yahan overlay ke upar */}
      <div className="relative z-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Manage Bookings</h1>
          <p className="text-gray-400 mt-2">
            View, edit, delete and manage all ticket bookings
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-3 w-full">
            {/* Search */}
            <div className="relative flex-1 min-w-[240px]">
              <button className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Search size={18} />
              </button>
              <input
                type="text"
                placeholder="Search by ID, user, or event..."
                className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div className="relative min-w-[180px]">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 focus:outline-none focus:border-indigo-500 transition-all duration-200"
              >
                <option value="">All Status</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="LIVE">Live</option>
                <option value="COMPLETED">Completed</option>
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>

            {/* Event Filter */}
            <div className="relative min-w-[220px]">
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="w-full appearance-none px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-gray-100 focus:outline-none focus:border-indigo-500 transition-all duration-200"
              >
                <option value="">All Movies</option>
                {uniqueEvents.map((event, index) =>
                  event ? (
                    <option key={index} value={event}>
                      {event}
                    </option>
                  ) : null
                )}
              </select>
              <ChevronDown
                size={18}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
            </div>
          </div>

          <button
            className="flex items-center gap-2 px-6 py-3 bg-gray-800 border border-gray-700 text-gray-200 rounded-xl hover:bg-gray-700 hover:border-indigo-500 hover:text-white transition-all duration-200 shadow-sm"
            onClick={() => handleExport(filteredBookings)}
          >
            <Download size={18} /> Export
          </button>
        </div>

        {/* Table */}
        <div className="bg-gray-900/90 rounded-xl overflow-hidden border border-gray-800 shadow-xl backdrop-blur-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-800/80">
              <tr>
                <th className="p-5 text-left font-semibold text-gray-300">Booking ID</th>
                <th className="p-5 text-left font-semibold text-gray-300">User</th>
                <th className="p-5 text-left font-semibold text-gray-300">Movie</th>
                <th className="p-5 text-left font-semibold text-gray-300">Date</th>
                <th className="p-5 text-left font-semibold text-gray-300">Time</th>
                <th className="p-5 text-left font-semibold text-gray-300">Tickets</th>
                <th className="p-5 text-left font-semibold text-gray-300">Status</th>
                <th className="p-5 text-center font-semibold text-gray-300">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="border-b border-gray-800 hover:bg-gray-800/60 transition-all duration-200 group"
                >
                  <td className="p-5">
                    <span className="text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                      {booking.id}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className="text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                      {booking.user}
                    </span>
                  </td>
                  <td className="p-5">
                    <span className="text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                      {booking.event}
                    </span>
                  </td>
                  <td className="p-5 text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                    {booking.date}
                  </td>
                  <td className="p-5 text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                    {booking.time}
                  </td>
                  <td className="p-5 text-gray-300 group-hover:text-indigo-300 transition-colors duration-200">
                    {booking.tickets}
                  </td>
                  <td className="p-5">
                    <span
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all duration-200 ${
                        booking.status === "UPCOMING"
                          ? "bg-indigo-900/70 text-indigo-300 group-hover:bg-indigo-800"
                          : booking.status === "LIVE"
                            ? "bg-emerald-900/70 text-emerald-300 group-hover:bg-emerald-800"
                            : "bg-gray-700 text-gray-300 group-hover:bg-gray-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="p-5 text-center flex items-center justify-center gap-3">
                    <button
                      onClick={() => openEditModal(booking)}
                      className="p-2.5 rounded-lg bg-gray-800 hover:bg-indigo-900/50 text-indigo-400 hover:text-indigo-300 transition-all duration-200"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => deleteBooking(booking)}
                      className="p-2.5 rounded-lg bg-gray-800 hover:bg-rose-900/50 text-rose-400 hover:text-rose-300 transition-all duration-200"
                    >
                      <XCircle size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              No bookings found
            </div>
          )}
        </div>

        <EditBookingModal
          isEditOpen={isEditOpen}
          selectedBooking={selectedBooking}
          closeModal={closeModal}
          handleChange={handleChange}
          handleSave={handleSave}
        />
      </div>
    </div>
  );
}