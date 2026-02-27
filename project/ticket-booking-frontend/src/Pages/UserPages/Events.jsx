import { useEffect, useState } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import BookingModal from "../../Components/BookingModal.jsx";
import getStatus from "../../Helper/getStatus.js";
import { ApiService } from "../../Services/ApiService.js";

const Events = () => {
    const user = JSON.parse(localStorage.getItem('authDetail-tickethub'));
    const id = user.id;
    const [events, setEvents] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const loadEvents = async () => {
        const res = await ApiService.post("/events/list", {});
        let upcomingCount = 0;
        let launchedCount = 0;

        const formattedData = res.data.events.map((event) => {
            const isoDate = event.date;
            const date = new Date(isoDate);
            const options = { month: "short", day: "2-digit", year: "numeric" };
            const formatted = date.toLocaleDateString("en-US", options);
            const status = getStatus(event.date, event.time);
            if (status === "LIVE") launchedCount++;
            if (status === "UPCOMING") upcomingCount++;
            return { ...event, date: formatted };
        });

        setEvents(formattedData);
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const handleBooking = async (data) => {
        const payload = { 
            eventId: data.id, 
            userId: id, 
            price: data.total, 
            noOfTickets: data.ticketCount, 
            seats: data.seats 
        };
        const response = await ApiService.post("/tickets/add", payload);
        alert(response?.description);
        setOpen(false);
        loadEvents();
    };

    return (
        <div 
            className="min-h-screen text-gray-100 p-10 relative overflow-hidden"
            style={{
                backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seat-movie-theater-cinematic-background-your-project-perfect-ambiance-filmmaking-presentations-bathed-soft-370136722.jpg')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed",
            }}
        >
            {/* Background ko thoda readable banane ke liye halka overlay */}
            <div className="absolute inset-0 bg-black/65"></div>

            {/* Cards aur baaki sab kuch bilkul same */}
            <div className="relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {events.map((event) => (
                        <div
                            key={event.id}
                            className="bg-black-900 rounded-3xl p-7 shadow-xl border border-gray-800 hover:shadow-2xl hover:scale-[1.03] hover:border-indigo-700/50 transition-all duration-300 flex flex-col justify-between"
                        >
                            <div>
                                <h3 className="text-xl font-bold text-white mb-3">
                                    {event.title}
                                </h3>
                                <p className="text-gray-300 text-sm mb-6 line-clamp-3">
                                    {event.description}
                                </p>

                                <div className="space-y-4 text-sm text-gray-300">
                                    <div className="flex items-center gap-3">
                                        <Calendar size={18} className="text-indigo-400" /> 
                                        <span>{event.date}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Clock size={18} className="text-indigo-400" /> 
                                        <span>{event.time}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Users size={18} className="text-indigo-400" /> 
                                        <span>
                                            {parseInt(event.bookingCount || 0)} / {event.capacity || 0} booked
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                                        <span>Availability</span>
                                        <span>
                                            {100 - Math.round((parseInt(event.bookingCount || 0) / (event.capacity || 1)) * 100)}%
                                        </span>
                                    </div>
                                    <div className="w-full h-2.5 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-500"
                                            style={{ 
                                                width: `${100 - Math.round((parseInt(event.bookingCount || 0) / (event.capacity || 1)) * 100)}%` 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-gray-800 pt-6 mt-6">
                                <div>
                                    <p className="text-sm text-gray-400">Price</p>
                                    <p className="text-2xl font-bold text-white">₹{event.price}</p>
                                </div>

                                <button 
                                    className="bg-indigo-700 text-white cursor-pointer px-8 py-3 rounded-xl text-base font-medium hover:bg-indigo-600 hover:shadow-lg transition-all duration-300"
                                    onClick={() => {
                                        setSelectedEvent(event);
                                        setOpen(true);
                                    }}
                                >
                                    Book Now
                                </button>
                            </div>
                        </div>
                    ))}

                    {open && (
                        <BookingModal
                            event={selectedEvent}
                            isOpen={open}
                            onConfirm={handleBooking}
                            onClose={() => setOpen(false)}
                        />
                    )}
                </div>

                {events.length === 0 && (
                    <div className="text-center text-gray-500 text-xl mt-20">
                        No events available at the moment.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Events;