import { useState, useEffect } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import BookingModal from "../../Components/BookingModal.jsx";
import getStatus from "../../Helper/getStatus.js";
import { useNavigate } from "react-router-dom";
import { ApiService } from "../../Services/ApiService.js";

const dashboardStats = [
    {
        id: 1,
        title: "Total Bookings",
        value: 2,
        bg: "bg-gray-800/90",
        iconBg: "bg-indigo-600",
    },
    {
        id: 2,
        title: "Available Movies ",
        value: 4,
        tag: "Upcoming and Live",
        bg: "bg-gray-800/90",
        iconBg: "bg-indigo-600",
    },
];

const Dashboard = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('authDetail-tickethub'));
    const name = user.name.split(' ')[0];
    const id = user.id;
    const [events, setEvents] = useState([]);
    const [open, setOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [dashBoardStatasctics, setDashBoardStatistics] = useState(dashboardStats);

    const loadEvents = async () => {
        const res = await ApiService.post("/events/list", {});

        console.log(res);
        let status = "";
        let upcomingCount = 0;
        let launchedCount = 0;
        const formattedData = res.data.events.map((event) => {
            const isoDate = event.date;
            const date = new Date(isoDate);
            const options = { month: "short", day: "2-digit", year: "numeric" };
            const formatted = date.toLocaleDateString("en-US", options);
            status = getStatus(event.date, event.time);
            if (status === "LIVE") launchedCount++;
            if (status === "UPCOMING") upcomingCount++;
            return { ...event, date: formatted };
        });
        setEvents(formattedData);

        const totalBookings = res?.data?.totalBookings;
        const modifiedStats = dashBoardStatasctics.map((item) => {
            if (item.id === 1) {
                return { ...item, value: totalBookings || 0 };
            }
            if (item.id === 2) {
                return { ...item, value: launchedCount + upcomingCount };
            }
            return item;
        });
        setDashBoardStatistics(modifiedStats);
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
            className="min-h-screen text-gray-100 relative overflow-hidden"
            style={{
                backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seat-movie-theater-cinematic-background-your-project-perfect-ambiance-filmmaking-presentations-bathed-soft-370136722.jpg')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundAttachment: "fixed",
            }}
        >
            {/* Profile page wali image ke saath match karne ke liye same overlay */}
            <div className="absolute inset-0 bg-black/65"></div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Greeting Section */}
                <div className="mb-12">
                    <h1 className="text-4xl font-bold text-white">
                        Good day, {name}!
                    </h1>
                    <p className="text-gray-400 mt-2 text-lg">
                        Here's what's happening with your bookings
                    </p>
                </div>

                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-16">
                    {dashBoardStatasctics.map((stat) => (
                        <div
                            key={stat.id}
                            className={`p-8 rounded-3xl ${stat.bg} backdrop-blur-sm border border-gray-700 shadow-xl flex justify-between items-center hover:shadow-2xl hover:scale-[1.02] transition-all duration-300`}
                        >
                            <div className="w-full">
                                <div className="flex w-full justify-between items-center mb-6">
                                    <div className={`w-14 h-14 ${stat.iconBg} flex items-center justify-center rounded-2xl shadow-lg`}>
                                        <Users size={24} className="text-white" />
                                    </div>
                                    <div>
                                        {stat.tag && (
                                            <span className="text-xs font-semibold text-indigo-300 bg-indigo-950/60 px-4 py-2 rounded-full border border-indigo-800/40">
                                                {stat.tag}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-base font-medium">{stat.title}</p>
                                    <h3 className="text-4xl font-bold mt-2 text-white">{stat.value}</h3>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Popular Movies Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Popular Movies</h2>
                        <p className="text-gray-400 text-base mt-1">Book your tickets now</p>
                    </div>
                    <button 
                        onClick={() => navigate('/user/events')} 
                        className="text-indigo-400 text-base font-medium hover:text-indigo-300 hover:underline transition-colors duration-200"
                    >
                        View All →
                    </button>
                </div>

                {/* Movies Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map((event) => (
                        <div
                            key={event.id}
                            className="bg-gray-800 rounded-3xl p-6 shadow-xl border border-gray-700 hover:shadow-2xl hover:scale-[1.02] hover:border-indigo-600/50 transition-all duration-300 flex flex-col justify-between"
                        >
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">
                                    {event.title}
                                </h3>
                                <p className="text-gray-400 text-sm mb-6 line-clamp-3">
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
                                        <span>{parseInt(event.bookingCount || 0)}/{event.capacity || 0} booked</span>
                                    </div>
                                </div>

                                <div className="mt-8">
                                    <div className="flex justify-between text-xs text-gray-400 mb-2">
                                        <span>Availability</span>
                                        <span>{100 - (parseInt(event.bookingCount || 0) / (event.capacity || 1)) * 100}%</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-500"
                                            style={{ width: `${100 - (parseInt(event.bookingCount || 0) / (event.capacity || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-gray-700 pt-6 mt-6">
                                <div>
                                    <p className="text-sm text-gray-400">Price</p>
                                    <p className="text-2xl font-bold text-white">₹{event.price}</p>
                                </div>

                                <button 
                                    className="bg-indigo-600 text-white cursor-pointer px-8 py-3 rounded-xl text-base font-medium hover:bg-indigo-700 hover:shadow-lg transition-all duration-300"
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
                </div>
            </div>

            {open && (
                <BookingModal
                    event={selectedEvent}
                    isOpen={open}
                    onConfirm={handleBooking}
                    onClose={() => setOpen(false)}
                />
            )}
        </div>
    );
};

export default Dashboard;