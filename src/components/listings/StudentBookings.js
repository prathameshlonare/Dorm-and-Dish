import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBookingsForStudent, updateBookingStatus, reviewService } from '../../api/listingService';
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../components/ui/dialog";
import { Badge } from "../../components/ui/badge";
import { Clock, Check, X, MessageSquare, AlertCircle, Home, User, CreditCard, Utensils, IndianRupee, Search, Star } from 'lucide-react';
import { cn } from "../../lib/utils";
import PaymentModal from './PaymentModal';
import Pagination from '../ui/Pagination';
import ReviewForm from './ReviewForm';

const StudentBookings = () => {
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [openCancel, setOpenCancel] = useState(null);
    const [cancellationReason, setCancellationReason] = useState('');
    const [openPayment, setOpenPayment] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [bookingToReview, setBookingToReview] = useState(null);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const itemsPerPage = 8;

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
        let displayText = status;

        if (statusLower === 'pending') {
            bgColor = "bg-yellow-100";
            textColor = "text-yellow-800";
            icon = <Clock className="h-3 w-3 mr-1" />;
            displayText = "Pending";
        } else if (statusLower === 'approved_by_owner') {
            bgColor = "bg-blue-100";
            textColor = "text-blue-800";
            icon = <Check className="h-3 w-3 mr-1" />;
            displayText = "Approved";
        } else if (statusLower === 'confirmed') {
            bgColor = "bg-green-100";
            textColor = "text-green-800";
            icon = <Check className="h-3 w-3 mr-1" />;
            displayText = "Confirmed";
        } else if (statusLower === 'cancelled') {
            bgColor = "bg-red-100";
            textColor = "text-red-800";
            icon = <X className="h-3 w-3 mr-1" />;
            displayText = "Cancelled";
        } else if (statusLower === 'rejected') {
            bgColor = "bg-red-100";
            textColor = "text-red-800";
            icon = <X className="h-3 w-3 mr-1" />;
            displayText = "Rejected";
        } else if (statusLower === 'expired') {
            bgColor = "bg-gray-100";
            textColor = "text-gray-800";
            icon = <AlertCircle className="h-3 w-3 mr-1" />;
            displayText = "Expired";
        }

        return (
            <Badge className={`flex items-center py-1 px-2 text-xs font-medium ${bgColor} ${textColor}`}>
                {icon}
                {displayText}
            </Badge>
        );
    };

const CountdownTimer = ({ expiryTime, bookingId, onExpired }) => {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0 });
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  useEffect(() => {
    if (!expiryTime) {
      setTimeLeft({ hours: 0, minutes: 0 });
      return;
    }

    const calculateTimeLeft = () => {
      const difference = new Date(expiryTime) - new Date();
      let timeLeft = {};

      if (difference > 0) {
        timeLeft = {
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
        };
      } else {
        timeLeft = {
          hours: 0,
          minutes: 0,
        };
      }
      return timeLeft;
    };

    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      if (newTimeLeft.hours <= 0 && newTimeLeft.minutes <= 0) {
        clearInterval(timer);
        onExpiredRef.current(bookingId);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiryTime, bookingId]);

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
        const statusLower = booking?.status?.toLowerCase();
        const normalizedStatus = statusLower === 'approved_by_owner' ? 'approved' : statusLower;
        const matchesFilter = activeFilter === 'all' || normalizedStatus === activeFilter;
        const matchesSearch = booking?.itemName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            booking?.studentName?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const paginatedBookings = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredBookings.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredBookings, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleOpenReview = (booking) => {
        setBookingToReview(booking);
        setReviewModalOpen(true);
    };

    const handleSubmitReview = async (reviewData) => {
        if (!bookingToReview) return;
        setIsSubmittingReview(true);
        try {
            const payload = {
                item_id: bookingToReview.item_id,
                item_type: bookingToReview.itemType,
                booking_id: bookingToReview.booking_id,
                rating: reviewData.rating,
                criteria: reviewData.criteria,
                text: reviewData.text
            };

            await reviewService.createReview(payload);
            toast.success("Review submitted successfully!");
            setReviewModalOpen(false);
            setBookingToReview(null);

            // Note: We don't necessarily need to refetch bookings unless we add a "has_reviewed" flag to bookings
            // For MVP, if they click it again, the backend will reject it with 409 Conflict.
        } catch (error) {
            if (error.message.includes('409') || error.message.toLowerCase().includes('already exists')) {
                toast.error("You have already reviewed this booking.");
            } else {
                toast.error(error.message || "Failed to submit review");
            }
        } finally {
            setIsSubmittingReview(false);
        }
    };

    // Reset page when filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter, searchQuery]);

    if (loading) {
        return (
            <div className="bg-white p-6 shadow-lg rounded-lg border border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div>
                            <div className="h-7 w-32 bg-gray-200 rounded animate-pulse mb-1"></div>
                            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                    <div className="h-10 w-36 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                        <div key={i} className="h-9 w-20 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                </div>
                <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="border rounded-xl p-4 bg-gray-50 animate-pulse">
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 bg-gray-200 rounded-lg"></div>
                                <div className="flex-1">
                                    <div className="h-5 w-36 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-48 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-28 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                                <div className="h-9 flex-1 bg-gray-200 rounded"></div>
                                <div className="h-9 w-20 bg-gray-200 rounded"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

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
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder="Search bookings..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full sm:w-64"
                    />
                </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
                {[
                    { label: "All", value: "all", statuses: ["pending", "approved_by_owner", "confirmed", "cancelled", "rejected", "expired"] },
                    { label: "Pending", value: "pending", statuses: ["pending"] },
                    { label: "Approved", value: "approved", statuses: ["approved_by_owner"] },
                    { label: "Confirmed", value: "confirmed", statuses: ["confirmed"] },
                    { label: "Cancelled", value: "cancelled", statuses: ["cancelled"] },
                    { label: "Rejected", value: "rejected", statuses: ["rejected"] },
                    { label: "Expired", value: "expired", statuses: ["expired"] },
                ].map(({ label, value, statuses }) => {
                    const count = bookings.filter(b => statuses.includes(b.status?.toLowerCase())).length;
                    return (
                        <Button
                            key={value}
                            variant={activeFilter === value ? "default" : "outline"}
                            className={cn(
                                activeFilter === value
                                    ? "bg-green-600 hover:bg-green-700 text-white"
                                    : "border-green-300 text-green-700 hover:bg-green-50"
                            )}
                            onClick={() => setActiveFilter(value)}
                        >
                            {label}
                            {count > 0 && (
                                <span className={cn(
                                    "ml-2 px-2 py-0.5 rounded-full text-xs",
                                    activeFilter === value ? "bg-green-700" : "bg-green-100"
                                )}>
                                    {count}
                                </span>
                            )}
                        </Button>
                    );
                })}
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
                    {paginatedBookings && paginatedBookings.length > 0 ? (
                        paginatedBookings.map(booking => (
                            <TableRow
                                key={booking?.booking_id || Math.random()}
                                className={cn(
                                    "transition-all border-l-4",
                                    booking?.status?.toLowerCase() === 'pending' && "border-amber-400 bg-amber-50",
                                    booking?.status?.toLowerCase() === 'approved_by_owner' && "border-blue-500 bg-blue-50",
                                    booking?.status?.toLowerCase() === 'confirmed' && "border-green-500 bg-green-50",
                                    (booking?.status?.toLowerCase() === 'cancelled' || booking?.status?.toLowerCase() === 'rejected') && "border-red-500 bg-red-50",
                                    booking?.status?.toLowerCase() === 'expired' && "border-gray-400 bg-gray-100"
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
                                    ) : booking?.status === 'confirmed' || booking?.status === 'completed' ? (
                                        <div className="flex flex-col items-center gap-2">
                                            <Badge className="bg-green-100 text-green-800 flex items-center gap-1 mb-1">
                                                <Check className="h-3 w-3" />
                                                Paid
                                            </Badge>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="border-amber-300 text-amber-700 hover:bg-amber-50 h-8 text-xs font-medium w-full"
                                                onClick={() => handleOpenReview(booking)}
                                            >
                                                <Star className="h-3.5 w-3.5 mr-1.5 fill-amber-400 text-amber-400" />
                                                Write Review
                                            </Button>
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
                                            {activeFilter === 'pending' ? (
                                                <Clock className="h-12 w-12 text-amber-500" />
                                            ) : activeFilter === 'approved' ? (
                                                <Check className="h-12 w-12 text-blue-500" />
                                            ) : activeFilter === 'confirmed' ? (
                                                <Check className="h-12 w-12 text-green-500" />
                                            ) : activeFilter === 'cancelled' || activeFilter === 'rejected' ? (
                                                <X className="h-12 w-12 text-red-500" />
                                            ) : activeFilter === 'expired' ? (
                                                <AlertCircle className="h-12 w-12 text-gray-500" />
                                            ) : (
                                                <User className="h-12 w-12 text-green-500" />
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                                        {activeFilter === 'all' ? 'No Bookings Found' : `No ${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} Bookings`}
                                    </h3>
                                    <p className="text-gray-500 max-w-md mb-6">
                                        {activeFilter === 'all'
                                            ? "You haven't made any booking requests yet. Start exploring rooms and messes to find your perfect stay!"
                                            : `You don't have any ${activeFilter} bookings at the moment.`}
                                    </p>
                                    {activeFilter === 'all' && (
                                        <Button
                                            className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2"
                                            onClick={() => navigate('/rooms')}
                                        >
                                            Browse Listings
                                        </Button>
                                    )}
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            <Pagination
                currentPage={currentPage}
                totalItems={filteredBookings.length}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
            />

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
                        <Input
                            placeholder="Reason for cancellation..."
                            value={cancellationReason}
                            onChange={(e) => setCancellationReason(e.target.value)}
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

            {/* Review Modal */}
            <ReviewForm
                isOpen={reviewModalOpen}
                onClose={() => {
                    setReviewModalOpen(false);
                    setBookingToReview(null);
                }}
                onSubmit={handleSubmitReview}
                isSubmitting={isSubmittingReview}
            />
        </div>
    );
};

export default StudentBookings;