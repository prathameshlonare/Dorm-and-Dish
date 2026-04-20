import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getMessForOwner, deleteMess, updateMessStatus, getBookingsForOwner } from '../api/listingService';
import { toast } from "sonner";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { Search, ChefHat, Leaf, Drumstick, Trash2, Eye, Edit3, Wrench, MapPin, IndianRupee, Plus, Users, Unlock, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import Pagination from '../components/ui/Pagination';

// Icons for mess types
const MessIcon = ({ type }) => {
    switch (type) {
        case 'vegetarian':
            return <Leaf className="h-8 w-8 text-green-600" />;
        case 'non-vegetarian':
            return <Drumstick className="h-8 w-8 text-red-600" />;
        case 'both':
            return <ChefHat className="h-8 w-8 text-yellow-600" />;
        case 'maintenance':
            return <Wrench className="h-8 w-8 text-gray-600" />;
        default:
            return <ChefHat className="h-8 w-8 text-gray-600" />;
    }
};

// Helper to get display status
const getDisplayStatus = (mess) => {
    if (mess.status === 'maintenance') return 'maintenance';
    return 'available';
};

const OwnerMessPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messList, setMessList] = useState([]);
  const [loading, setLoading] = useState(true);

  const serviceType = user?.serviceType;
  const canCreateMess = serviceType === 'mess' || serviceType === 'both';

  const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Dialog states
    const [deleteDialog, setDeleteDialog] = useState({ open: false, messId: null });
    const [deactivateDialog, setDeactivateDialog] = useState({ open: false, messId: null });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [messData, bookingsData] = await Promise.all([
                    getMessForOwner(),
                    getBookingsForOwner()
                ]);
                
                // Count subscribers per mess from confirmed mess bookings
                const subscriberCounts = {};
                bookingsData
                    .filter(b => b.status === 'confirmed' && b.item_type === 'mess')
                    .forEach(b => {
                        subscriberCounts[b.item_id] = (subscriberCounts[b.item_id] || 0) + 1;
                    });
                
                // Update mess with dynamic subscriber count
                const messWithSubscribers = messData.map(mess => ({
                    ...mess,
                    subscriberCount: subscriberCounts[mess.mess_id] || 0
                }));
                
                setMessList(messWithSubscribers);
            } catch (error) {
                console.error("Failed to fetch mess", error);
                toast.error("Failed to load mess services. Please refresh the page.");
                setMessList([]);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    // Handlers
    const handleDeleteMess = (messId) => {
        setDeleteDialog({ open: true, messId });
    };

    const handleReactivateMess = async (messId) => {
        try {
            await updateMessStatus(messId, 'available');
            toast.success("Mess service reactivated!");
            setMessList(prev => prev.map(mess =>
                mess.mess_id === messId ? { ...mess, status: 'available' } : mess
            ));
        } catch (error) {
            toast.error(error.message || "Failed to reactivate mess service");
        }
    };

    const filteredMess = messList.filter(mess => {
        const matchesSearch = mess.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            mess.address.toLowerCase().includes(searchTerm.toLowerCase());
        const displayStatus = getDisplayStatus(mess);
        const matchesStatus = statusFilter === 'all' || displayStatus === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const sortedMess = [...filteredMess].sort((a, b) => {
        if (sortOrder === 'newest') {
            return new Date(b.created_at) - new Date(a.created_at);
        } else if (sortOrder === 'oldest') {
            return new Date(a.created_at) - new Date(b.created_at);
        } else if (sortOrder === 'price-high') {
            const priceA = a.pricing?.monthlyTwoTime?.fullTiffin || a.pricing?.monthlyOneTime?.fullTiffin || 0;
            const priceB = b.pricing?.monthlyTwoTime?.fullTiffin || b.pricing?.monthlyOneTime?.fullTiffin || 0;
            return priceB - priceA;
        } else if (sortOrder === 'price-low') {
            const priceA = a.pricing?.monthlyTwoTime?.fullTiffin || a.pricing?.monthlyOneTime?.fullTiffin || 0;
            const priceB = b.pricing?.monthlyTwoTime?.fullTiffin || b.pricing?.monthlyOneTime?.fullTiffin || 0;
            return priceA - priceB;
        }
        return 0;
    });

    const paginatedMess = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return sortedMess.slice(startIndex, startIndex + itemsPerPage);
    }, [sortedMess, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-6">
                        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-10 w-36 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="bg-white rounded-xl p-6 border border-gray-200">
                                <div className="h-6 w-40 bg-gray-200 rounded mb-2 animate-pulse"></div>
                                <div className="h-10 w-24 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
                        <div className="h-10 w-full bg-gray-200 rounded animate-pulse"></div>
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="bg-white rounded-xl p-4 border border-gray-200 flex items-center animate-pulse">
                                <div className="w-20 h-20 bg-gray-200 rounded-lg mr-4"></div>
                                <div className="flex-grow">
                                    <div className="h-5 w-40 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-4 w-56 bg-gray-200 rounded mb-2"></div>
                                    <div className="h-5 w-20 bg-gray-200 rounded"></div>
                                </div>
                                <div className="h-8 w-20 bg-gray-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="max-w-7xl mx-auto">
{/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Mess Services</h1>
        {canCreateMess && (
          <Button
            onClick={() => navigate("/dashboard/create-mess")}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="mr-2 h-5 w-5" />
            Add New Mess
          </Button>
        )}
      </div>
      {!canCreateMess && serviceType === 'room' && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 text-center">
          <p className="text-amber-800">You are registered as a Room provider. Mess creation is not available for your account.</p>
        </div>
      )}
      {!serviceType && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-center">
          <p className="text-blue-800">Please complete your profile to select your service type and start listing mess services.</p>
        </div>
      )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Total Mess Services</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <ChefHat className="text-green-600 h-6 w-6" />
                                </div>
                                <div>
                                    <div className="text-3xl font-bold">{messList.length}</div>
                                    <div className="text-sm text-gray-500">Across {new Set(messList.map(m => m.area)).size} areas</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Available Services</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-50 rounded-lg">
                                    <Unlock className="text-green-600 h-6 w-6" />
                                </div>
                                <div>
                                    <div className="text-3xl font-bold text-green-600">
                                        {messList.filter(m => getDisplayStatus(m) === 'available').length}
                                    </div>
                                    <div className="text-sm text-green-600">Ready for subscribers</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Active Subscribers</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <Users className="text-blue-600 h-6 w-6" />
                                </div>
                                <div>
                                    <div className="text-3xl font-bold text-blue-600">
                                        {messList.reduce((total, mess) => total + (mess.subscriberCount || 0), 0)}
                                    </div>
                                    <div className="text-sm text-blue-600">Current subscribers</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Search & Filters */}
                <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="relative flex-grow">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <Input
                                placeholder="Search mess by name, area, or cuisine..."
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                className="pl-10"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); setCurrentPage(1); }}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="All Statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="available">Active</SelectItem>
                                <SelectItem value="maintenance">Maintenance</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={sortOrder} onValueChange={(value) => { setSortOrder(value); setCurrentPage(1); }}>
                            <SelectTrigger className="w-[200px]">
                                <SelectValue placeholder="Sort by: Newest" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="newest">Sort by: Newest</SelectItem>
                                <SelectItem value="oldest">Sort by: Oldest</SelectItem>
                                <SelectItem value="price-high">Price: High to Low</SelectItem>
                                <SelectItem value="price-low">Price: Low to High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Mess List */}
                <div className="space-y-4">
                    {paginatedMess.length > 0 ? (
                        paginatedMess.map(mess => {
                            const displayStatus = getDisplayStatus(mess);
                            return (
                            <Card key={mess.mess_id} className="hover:shadow-md transition-shadow">
                                <div className="flex items-center p-4">
                                    <div className={`w-20 h-20 ${displayStatus === 'available' ? 'bg-green-50' : 'bg-yellow-50'} flex items-center justify-center rounded-lg mr-4`}>
                                        <MessIcon type={mess.menu?.type || 'both'} />
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-2">
                                                <h3 
                                                    className="text-xl font-bold text-gray-800 hover:text-green-600 cursor-pointer transition-colors"
                                                    onClick={() => navigate(`/mess/${mess.mess_id}`)}
                                                >
                                                    {mess.name}
                                                </h3>
                                            <Badge variant="outline" className={`text-xs ${displayStatus === 'available' ? 'text-green-600 border-green-200' : 'text-yellow-600 border-yellow-200'}`}>
                                                {displayStatus === 'available' ? 'Active' : 'Maintenance'}
                                            </Badge>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1 text-gray-500">
                                            <MapPin className="h-4 w-4" />
                                            <span className="line-clamp-1">{mess.address}</span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-2">
                                            {(mess.menu?.type === 'vegetarian' || mess.menu?.type === 'veg') && <Badge variant="secondary" className="bg-green-100 text-green-800">Pure Veg</Badge>}
                                            {(mess.menu?.type === 'non-vegetarian' || mess.menu?.type === 'non-veg') && <Badge variant="secondary" className="bg-red-100 text-red-800">Non-Veg</Badge>}
                                            {mess.menu?.type === 'both' && <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Veg & Non-Veg</Badge>}
                                            {(mess.subscriberCount || 0) > 0 && <Badge variant="outline"><Users className="h-3 w-3 mr-1" />{mess.subscriberCount} subscriber{mess.subscriberCount > 1 ? 's' : ''}</Badge>}
                                        </div>
                                    </div>
                                    <div className="text-right min-w-[100px]">
                                        <div className="text-2xl font-bold text-green-600 flex items-center justify-end">
                                            <IndianRupee className="h-5 w-5 mr-1" />
                                            {mess.pricing?.monthlyTwoTime?.fullTiffin || mess.pricing?.monthlyOneTime?.fullTiffin || 'N/A'}/mo
                                        </div>
                                        <div className="text-xs text-gray-500">Last updated: {new Date(mess.updated_at).toLocaleDateString()}</div>
                                    </div>
                                    <div className="ml-4 flex gap-2">
<Button variant="outline" size="sm" onClick={() => navigate(`/mess/${mess.mess_id}`)}>
                                    <Eye className="mr-1 h-4 w-4" />
                                    View Details
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => navigate(`/dashboard/create-mess?edit=${mess.mess_id}`)}>
                                            <Edit3 className="mr-1 h-4 w-4" />
                                            Edit
                                        </Button>
                                        {displayStatus === 'available' ? (
                                            <Button variant="destructive" size="sm" onClick={() => handleDeleteMess(mess.mess_id)}>
                                                <Trash2 className="mr-1 h-4 w-4" />
                                                Delete
                                            </Button>
                                        ) : (
                                            <Button variant="outline" size="sm" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleReactivateMess(mess.mess_id)}>
                                                <Check className="mr-1 h-4 w-4" />
                                                Reactivate
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                            );
                        })
) : (
        <Card className="text-center py-12">
          <div className="mb-4">
            <ChefHat className="mx-auto h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Mess Services Found</h3>
          <p className="text-gray-500 mb-4">You haven't added any mess services yet.</p>
          {canCreateMess && (
            <Button onClick={() => navigate("/dashboard/create-mess")} className="bg-green-600 hover:bg-green-700">
              <Plus className="mr-2 h-5 w-5" />
              Add Your First Mess
            </Button>
          )}
        </Card>
      )}
                </div>

                {/* Pagination */}
                <Pagination
                    currentPage={currentPage}
                    totalItems={sortedMess.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={handlePageChange}
                />
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialog.open} onOpenChange={() => setDeleteDialog({ open: false, messId: null })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Mess Service</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this mess service? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialog({ open: false, messId: null })}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={async () => {
                                try {
                                    await deleteMess(deleteDialog.messId);
                                    toast.success("Mess service deleted successfully!");
                                    setMessList(prev => prev.filter(mess => mess.mess_id !== deleteDialog.messId));
                                } catch (error) {
                                    toast.error(error.message || "Failed to delete mess service");
                                } finally {
                                    setDeleteDialog({ open: false, messId: null });
                                }
                            }}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Deactivate Confirmation Dialog */}
            <Dialog open={deactivateDialog.open} onOpenChange={() => setDeactivateDialog({ open: false, messId: null })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Deactivate Mess Service</DialogTitle>
                        <DialogDescription>
                            Deactivate this mess service? It will no longer be available for new subscriptions.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeactivateDialog({ open: false, messId: null })}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={async () => {
                                try {
                                    await updateMessStatus(deactivateDialog.messId, 'maintenance');
                                    toast.success("Mess service deactivated!");
                                    setMessList(prev => prev.map(mess =>
                                        mess.mess_id === deactivateDialog.messId ? { ...mess, status: 'maintenance' } : mess
                                    ));
                                } catch (error) {
                                    toast.error(error.message || "Failed to deactivate mess service");
                                } finally {
                                    setDeactivateDialog({ open: false, messId: null });
                                }
                            }}
                        >
                            Deactivate
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default OwnerMessPage;