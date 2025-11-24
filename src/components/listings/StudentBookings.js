import { useState, useEffect } from 'react';
import { getBookingsForStudent, updateBookingStatus } from '../../api/listingService';
import Spinner from '../common/Spinner';
import toast from 'react-hot-toast';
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
import { Clock, Check, X, MessageSquare, AlertCircle, Home, User, CreditCard } from 'lucide-react';
import { cn } from "../../lib/utils";

const StudentBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');
    const [openCancel, setOpenCancel] = useState(null); // Stores bookingId for cancel modal
    const [cancellationReason, setCancellationReason] = useState('');

    // Define fetchBookings outside useEffect so it's accessible to other functions
    const fetchBookings = async () => {
        try {
            const data = await getBookingsForStudent();
            setBookings(data);
        } catch (error) {
            console.error("Failed to fetch student bookings", error);
            toast.error("Failed to load bookings. Please refresh the page.");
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

        // Optimistic UI update
        const updatedBookings = bookings.map(b =>
            b.booking_id === bookingId ? { ...b, status: 'cancelled' } : b
        );
        setBookings(updatedBookings);

        try {
            await updateBookingStatus(bookingId, 'cancelled', cancellationReason);
            toast.success(`Booking ${bookingId.substring(0, 8)}... has been cancelled.`);
            setOpenCancel(null);
            setCancellationReason('');
        } catch (err) {
            toast.error(err.message || 'Failed to cancel booking.');
            // Revert UI change if API call fails
            fetchBookings(); // Call the function defined outside useEffect
        }
    };

    const StatusBadge = ({ status }) => {
        const statusLower = status ? status.toLowerCase() : 'unknown';
        let variant = "secondary";
        let icon = null;

        if (statusLower === 'pending') {
            variant = "warning";
            icon = <Clock className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'approved_by_owner') {
            variant = "default";
            icon = <Check className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'confirmed') {
            variant = "success";
            icon = <Check className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'cancelled' || statusLower === 'rejected') {
            variant = "destructive";
            icon = <X className="h-3 w-3 mr-1" />;
        } else if (statusLower === 'expired') {
            variant = "outline";
            icon = <AlertCircle className="h-3 w-3 mr-1" />;
        }

        let displayStatus = status;
        if (statusLower === 'approved_by_owner') {
            displayStatus = 'Approved - Confirm & Pay';
        }

        return (
            <Badge variant={variant} className="flex items-center py-1 px-2 text-xs font-medium">
                {icon}
                {displayStatus}
            </Badge>
        );
    };

    const CountdownTimer = ({ expiryTime }) => {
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
                // If expired, show 00:00
                timeLeft = { hours: 0, minutes: 0 };
            }

            return timeLeft;
        };

        const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

        useEffect(() => {
            const timer = setTimeout(() => {
                setTimeLeft(calculateTimeLeft());
            }, 1000);

            return () => clearTimeout(timer);
        }, [expiryTime]);

        const { hours, minutes } = timeLeft;
        const isExpired = hours <= 0 && minutes <= 0;

        if (isExpired) return null; // Don't show timer if expired

        return (
            <div className="text-xs mt-1 flex items-center">
                <Clock className="h-3 w-3 mr-1 text-amber-600" />
                <span className="font-medium text-amber-700">
                    {hours}h {minutes}m left
                </span>
            </div>
        );
    };

    // Filter logic
    const filteredBookings = bookings.filter(booking => {
        return activeFilter === 'all' || booking.status.toLowerCase() === activeFilter;
    });

    if (loading) return <Spinner />;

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
                {["All", "Pending", "Approved_by_owner", "Confirmed", "Cancelled", "Rejected", "Expired"].map((status) => (
                    <Button
                        key={status}
                        variant={activeFilter === status.toLowerCase() ? "default" : "outline"}
                        className={cn(
                            activeFilter === status.toLowerCase()
                                ? "bg-green-600 hover:bg-green-700 text-white"
                                : "border-green-300 text-green-700 hover:bg-green-50"
                        )}
                        onClick={() => setActiveFilter(status.toLowerCase())}
                    >
                        {status.replace('_', ' ')}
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
                    {filteredBookings.length > 0 ? (
                        filteredBookings.map(booking => (
                            <TableRow
                                key={booking.booking_id}
                                className={cn(
                                    "transition-all hover:bg-green-50/50",
                                    booking.status.toLowerCase() === 'pending' && "border-l-4 border-amber-400 bg-amber-50/30",
                                    booking.status.toLowerCase() === 'approved_by_owner' && "border-l-4 border-blue-400 bg-blue-50/30",
                                    booking.status.toLowerCase() === 'confirmed' && "border-l-4 border-green-500 bg-green-50/30"
                                )}
                            >
                                <TableCell>
                                    <div className="font-medium text-gray-900">{booking.itemName}</div>
                                    <div className="text-xs text-gray-500 mt-1 flex items-center">
                                        <Home className="h-3 w-3 mr-1" />
                                        {booking.itemType}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div>{booking.start_date}</div>
                                    {booking.note && (
                                        <div className="text-xs text-gray-500 mt-1 flex items-center">
                                            <MessageSquare className="h-3 w-3 mr-1 text-blue-500" />
                                            {booking.note.length > 30 ? `${booking.note.substring(0, 30)}...` : booking.note}
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <StatusBadge status={booking.status} />
                                        {booking.status.toLowerCase() === 'approved_by_owner' && booking.expiryTime && (
                                            <CountdownTimer expiryTime={booking.expiryTime} />
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-center">
                                    {booking.status === 'approved_by_owner' ? (
                                        <Button className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2">
                                            <CreditCard className="h-4 w-4 mr-2" />
                                            Confirm & Pay
                                        </Button>
                                    ) : booking.status !== 'cancelled' && booking.status !== 'confirmed' && booking.status !== 'rejected' && booking.status !== 'expired' ? (
                                        <Button
                                            variant="destructive"
                                            onClick={() => setOpenCancel(booking.booking_id)}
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
                                        <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse" style={{ animationDuration: "3s" }}></div>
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
        </div>
    );
};

export default StudentBookings;