import { useEffect, useState } from "react";
import { Calendar, Clock, Ticket, Download, X } from "lucide-react";
import formatDate from "../../Helper/formatDate";
import getStatus from "../../Helper/getStatus";
import { ApiService } from "../../Services/ApiService";

const statusStyles = {
    UPCOMING: "bg-indigo-900/70 text-indigo-300 border border-indigo-700/50",
    COMPLETED: "bg-emerald-900/70 text-emerald-300 border border-emerald-700/50",
    LIVE: "bg-emerald-900/70 text-emerald-300 border border-emerald-700/50",
    CANCELLED: "bg-rose-900/70 text-rose-300 border border-rose-700/50",
};

const formatBookedOn = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
};

const CancelModal = ({ booking, onClose, onConfirm }) => {
    if (!booking) return null;

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-900/95 rounded-3xl p-8 w-[90%] max-w-md shadow-2xl relative border border-gray-700">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-gray-200 transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 flex items-center justify-center rounded-full bg-rose-900/60 border border-rose-700/50">
                        <X size={40} className="text-rose-400" />
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-white text-center mb-3">
                    Cancel Booking
                </h2>
                <p className="text-gray-300 text-center mb-8">
                    Are you sure you want to cancel this booking?
                </p>

                <div className="flex gap-4">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 bg-gray-800 text-gray-300 rounded-xl hover:bg-gray-700 transition-all duration-200 border border-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(booking)}
                        className="flex-1 py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-all duration-200 shadow-md"
                    >
                        Sure, Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const id = JSON.parse(localStorage.getItem("authDetail-tickethub")).id;

    const loadEventsByUser = async () => {
        const response = await ApiService.get(`/tickets/list/${id}`);
        const mapped = response.data.map((b) => ({
            id: b.id,
            eventName: b.event.title,
            status: getStatus(b.event.date, b.event.time),
            date: formatDate(b.event.date),
            time: b.event.time,
            tickets: b.seats.join(', '),
            bookedOn: formatBookedOn(b.createdAt),
        }));

        setBookings(mapped);
    };

    useEffect(() => {
        loadEventsByUser();
    }, []);

    const handleDownload = async (booking) => {
        try {
            const response = await ApiService.postBlob("/tickets/export/excel", Array.isArray(booking) ? booking : [booking]);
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

    return (
        <div 
            className="p-6 min-h-screen text-gray-100 relative overflow-hidden"
            style={{
                backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seat-movie-theater-cinematic-background-your-project-perfect-ambiance-filmmaking-presentations-bathed-soft-370136722.jpg')`,
                // Alternatives (agar yeh pasand na aaye to inme se try karo – sab light/soft vibe wale):
                // backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-cinema-auditorium-red-seats-wide-angle-low-key-view-modern-rows-upholstered-warm-wooden-wall-panels-soft-ceiling-425384195.jpg')`,
                // backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-modern-cinema-theater-red-seats-illuminated-screen-comfortable-chairs-ready-movie-night-anticipation-film-385458378.jpg')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed", // scroll pe fixed rahega
            }}
        >
            {/* Lighter overlay taaki cards aur text clear dikhe */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"></div>

            <div className="relative z-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white">My Bookings</h1>
                    <p className="text-gray-400 mt-2">
                        View and manage all your ticket bookings
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bookings.map((booking) => (
                        <div
                            key={booking.id}
                            className="bg-gray-900/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-gray-700/70 hover:shadow-2xl hover:border-indigo-600/50 hover:scale-[1.02] transition-all duration-300"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h2 className="font-semibold text-lg text-white">
                                        {booking.eventName}
                                    </h2>
                                    <p className="text-xs text-gray-400 mt-1">
                                        Booking ID: {booking.id}
                                    </p>
                                </div>
                                <span
                                    className={`text-xs px-3 py-1.5 rounded-full font-medium border ${statusStyles[booking.status]}`}
                                >
                                    {booking.status}
                                </span>
                            </div>

                            <div className="space-y-4 text-sm">
                                <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700/50">
                                    <div className="flex items-center text-xs text-gray-300 space-x-2 mb-1">
                                        <Calendar size={14} className="text-indigo-400" />
                                        <span>Date</span>
                                    </div>
                                    <p className="text-gray-200">{booking.date}</p>
                                </div>

                                <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700/50">
                                    <div className="flex items-center text-xs text-gray-300 space-x-2 mb-1">
                                        <Clock size={14} className="text-cyan-400" />
                                        <span>Time</span>
                                    </div>
                                    <p className="text-gray-200">{booking.time}</p>
                                </div>

                                <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700/50">
                                    <div className="flex items-center text-xs text-gray-300 space-x-2 mb-1">
                                        <Ticket size={14} className="text-indigo-400" />
                                        <span>Tickets</span>
                                    </div>
                                    <p className="text-gray-200">{booking.tickets} Seat(s)</p>
                                </div>

                                <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-700/50">
                                    <p className="text-xs text-gray-400">Booked On:</p>
                                    <p className="text-gray-200">{booking.bookedOn}</p>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button 
                                    className="flex-1 flex items-center justify-center gap-2 bg-gray-800 text-gray-300 text-sm px-4 py-3 rounded-xl border border-gray-700 hover:bg-gray-700 hover:border-indigo-600 transition-all duration-200"
                                    onClick={() => handleDownload(booking)}
                                >
                                    <Download size={16} />
                                    Download
                                </button>

                                <button
                                    onClick={() => {
                                        setSelectedBooking(booking);
                                        setShowCancelModal(true);
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 bg-rose-900/70 text-rose-300 text-sm px-4 py-3 rounded-xl border border-rose-800/50 hover:bg-rose-800/70 transition-all duration-200"
                                >
                                    <X size={16} />
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {bookings.length === 0 && (
                    <div className="text-center text-gray-500 mt-16 text-xl">
                        No bookings found.
                    </div>
                )}

                {showCancelModal && (
                    <CancelModal
                        booking={selectedBooking}
                        onClose={() => setShowCancelModal(false)}
                        onConfirm={async (bookingToCancel) => {
                            await ApiService.delete(`/tickets/delete/${bookingToCancel.id}`);
                            setShowCancelModal(false);
                            loadEventsByUser();
                        }}
                    />
                )}
            </div>
        </div>
    );
};

export default MyBookings;