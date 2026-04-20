import React, { useState, useEffect, useMemo } from 'react';
import { getPendingListings, updateListingStatus } from '../../api/listingService';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { AlertTriangle, CheckCircle, Eye, IndianRupee, X } from 'lucide-react';
import { toast } from "sonner";
import Pagination from '../ui/Pagination';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { Separator } from '../ui/separator';

const RoomDetailsModal = ({ room, open, onClose, onApprove, onReject }) => {
    if (!room) return null;

    const formatFacilities = (facilities) => {
        if (!facilities || !Array.isArray(facilities)) return [];
        return facilities.join(', ');
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-lg">
                        <Eye className="h-5 w-5 text-blue-600" />
                        Room Listing Details
                    </DialogTitle>
                    <DialogDescription>
                        Review all room details before approving this listing
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                    {/* 1. Title, Address, Room Type, Availability */}
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Title</span>
                            <span className="font-medium max-w-[200px] text-right">{room.title}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Address</span>
                            <span className="font-medium text-right max-w-[250px]">{room.address || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Room Type</span>
                            <Badge variant="outline" className="capitalize">
                                {room.roomType || 'N/A'}
                            </Badge>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Availability</span>
                            <Badge variant={room.availability ? "success" : "secondary"}>
                                {room.availability ? 'Available' : 'Occupied'}
                            </Badge>
                        </div>
                    </div>

                    <Separator />

                    {/* 2. Cover Photo */}
                    {room.cover_photo_url && (
                        <div>
                            <h4 className="font-semibold text-gray-800 mb-2">Cover Photo</h4>
                            <div className="border rounded-lg overflow-hidden">
                                <img
                                    src={room.cover_photo_url}
                                    alt={room.title}
                                    className="w-full h-48 object-cover"
                                />
                            </div>
                        </div>
                    )}

                    <Separator />

                    {/* 3. Monthly Rent */}
                    <div>
                        <h4 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
                            <IndianRupee className="h-4 w-4 text-green-600" />
                            Monthly Rent
                        </h4>
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <div className="text-2xl font-bold text-green-700">₹{Number(room.rent).toLocaleString('en-IN')}</div>
                            <div className="text-sm text-green-600">per month</div>
                        </div>
                    </div>

                    <Separator />

                    {/* 4. Amenities */}
                    {room.facilities && room.facilities.length > 0 && (
                        <div>
                            <h4 className="font-semibold text-gray-800 mb-3">Amenities & Facilities</h4>
                            <div className="grid grid-cols-2 gap-2">
                                {room.facilities.map((facility, index) => (
                                    <div key={index} className="bg-blue-50 border border-blue-200 p-2 rounded-md text-sm">
                                        <span className="text-blue-800">{facility}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <Separator />

                    {/* 5. Description */}
                    {room.description && (
                        <div>
                            <h4 className="font-semibold text-gray-800 mb-2">Description</h4>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                                {room.description}
                            </p>
                        </div>
                    )}

                    <Separator />

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Status</span>
                        <Badge variant="warning" className="capitalize">{room.status}</Badge>
                    </div>
                </div>

                <DialogFooter className="gap-3 sm:gap-4 mt-6">
                    <Button
                        variant="destructive"
                        onClick={() => onReject(room.room_id, 'rejected', 'room')}
                        className="flex items-center gap-2"
                    >
                        <X className="h-4 w-4" />
                        Reject
                    </Button>
                    <Button
                        variant="default"
                        className="flex items-center gap-2"
                        onClick={() => onApprove(room.room_id, 'approved', 'room')}
                    >
                        <CheckCircle className="h-4 w-4" />
                        Approve
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const MessPricingModal = ({ listing, open, onClose, onApprove, onReject }) => {
    if (!listing) return null;

    const pricing = listing.pricing || {};
    const pricingOptions = [
        {
            label: 'Full Tiffin (2 Times)',
            description: 'Lunch & Dinner',
            price: pricing.monthlyTwoTime?.fullTiffin,
        },
        {
            label: 'Half Tiffin (2 Times)',
            description: 'Lunch & Dinner',
            price: pricing.monthlyTwoTime?.halfTiffin,
        },
        {
            label: 'Full Tiffin (1 Time)',
            description: 'Dinner Only',
            price: pricing.monthlyOneTime?.fullTiffin,
        },
        {
            label: 'Half Tiffin (1 Time)',
            description: 'Lunch Only',
            price: pricing.monthlyOneTime?.halfTiffin,
        },
    ];

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Eye className="h-5 w-5 text-blue-600" />
                        Mess Listing Details
                    </DialogTitle>
                    <DialogDescription>
                        Review all pricing options before approving this mess service.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Name</span>
                            <span className="font-medium">{listing.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Address</span>
                            <span className="font-medium text-right max-w-[250px]">{listing.address || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Mess Type</span>
                            <span className="font-medium capitalize">{listing.menu?.type || 'N/A'}</span>
                        </div>
                    </div>

                    <Separator />

                    <div>
                        <h4 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
                            <IndianRupee className="h-4 w-4 text-green-600" />
                            Pricing Options
                        </h4>
                        <div className="grid grid-cols-1 gap-2">
                            {pricingOptions.map((option) => (
                                <div
                                    key={option.label}
                                    className={`flex items-center justify-between p-3 rounded-lg border ${option.price ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                                        }`}
                                >
                                    <div>
                                        <p className="font-medium text-sm">{option.label}</p>
                                        <p className="text-xs text-gray-500">{option.description}</p>
                                    </div>
                                    <div className="font-bold text-green-700">
                                        {option.price ? `₹${option.price}/mo` : 'Not offered'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Status</span>
                        <Badge variant="warning" className="capitalize">{listing.status}</Badge>
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button
                        variant="destructive"
                        className="flex items-center gap-2"
                        onClick={() => onReject(listing.mess_id, 'rejected', 'mess')}
                    >
                        <X className="h-4 w-4" />
                        Reject
                    </Button>
                    <Button
                        variant="default"
                        className="flex items-center gap-2"
                        onClick={() => onApprove(listing.mess_id, 'approved', 'mess')}
                    >
                        <CheckCircle className="h-4 w-4" />
                        Approve
                    </Button>
                    <Button
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => onApprove(listing.mess_id, 'approved', 'mess')}
                    >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const ApproveListings = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedListing, setSelectedListing] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const itemsPerPage = 8;

    const fetchPendingListings = async () => {
        try {
            setLoading(true);
            const allPending = await getPendingListings();

            const finalPendingList = allPending.map(item => ({
                ...item,
                itemType: item.room_id ? 'room' : 'mess'
            }));

            setListings(finalPendingList);
        } catch (error) {
            console.error(error);
            setMessage('Failed to fetch listings.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingListings();
    }, []);

    const handleUpdateStatus = async (listingId, newStatus, itemType) => {
        try {
            await updateListingStatus(listingId, newStatus, itemType);
            toast.success(`Listing has been ${newStatus}.`);
            fetchPendingListings();
        } catch (error) {
            toast.error('Failed to update status.');
        }
    };

    const paginatedListings = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return listings.slice(startIndex, startIndex + itemsPerPage);
    }, [listings, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
                    <div className="h-8 w-36 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-5 w-52 bg-gray-200 rounded animate-pulse mb-6"></div>
                    <div className="h-10 w-full bg-gray-200 rounded animate-pulse mb-6"></div>
                    <div className="space-y-3">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="h-20 w-full bg-gray-100 rounded-lg flex items-center px-4 animate-pulse">
                                <div className="w-16 h-16 bg-gray-200 rounded-lg mr-4"></div>
                                <div className="flex-1">
                                    <div className="h-5 w-48 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-64 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-32 bg-gray-200 rounded"></div>
                                </div>
                                <div className="flex gap-2 ml-auto">
                                    <div className="h-9 w-20 bg-gray-200 rounded"></div>
                                    <div className="h-9 w-24 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Card className="border-2 border-gray-200">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <AlertTriangle className="h-6 w-6 text-amber-600" />
                        Approve Listings
                    </CardTitle>
                    <p className="text-gray-600 mt-2">
                        Review and approve pending room and mess listings
                    </p>
                </CardHeader>
                <CardContent>
                    {message && <p className="success-message mb-4">{message}</p>}
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title / Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Rent / Price</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paginatedListings.length > 0 ? paginatedListings.map(listing => (
                                <TableRow key={listing.room_id || listing.mess_id}>
                                    <TableCell className="font-medium">
                                        {listing.title || listing.name}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">
                                            {listing.itemType}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {listing.itemType === 'mess' && listing.pricing ? (
                                            <div className="space-y-0.5">
                                                <div className="text-sm font-medium text-green-700">
                                                    ₹{listing.pricing.monthlyTwoTime?.fullTiffin || listing.pricing.monthlyOneTime?.fullTiffin || 'N/A'}/mo
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {[
                                                        listing.pricing.monthlyTwoTime?.fullTiffin,
                                                        listing.pricing.monthlyTwoTime?.halfTiffin,
                                                        listing.pricing.monthlyOneTime?.fullTiffin,
                                                        listing.pricing.monthlyOneTime?.halfTiffin,
                                                    ].filter(Boolean).length} pricing tier{[listing.pricing.monthlyTwoTime?.fullTiffin, listing.pricing.monthlyTwoTime?.halfTiffin, listing.pricing.monthlyOneTime?.fullTiffin, listing.pricing.monthlyOneTime?.halfTiffin].filter(Boolean).length !== 1 ? 's' : ''}
                                                </div>
                                            </div>
                                        ) : (
                                            <>₹{listing.rent || listing.price_per_month}</>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="warning" className="capitalize">
                                            {listing.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                if (listing.itemType === 'room') {
                                                    setSelectedRoom(listing);
                                                } else {
                                                    setSelectedListing(listing);
                                                }
                                            }}
                                        >
                                            <Eye className="h-4 w-4 mr-1" />
                                            View Details
                                        </Button>
                                        <Button
                                            variant="default"
                                            size="sm"
                                            onClick={() => handleUpdateStatus(listing.room_id || listing.mess_id, 'approved', listing.itemType)}
                                        >
                                            <CheckCircle className="h-4 w-4 mr-1" />
                                            Approve
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleUpdateStatus(listing.room_id || listing.mess_id, 'rejected', listing.itemType)}
                                        >
                                            Reject
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan="5" className="text-center py-8">
                                        <div className="flex flex-col items-center justify-center">
                                            <CheckCircle className="h-8 w-8 text-gray-400 mb-2" />
                                            <p className="text-gray-500">No pending listings to review</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    <Pagination
                        currentPage={currentPage}
                        totalItems={listings.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={handlePageChange}
                    />
                </CardContent>
            </Card>

            <MessPricingModal
                listing={selectedListing}
                open={!!selectedListing}
                onClose={() => setSelectedListing(null)}
                onApprove={(id, status, type) => {
                    handleUpdateStatus(id, status, type);
                    setSelectedListing(null);
                }}
                onReject={(id, status, type) => {
                    handleUpdateStatus(id, status, type);
                    setSelectedListing(null);
                }}
            />

            <RoomDetailsModal
                room={selectedRoom}
                open={!!selectedRoom}
                onClose={() => setSelectedRoom(null)}
                onApprove={(id, status, type) => {
                    handleUpdateStatus(id, status, type);
                    setSelectedRoom(null);
                }}
                onReject={(id, status, type) => {
                    handleUpdateStatus(id, status, type);
                    setSelectedRoom(null);
                }}
            />
        </div>
    );
};

export default ApproveListings;