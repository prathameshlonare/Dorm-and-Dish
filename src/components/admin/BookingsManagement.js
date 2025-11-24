import React, { useState, useEffect } from 'react';
import { getAdminBookings } from '../../api/listingService'; // You'll need to implement this API function
import Spinner from '../common/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { CalendarCheck, User, Building, Utensils, Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';

const BookingsManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showActionDialog, setShowActionDialog] = useState(false);
    const [actionType, setActionType] = useState('');

    const fetchBookings = async () => {
        try {
            setLoading(true);
            // You'll need to implement getAdminBookings in your listingService.js
            const data = await getAdminBookings();
            setBookings(data || []);
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch bookings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleBookingAction = async (bookingId, action) => {
        try {
            // You'll need to implement updateBookingStatus in your listingService.js for admin
            // await updateAdminBookingStatus(bookingId, action);
            toast.success(`Booking ${action === 'approve' ? 'approved' : 'rejected'} successfully.`);
            fetchBookings();
            setShowActionDialog(false);
        } catch (error) {
            toast.error('Failed to update booking status.');
        }
    };

    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'pending':
                return 'warning';
            case 'approved':
                return 'default';
            case 'confirmed':
                return 'success';
            case 'rejected':
            case 'cancelled':
                return 'destructive';
            case 'expired':
                return 'secondary';
            default:
                return 'secondary';
        }
    };

    const getItemTypeIcon = (itemType) => {
        if (itemType === 'room') {
            return <Building className="h-4 w-4" />;
        } else if (itemType === 'mess') {
            return <Utensils className="h-4 w-4" />;
        }
        return <Building className="h-4 w-4" />;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Card className="border-2 border-gray-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <CalendarCheck className="h-6 w-6 text-green-600" />
                        Bookings Management
                    </CardTitle>
                    <p className="text-gray-600 mt-2">
                        Monitor and manage all booking requests across the platform
                    </p>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Booking ID</TableHead>
                                <TableHead>Student</TableHead>
                                <TableHead>Property</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Start Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {bookings.length > 0 ? bookings.map(booking => (
                                <TableRow key={booking.booking_id}>
                                    <TableCell className="font-medium">
                                        #{booking.booking_id?.slice(0, 6).toUpperCase()}
                                    </TableCell>
                                    <TableCell className="flex items-center gap-3">
                                        {booking.studentPhoto ? (
                                            <img 
                                                src={booking.studentPhoto} 
                                                alt={booking.studentName} 
                                                className="h-8 w-8 rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                                                <User className="h-4 w-4 text-gray-500" />
                                            </div>
                                        )}
                                        <div>
                                            <div className="font-medium">{booking.studentName}</div>
                                            <div className="text-sm text-gray-500">{booking.studentEmail}</div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="font-medium">{booking.itemName}</div>
                                        <div className="text-sm text-gray-500">{booking.itemAddress}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="flex items-center gap-1">
                                            {getItemTypeIcon(booking.itemType)}
                                            {booking.itemType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-gray-500" />
                                            <span>{booking.start_date}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusColor(booking.status)} className="capitalize">
                                            {booking.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="flex items-center gap-2">
                                        {booking.status === 'pending' && (
                                            <>
                                                <Button 
                                                    variant="default" 
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedBooking(booking);
                                                        setActionType('approve');
                                                        setShowActionDialog(true);
                                                    }}
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                    Approve
                                                </Button>
                                                <Button 
                                                    variant="destructive" 
                                                    size="sm"
                                                    onClick={() => {
                                                        setSelectedBooking(booking);
                                                        setActionType('reject');
                                                        setShowActionDialog(true);
                                                    }}
                                                >
                                                    <XCircle className="h-4 w-4 mr-1" />
                                                    Reject
                                                </Button>
                                            </>
                                        )}
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan="7" className="text-center py-8">
                                        <div className="flex flex-col items-center justify-center">
                                            <CalendarCheck className="h-8 w-8 text-gray-400 mb-2" />
                                            <p className="text-gray-500">No bookings found</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Action Confirmation Dialog */}
            <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl">
                            {actionType === 'approve' ? 'Approve Booking' : 'Reject Booking'}
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to {actionType} this booking request from 
                            <span className="font-semibold"> {selectedBooking?.studentName}</span>?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowActionDialog(false)}>
                            Cancel
                        </Button>
                        <Button 
                            variant={actionType === 'approve' ? 'default' : 'destructive'}
                            onClick={() => {
                                if (selectedBooking) {
                                    handleBookingAction(selectedBooking.booking_id, actionType);
                                }
                            }}
                        >
                            {actionType === 'approve' ? 'Approve' : 'Reject'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default BookingsManagement;