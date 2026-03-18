import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getBookingsForStudent, updateBookingStatus } from '../../api/listingService';
import Spinner from '../common/Spinner';
import { toast } from "sonner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import {
    Clock,
    Check,
    X,
    MessageSquare,
    AlertCircle,
    Home,
    User,
    CreditCard,
    Utensils,
    IndianRupee
} from 'lucide-react';
import { cn } from "../../lib/utils";
import PaymentModal from './PaymentModal';

// // 🔹 MOCK DATA FOR TESTING (Remove when backend ready)
// const MOCK_BOOKINGS = [
//     {
//         booking_id: "book_001",
//         itemName: "Shukla's Residency",
//         itemType: "room",
//         roomType: "Private Room",
//         gender: "Boys",
//         start_date: "2026-01-15",
//         note: "I will visit on Saturday",
//         status: "pending",
//         expiryTime: null
//     },
//     {
//         booking_id: "book_002",
//         itemName: "Potoba Mess Service",
//         itemType: "mess",
//         messType: "Veg Deluxe",
//         start_date: "2026-01-20",
//         note: "Need lunch & dinner",
//         status: "approved_by_owner",
//         expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hrs from now
//     },
//     {
//         booking_id: "book_003",
//         itemName: "Sai Hostel",
//         itemType: "room",
//         roomType: "Shared (2)",
//         gender: "Girls",
//         start_date: "2026-02-01",
//         note: "",
//         status: "confirmed",
//         expiryTime: null
//     }
// ];

const StudentBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const [openCancel, setOpenCancel] = useState(null);
    const [cancellationReason, setCancellationReason] = useState('');
    const [openPayment, setOpenPayment] = useState(null);

    const fetchBookings = async () => {
        try {
            setError(null);
            const data = await getBookingsForStudent();
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Error fetching bookings:", err);
            setError(err.message || "Failed to load bookings");
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancelBooking = async (bookingId) => {
        const booking = bookings.find(b => b.booking_id === bookingId);
        if (!booking) return;

        const updatedBookings = bookings.map(b =>
            b.booking_id === bookingId ? { ...b, status: 'cancelled' } : b
        );
        setBookings(updatedBookings);

        try {
            // In real app, pass cancellationReason to backend
            await updateBookingStatus(bookingId, 'cancelled', cancellationReason);
            toast.success(`Booking ${bookingId.substring(0, 8)}... has been cancelled.`);
            setOpenCancel(null);
            setCancellationReason('');
        } catch (err) {
            toast.error(err.message || 'Failed to cancel booking.');
            fetchBookings();
        }
    };

    const StatusBadge = ({ status }) => {
        const statusLower = status ? status.toLowerCase() : 'unknown';
        let bgColor = "";
        let textColor = "";
        let icon = null;

        if (statusLower === 'pending') {
            bgColor = "bg-yellow-100";
            textColor = "text-yellow-800";
            icon = <Clock className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'approved_by_owner') {
            bgColor = "bg-blue-100";
            textColor = "text-blue-800";
            icon = <Check className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'confirmed') {
            bgColor = "bg-green-100";
            textColor = "text-green-800";
            icon = <Check className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'cancelled' || statusLower === 'rejected') {
            bgColor = "bg-red-100";
            textColor = "text-red-800";
            icon = <X className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'expired') {
            bgColor = "bg-gray-100";
            textColor = "text-gray-800";
            icon = <AlertCircle className="h-3 w-3 mr-1" />;
        } else {
            bgColor = "bg-gray-100";
            textColor = "text-gray-800";
        }

        return (
            <Badge className={`flex items-center py-1 px-2 text-xs font-medium ${bgColor} ${textColor}`}>
                {icon}
                {statusLower === 'approved_by_owner' ? 'Approved by Owner' : status}
            </Badge>
        );
    };

    const CountdownTimer = ({ expiryTime, bookingId, onExpired }) => {
        const calculateTimeLeft = () => {
            if (!expiryTime) return { hours: 0, minutes: 0 };
            const difference = new Date(expiryTime) - new Date();
            let timeLeft = {};

            if (difference > 0) {
                timeLeft = {
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                    minutes: Math.floor((difference / 1000 / 60) % 60),
                };
            } else {
                timeLeft = { hours: 0, minutes: 0 };
            }
            return timeLeft;
        };

        const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

        useEffect(() => {
            const timer = setTimeout(() => {
                const newTimeLeft = calculateTimeLeft();
                setTimeLeft(newTimeLeft);
                if (newTimeLeft.hours <= 0 && newTimeLeft.minutes <= 0) {
                    onExpired(bookingId);
                }
            }, 1000);
            return () => clearTimeout(timer);
        }, [expiryTime, bookingId, onExpired]);

        const { hours, minutes } = timeLeft;
        const isExpired = hours <= 0 && minutes <= 0;
        if (isExpired) return null;

        return (
            <div className="text-xs mt-1 flex items-center">
                <Clock className="h-3 w-3 mr-1 text-amber-600" />
                <span className="font-medium text-amber-700">
                    {hours}h {minutes}m left
                </span>
            </div>
        );
    };

    const filteredBookings = (bookings || []).filter(booking => {
        return activeFilter === 'all' || booking?.status?.toLowerCase() === activeFilter;
    });

    if (loading) return <Spinner />;

    if (error) {
        return (
            <div className="bg-white p-6 shadow-lg rounded-lg border border-gray-200">
                <div className="flex flex-col items-center justify-center py-12">
                    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Something went wrong</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <Button onClick={fetchBookings} className="bg-green-600 hover:bg-green-700">
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 shadow-lg rounded-lg border border-gray-200">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 rounded-lg">
                        <User className="text-green-600 h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">My Bookings</h3>
                        <p className="text-gray-500 text-sm">Track the status of your booking requests</p>
                    </div>
                </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
                {["All", "Pending", "Approved By Owner", "Confirmed", "Cancelled", "Rejected", "Expired"].map((status) => (
                    <Button
                        key={status}
                        variant={activeFilter === status.toLowerCase().replace(' ', '_') ? "default" : "outline"}
                        className={cn(
                            activeFilter === status.toLowerCase().replace(' ', '_')
                                ? "bg-green-600 hover:bg-green-700 text-white"
                                : "border-green-300 text-green-700 hover:bg-green-50"
                        )}
                        onClick={() => setActiveFilter(status.toLowerCase().replace(' ', '_'))}
                    >
                        {status}
                    </Button>
                ))}
            </div>

            {/* Table */}
            <Table>
                <TableHeader>
                    <TableRow className="bg-gray-50 hover:bg-gray-50">
                        <TableHead>Item & Details</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredBookings && filteredBookings.length > 0 ? (
                        filteredBookings.map(booking => (
                            <TableRow
                                key={booking?.booking_id || Math.random()}
                                className={cn(
                                    "transition-all hover:bg-green-50/50",
                                    booking?.status?.toLowerCase() === 'pending' && "border-l-4 border-amber-400 bg-amber-50/30",
                                    booking?.status?.toLowerCase() === 'approved_by_owner' && "border-l-4 border-blue-400 bg-blue-50/30",
                                    booking?.status?.toLowerCase() === 'confirmed' && "border-l-4 border-green-500 bg-green-50/30"
                                )}
                            >
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        {booking?.itemType === 'room' ? (
                                            <div className="p-2 bg-green-50 rounded-lg">
                                                <Home className="text-green-600 h-5 w-5" />
                                            </div>
                                        ) : (
                                            <div className="p-2 bg-green-50 rounded-lg">
                                                <Utensils className="text-green-600 h-5 w-5" />
                                            </div>
                                        )}
                                        <div>
                                            <Link 
                                                to={`/${booking?.itemType === 'room' ? 'rooms' : 'mess'}/${booking?.item_id}`}
                                                className="font-medium text-gray-900 hover:text-green-600 hover:underline"
                                            >
                                                {booking?.itemName || 'Unknown'}
                                            </Link>
                                            <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                                                {booking?.itemType === 'room' ? (
                                                    <>
                                                        <span>{booking?.roomType || 'N/A'} •</span>
                                                        <span>{booking?.gender || 'N/A'} Hostel</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>{typeof booking?.messType === 'object' && booking?.messType ? booking.messType.fullTiffin || 'Tiffin' : booking?.messType || 'N/A'} •</span>
                                                        <span>Monthly</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div>{booking?.start_date || 'N/A'}</div>
                                    {booking?.note && (
                                        <div className="text-xs text-gray-500 mt-1 flex items-center">
                                            <MessageSquare className="h-3 w-3 mr-1 text-blue-500" />
                                            {booking.note.length > 30 ? `${booking.note.substring(0, 30)}...` : booking.note}
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <StatusBadge status={booking?.status} />
                                        {booking?.status === 'approved_by_owner' && booking?.expiryTime && (
                                            <CountdownTimer
                                                expiryTime={booking.expiryTime}
                                                bookingId={booking.booking_id}
                                                onExpired={(id) => {
                                                    const updated = bookings.map(b =>
                                                        b.booking_id === id ? { ...b, status: 'expired' } : b
                                                    );
                                                    setBookings(updated);
                                                }}
                                            />
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-center">
                                    {booking?.status === 'approved_by_owner' ? (
                                        <div className="flex flex-col items-center gap-2">
                                            {booking?.rent && (
                                                <div className="flex items-center text-sm font-medium text-green-700">
                                                    <IndianRupee className="h-3 w-3 mr-1" />
                                                    {typeof booking.rent === 'object' ? booking.rent?.fullTiffin || booking.rent?.monthlyTwoTime?.fullTiffin : booking.rent}/month
                                                </div>
                                            )}
                                            <Button
                                                className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2"
                                                onClick={() => setOpenPayment(booking)}
                                            >
                                                <CreditCard className="h-4 w-4 mr-2" />
                                                Pay Now
                                            </Button>
                                        </div>
                                    ) : booking?.status === 'confirmed' ? (
                                        <div className="flex flex-col items-center">
                                            <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                                                <Check className="h-3 w-3" />
                                                Paid
                                            </Badge>
                                            {booking?.rent && (
                                                <span className="text-xs text-gray-500 mt-1">
                                                    ₹{typeof booking.rent === 'object' ? booking.rent?.fullTiffin || booking.rent?.monthlyTwoTime?.fullTiffin : booking.rent}/month
                                                </span>
                                            )}
                                        </div>
                                    ) : booking?.status !== 'cancelled' && booking?.status !== 'rejected' && booking?.status !== 'expired' ? (
                                        <Button
                                            variant="destructive"
                                            onClick={() => setOpenCancel(booking?.booking_id)}
                                            className="px-4 py-2"
                                        >
                                            Cancel
                                        </Button>
                                    ) : (
                                        <span className="text-gray-400 text-sm">-</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan="4" className="h-96">
                                <div className="flex flex-col items-center justify-center text-center p-8">
                                    <div className="relative mb-6">
                                        <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse"></div>
                                        <div className="relative bg-white p-4 rounded-full shadow-lg">
                                            <User className="h-12 w-12 text-green-500" />
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">No Bookings Found</h3>
                                    <p className="text-gray-500 max-w-md mb-6">
                                        You haven't made any booking requests yet. Start exploring rooms and messes to find your perfect stay!
                                    </p>
                                    <Button className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2">
                                        Browse Listings
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            {/* Cancellation Modal */}
            <Dialog open={openCancel !== null} onOpenChange={() => setOpenCancel(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Booking</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="mb-4 text-gray-600">
                            Are you sure you want to cancel this booking? This action cannot be undone.
                        </p>
                        <p className="mb-4 text-sm text-gray-500">
                            Please provide a reason for cancellation (optional):
                        </p>
                        <input
                            type="text"
                            placeholder="Reason for cancellation..."
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-md"
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setOpenCancel(null); setCancellationReason(''); }}>
                            Keep Booking
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => handleCancelBooking(openCancel)}
                        >
                            Confirm Cancellation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Payment Modal */}
            {openPayment && (
                <PaymentModal
                    isOpen={!!openPayment}
                    onClose={() => setOpenPayment(null)}
                    booking={openPayment}
                    onSuccess={() => fetchBookings()}
                />
            )}
        </div>
    );
};

export default StudentBookings;