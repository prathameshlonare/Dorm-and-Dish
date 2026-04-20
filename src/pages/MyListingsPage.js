// src/pages/MyListingsPage.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { getOwnerListings, deleteRoom, deleteMess } from '../api/listingService';
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { CalendarCheck, Clock, X, Check, Pencil, Trash2, Building, Utensils, Eye, Search, MapPin, IndianRupee, Plus } from 'lucide-react';
import { cn } from "../lib/utils";
import { useNavigate } from 'react-router-dom';
import Pagination from '../components/ui/Pagination';

const MyListingsPage = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteDialog, setDeleteDialog] = useState({ open: false, listingId: null });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;
    const navigate = useNavigate();

    const fetchListings = async () => {
        try {
            setLoading(true);
            const data = await getOwnerListings();
            setListings(data);
            setError('');
        } catch (err) {
            setError("Failed to fetch your listings. Please refresh the page.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListings();
    }, []);

    const handleDeleteListing = async () => {
        if (!deleteDialog.listingId) return;

        const listing = listings.find(l => l.id === deleteDialog.listingId);
        if (!listing) return;

        try {
            if (listing.itemType === 'room') {
                await deleteRoom(deleteDialog.listingId);
            } else {
                await deleteMess(deleteDialog.listingId);
            }
            toast.success("Listing deleted successfully!");
            setDeleteDialog({ open: false, listingId: null });
            fetchListings();
        } catch (err) {
            toast.error(err.message || 'Failed to delete listing.');
        }
    };

    const StatusBadge = ({ status, itemType }) => {
        const statusLower = status?.toLowerCase() || 'unknown';
        let variant = "secondary";
        let icon = null;
        let displayStatus = status;

        if (statusLower === 'pending') {
            variant = "warning";
            icon = <Clock className="h-3 w-3 mr-1" />;
            displayStatus = "Waiting for Approval";
        } else if (statusLower === 'approved') {
            variant = "success";
            icon = <Check className="h-3 w-3 mr-1" />;
            displayStatus = "Approved";
        } else if (statusLower === 'rejected') {
            variant = "destructive";
            icon = <X className="h-3 w-3 mr-1" />;
            displayStatus = "Rejected";
        }

        return (
            <Badge variant={variant} className="flex items-center py-1 px-2 text-xs font-medium">
                {icon}
                {itemType === 'room' ? <Building className="h-3 w-3 mr-1" /> : <Utensils className="h-3 w-3 mr-1" />}
                {displayStatus}
            </Badge>
        );
    };

    // Filter listings based on status and search query
    const filteredListings = listings.filter(listing => {
        const matchesFilter = activeFilter === 'all' || listing.status.toLowerCase() === activeFilter;
        const matchesSearch = listing.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            listing.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    // Paginate listings
    const paginatedListings = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredListings.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredListings, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return (
            <div className="bg-white p-6 shadow-lg rounded-lg border border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg animate-pulse"></div>
                        <div>
                            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse mb-2"></div>
                            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    </div>
                    <div className="h-10 w-40 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-9 w-20 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="border rounded-xl p-4 bg-gray-50 animate-pulse">
                            <div className="flex items-start gap-3 mb-3">
                                <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                                <div className="flex-1">
                                    <div className="h-5 w-full bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                                </div>
                            </div>
                            <div className="space-y-2 mb-4">
                                <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                                <div className="h-4 w-2/3 bg-gray-200 rounded"></div>
                                <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
                            </div>
                            <div className="flex gap-2">
                                <div className="h-9 flex-1 bg-gray-200 rounded"></div>
                                <div className="h-9 flex-1 bg-gray-200 rounded"></div>
                                <div className="h-9 w-20 bg-gray-200 rounded"></div>
                            </div>
                        </div>
                    ))}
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
                        <CalendarCheck className="text-green-600 h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">My Listings</h3>
                        <p className="text-gray-500 text-sm">Manage all your room and mess listings</p>
                    </div>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder="Search listings..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                        className="pl-10 max-w-xs"
                    />
                </div>
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
                {["All", "Approved", "Pending", "Rejected"].map((status) => (
                    <Button
                        key={status}
                        variant={activeFilter === status.toLowerCase() ? "default" : "outline"}
                        className={cn(
                            activeFilter === status.toLowerCase()
                                ? "bg-green-600 hover:bg-green-700 text-white"
                                : "border-green-300 text-green-700 hover:bg-green-50"
                        )}
                        onClick={() => { setActiveFilter(status.toLowerCase()); setCurrentPage(1); }}
                    >
                        {status}
                    </Button>
                ))}
            </div>

            {/* Error Message */}
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

            {/* Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedListings.length > 0 ? (
                    paginatedListings.map(listing => (
                        <div
                            key={listing.id}
                            className={cn(
                                "border rounded-xl p-4 shadow-sm transition-all duration-200 hover:shadow-md",
                                listing.status.toLowerCase() === 'pending' && "border-amber-400 bg-amber-50/30",
                                listing.status.toLowerCase() === 'approved' && "border-green-500 bg-green-50/30",
                                listing.status.toLowerCase() === 'rejected' && "border-red-400 bg-red-50/30"
                            )}
                        >
                            {/* Card Header - Listing Info */}
                            <div className="flex items-start gap-3 mb-3">
                                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 flex items-center justify-center overflow-hidden">
                                    {listing.cover_photo_url ? (
                                        <img
                                            src={listing.cover_photo_url}
                                            alt={listing.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-gray-500">
                                            {listing.itemType === 'room' ?
                                                <Building className="h-8 w-8" /> :
                                                <Utensils className="h-8 w-8" />}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                <h4 
                                    className="font-semibold text-gray-900 hover:text-green-600 cursor-pointer transition-colors"
                                    onClick={() => navigate(listing.itemType === 'room' ? `/rooms/${listing.id}` : `/mess/${listing.id}`)}
                                >
                                    {listing.title}
                                </h4>
                                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{listing.description}</p>
                                </div>
                            </div>

                            {/* Card Body - Listing Details */}
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600 flex items-center">
                                        <Building className="h-4 w-4 mr-1" /> Type:
                                    </span>
                                    <span className="font-medium flex items-center">
                                        {listing.itemType === 'room' ?
                                            <><Building className="h-4 w-4 mr-1 text-blue-600" /> Room</> :
                                            <><Utensils className="h-4 w-4 mr-1 text-orange-600" /> Mess</>}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600 flex items-center">
                                        <IndianRupee className="h-4 w-4 mr-1" /> Price:
                                    </span>
                                    <span className="font-medium text-green-700">₹{listing.price_per_month || listing.rent}/month</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600 flex items-center">
                                        <MapPin className="h-4 w-4 mr-1" /> Location:
                                    </span>
                                    <span className="font-medium text-gray-800 line-clamp-1">{listing.address}</span>
                                </div>
                            </div>

                            {/* Card Footer - Status & Actions */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <StatusBadge status={listing.status} itemType={listing.itemType} />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            className="flex-1 border-green-300 text-green-700 hover:bg-green-50"
                                            onClick={() => navigate(`/dashboard/create-${listing.itemType}?edit=${listing.id}`)}
                                        >
                                            <Pencil className="h-4 w-4 mr-2" />
                                            Edit
                                        </Button>
                                    <Button
                                        variant="outline"
                                        className="flex-1 border-blue-300 text-blue-700 hover:bg-blue-50"
                                        onClick={() => navigate(listing.itemType === 'room' ? `/rooms/${listing.id}` : `/mess/${listing.id}`)}
                                    >
                                        <Eye className="h-4 w-4 mr-2" />
                                        View
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        className="flex-1"
                                        onClick={() => setDeleteDialog({ open: true, listingId: listing.id })}
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Delete
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full flex flex-col items-center justify-center text-center p-12">
                        <div className="relative mb-6">
                            <div className="absolute inset-0 bg-green-100 rounded-full animate-pulse"></div>
                            <div className="relative bg-white p-4 rounded-full shadow-lg">
                                {activeFilter === 'pending' ? (
                                    <Clock className="h-12 w-12 text-amber-500" />
                                ) : activeFilter === 'approved' ? (
                                    <Check className="h-12 w-12 text-green-500" />
                                ) : activeFilter === 'rejected' ? (
                                    <X className="h-12 w-12 text-red-500" />
                                ) : (
                                    <Building className="h-12 w-12 text-green-500" />
                                )}
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                            {activeFilter === 'all'
                                ? 'No Listings Created Yet'
                                : `No ${activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1)} Listings`}
                        </h3>
                        <p className="text-gray-500 max-w-md mb-6">
                            {activeFilter === 'all'
                                ? 'Create your first room or mess listing to get started.'
                                : activeFilter === 'pending'
                                    ? 'Your listings are under review. Check back later for approval status.'
                                    : activeFilter === 'approved'
                                        ? 'You don\'t have any approved listings yet.'
                                        : 'You don\'t have any rejected listings.'}
                        </p>
                        {activeFilter === 'all' && (
                            <div className="flex gap-4">
                                <Button
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2"
                                    onClick={() => navigate('/dashboard/create-room')}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Room
                                </Button>
                                <Button
                                    className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-4 py-2"
                                    onClick={() => navigate('/dashboard/create-mess')}
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Create Mess
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <Pagination
                currentPage={currentPage}
                totalItems={filteredListings.length}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
            />

            {/* Delete Confirmation Modal */}
            <Dialog open={deleteDialog.open} onOpenChange={() => setDeleteDialog({ open: false, listingId: null })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Listing</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-gray-600">
                            Are you sure you want to delete this listing? This action cannot be undone.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialog({ open: false, listingId: null })}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteListing}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MyListingsPage;