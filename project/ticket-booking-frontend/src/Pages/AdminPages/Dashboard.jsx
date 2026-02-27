import { CalendarCheck, IndianRupee } from "lucide-react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useState } from "react";
import getStatus from "../../Helper/getStatus";
import formatDate from "../../Helper/formatDate";
import { useNavigate } from "react-router-dom";
import { ApiService } from "../../Services/ApiService";

// Stats cards config (same as before)
const stats = [
  {
    id: 1,
    title: "Total Bookings (24 hours)",
    value: 0,
    bg: "bg-gray-900/70 hover:bg-gray-800/90",
    iconBg: "bg-indigo-800",
    icon: CalendarCheck,
  },
  {
    id: 2,
    title: "Total Revenue (24 hours)",
    value: 0,
    bg: "bg-gray-900/70 hover:bg-gray-800/90",
    iconBg: "bg-emerald-800",
    icon: IndianRupee,
  },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashBoardStatasctics, setDashBoardStatistics] = useState(stats);
  const [events, setEvents] = useState([]);
  const [bookingCount, setBookingCount] = useState([]);
  const [bookingRevenue, setBookingRevenue] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingCapacity, setBookingCapacity] = useState([]);
  const [cancelCount, setCancelledCount] = useState([]);
  const [eventStatus, setEventStatus] = useState([]);

  const barChartOptions = {
    chart: { type: "column", backgroundColor: "transparent" },
    title: { text: null },
    credits: { enabled: false },
    xAxis: {
      categories: bookingRevenue.map((item) => item.name),
      labels: { style: { color: "#e5e7eb" } },
    },
    yAxis: {
      min: 0,
      title: { text: "Values", style: { color: "#e5e7eb" } },
      labels: { style: { color: "#e5e7eb" } },
      gridLineColor: "#4b5563",
    },
    legend: { itemStyle: { color: "#e5e7eb" } },
    colors: ["#60a5fa", "#93c5fd", "#f87171", "#34d399"],
    series: [
      { name: "Booking", data: bookingCount },
      { name: "Capacity", data: bookingCapacity },
      { name: "Cancelled", data: cancelCount },
      { name: "Revenue", data: bookingRevenue.map((i) => i.y || 0) },
    ],
  };

  const pieChartOptions = {
    chart: { type: "pie", backgroundColor: "transparent" },
    title: { text: "" },
    credits: { enabled: false },
    colors: ["#60a5fa", "#34d399", "#f87171"],
    legend: { itemStyle: { color: "#e5e7eb" } },
    plotOptions: {
      pie: {
        innerSize: "60%",
        dataLabels: { enabled: true, style: { color: "#fff", textOutline: "none" } },
      },
    },
    series: [{ name: "Movies", data: eventStatus }],
  };

  const loadEvents = async () => {
    const res = await ApiService.post("/events/list", { isAdminEvent: true });
    const allEvents = res.data.events;
    setEvents(allEvents);

    const statusCount = { UPCOMING: 0, LIVE: 0, COMPLETED: 0 };

    const modifiedStats = dashBoardStatasctics.map((item) => {
      if (item.id === 1) return { ...item, value: res.data?.totalBookings || 0 };
      if (item.id === 2) return { ...item, value: `₹${res.data?.totalRevenue || 0}` };
      return item;
    });

    const bookingCountData = allEvents.map((event) => ({
      name: event.title,
      y: Number(event.bookingCount || 0),
    }));
    const cancelledCountData = allEvents.map((event) => ({
      name: event.title,
      y: Number(event.cancelledCount || 0),
    }));
    const bookingCapacityData = allEvents.map((event) => ({
      name: event.title,
      y: Number(event.capacity || 0),
    }));
    const bookingPriceData = allEvents.map((event) => ({
      name: event.title,
      y: Number(event.bookingPrice || 0),
    }));

    allEvents.forEach((event) => {
      const status = getStatus(event.date, event.time);
      if (statusCount[status] !== undefined) statusCount[status] += 1;
    });

    const chartData = [
      { name: "UPCOMING", y: statusCount.UPCOMING },
      { name: "LIVE", y: statusCount.LIVE },
      { name: "COMPLETED", y: statusCount.COMPLETED },
    ];

    setEventStatus(chartData);
    setBookingCount(bookingCountData);
    setBookingCapacity(bookingCapacityData);
    setBookingRevenue(bookingPriceData);
    setDashBoardStatistics(modifiedStats);
    setCancelledCount(cancelledCountData);
  };

  const loadTickets = async () => {
    const response = await ApiService.get("/tickets/list");
    const tickets = response?.data;
    if (!tickets) return;

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentBookings = tickets
      .filter((ticket) => new Date(ticket.createdAt) >= twentyFourHoursAgo)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 2);

    const formatted = recentBookings.map((item) => ({
      id: item.id,
      user: item.user?.name,
      event: item.event?.title,
      date: formatDate(item.event?.date),
      time: item.event?.time,
      tickets: item.seats.join(", "),
      price: item.price,
      status: getStatus(item.event?.date, item.event?.time),
    }));

    setBookings(formatted);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    loadTickets();
  }, []);

  return (
    <div
      className="w-full p-6 space-y-8 min-h-screen text-gray-100 relative overflow-hidden"
      style={{
        backgroundImage: `url('https://thumbs.dreamstime.com/b/empty-red-seats-modern-movie-theater-auditorium-dark-stage-lighting-d-film-show-rows-venue-event-space-interior-cinema-365942305.jpg')`,
        // Alternatives (copy-paste karke try kar sakte ho):
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/elegant-empty-movie-theater-interior-red-seats-curtains-modern-cinema-hall-show-begins-inviting-atmosphere-309861219.jpg')`,
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/modern-cinema-auditorium-featuring-rows-red-velvet-seats-large-effect-displaying-screen-light-empty-facing-bright-movie-423722151.jpg')`,
        // backgroundImage: `url('https://thumbs.dreamstime.com/b/desolate-avenues-inside-movie-theater-rows-empty-seats-showcased-quiet-film-hall-any-spectators-present-ai-411358204.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed", // scroll pe fixed rahega (premium feel)
      }}
    >
      {/* Dark overlay – text, charts, cards sab readable rahe */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-[1px]"></div>

      {/* Content wrapper – sab yahan se upar rahega */}
      <div className="relative z-10">
        {/* HEADER */}
        <div>
          <h1 className="text-3xl font-bold text-white hover:text-indigo-300 transition-colors duration-200">
            Dashboard
          </h1>
          <p className="text-gray-400 hover:text-gray-300 transition-colors duration-200">
            Manage your ticket booking system
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dashBoardStatasctics.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={`${item.bg} backdrop-blur-md rounded-2xl shadow-xl p-6 flex justify-between items-center hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 border border-gray-800`}
              >
                <div className="w-full">
                  <div className="flex justify-between items-start mb-4">
                    <div
                      className={`w-14 h-14 ${item.iconBg} rounded-xl flex items-center justify-center shadow-md`}
                    >
                      <Icon className="text-gray-100" size={28} />
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">{item.title}</p>
                  <h2 className="text-3xl font-bold text-white mt-1">{item.value}</h2>
                </div>
              </div>
            );
          })}
        </div>

        {/* CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-800 hover:border-indigo-600/50 transition-all">
            <h3 className="font-semibold mb-2 text-lg text-white">
              Auston Cinema Bookings
            </h3>
            <p className="text-sm text-gray-400 mb-4">Top performing Movies</p>
            {bookingCapacity.length === 0 &&
            bookingCount.length === 0 &&
            bookingRevenue.length === 0 &&
            cancelCount.length === 0 ? (
              <p className="flex items-center justify-center min-h-[300px] text-xl text-gray-500">
                No Data Available
              </p>
            ) : (
              <HighchartsReact highcharts={Highcharts} options={barChartOptions} />
            )}
          </div>

          <div className="bg-gray-900/70 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-800 hover:border-purple-600/50 transition-all">
            <h3 className="font-semibold mb-2 text-lg text-white">Movies Status</h3>
            <p className="text-sm text-gray-400 mb-4">Distribution overview</p>
            <HighchartsReact highcharts={Highcharts} options={pieChartOptions} />
          </div>
        </div>

        {/* RECENT BOOKINGS */}
        {bookings.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-white hover:text-indigo-300 transition-colors duration-200">
                Recent Bookings
              </h2>
              <button
                className="text-indigo-400 text-sm font-medium hover:text-indigo-300 hover:underline transition-colors duration-200"
                onClick={() => navigate("/admin/bookings")}
              >
                View All →
              </button>
            </div>

            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-gray-900/70 backdrop-blur-md rounded-2xl shadow-lg p-5 flex justify-between items-center border border-gray-800 hover:shadow-2xl hover:scale-[1.02] hover:border-indigo-600/40 transition-all duration-300"
                >
                  <div>
                    <h4 className="font-semibold text-white hover:text-indigo-300 transition-colors duration-200">
                      {booking.event}
                    </h4>
                    <p className="text-sm text-gray-400 hover:text-gray-300 transition-colors duration-200">
                      {booking.user} • {booking.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs bg-gray-800 text-indigo-300 px-3 py-1.5 rounded-full border border-indigo-700/30 hover:bg-gray-700 transition-colors duration-200">
                      {booking.tickets} seats
                    </span>
                    <span
                      className={`text-xs px-3 py-1.5 rounded-full capitalize transition-colors duration-200 ${
                        booking.status === "LIVE"
                          ? "bg-emerald-900/60 text-emerald-300 hover:bg-emerald-800/80"
                          : booking.status === "UPCOMING"
                          ? "bg-indigo-900/60 text-indigo-300 hover:bg-indigo-800/80"
                          : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;