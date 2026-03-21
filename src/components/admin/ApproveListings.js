import React, { useState, useEffect, useMemo } from 'react';
import { getPendingListings, updateListingStatus } from '../../api/listingService';
import Spinner from '../common/Spinner';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from "sonner";
import Pagination from '../ui/Pagination';

const ApproveListings = () => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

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
                                    <TableCell>₹{listing.rent || listing.price_per_month}</TableCell>
                                    <TableCell>
                                        <Badge variant="warning" className="capitalize">
                                            {listing.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="flex items-center gap-2">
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
        </div>
    );
};

export default ApproveListings;