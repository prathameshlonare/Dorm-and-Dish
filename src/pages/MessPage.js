import React, { useState, useEffect } from 'react';
import { getMess } from '../api/listingService';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/Sheet';
import { FaFilter, FaUtensils, FaLeaf, FaDrumstickBite, FaRupeeSign, FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';

// Mess Card Component (uiverse inspired design)
const MessCard = ({ mess }) => {
    const getMessTypeIcon = (type) => {
        switch (type) {
            case 'veg': return <FaLeaf className="text-green-500" />;
            case 'non-veg': return <FaDrumstickBite className="text-red-500" />;
            case 'both': return <div className="flex gap-1"><FaLeaf className="text-green-500" /><FaDrumstickBite className="text-red-500" /></div>;
            default: return <FaUtensils className="text-gray-500" />;
        }
    };

    const getMessTypeLabel = (type) => {
        switch (type) {
            case 'veg': return 'Pure Veg';
            case 'non-veg': return 'Non-Veg';
            case 'both': return 'Veg & Non-Veg';
            default: return type;
        }
    };

    return (
        <div className="group relative bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
            {/* Cover Photo */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={mess.cover_photo_url}
                    alt={mess.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold">
                    ₹{mess.price_per_month}
                </div>
            </div>

            {/* Card Content */}
            <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 truncate">{mess.name}</h3>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{mess.description}</p>

                <div className="flex items-center gap-3 mt-3 text-sm">
                    <div className="flex items-center gap-1">
                        {getMessTypeIcon(mess.menu?.type)}
                        <span className="text-gray-700 ml-1">{getMessTypeLabel(mess.menu?.type)}</span>
                    </div>
                </div>

                <div className="flex flex-wrap gap-1 mt-3">
                    {mess.menu?.vegItems && mess.menu.vegItems.length > 0 && (
                        <>
                            {mess.menu.vegItems.slice(0, 2).map((item, index) => (
                                <span key={`veg-${index}`} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                                    {item}
                                </span>
                            ))}
                        </>
                    )}
                    {mess.menu?.nonVegItems && mess.menu.nonVegItems.length > 0 && (
                        <>
                            {mess.menu.nonVegItems.slice(0, 2).map((item, index) => (
                                <span key={`nonveg-${index}`} className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded-full">
                                    {item}
                                </span>
                            ))}
                        </>
                    )}
                    {(mess.menu?.vegItems?.length + mess.menu?.nonVegItems?.length) > 4 && (
                        <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                            +{(mess.menu?.vegItems?.length || 0) + (mess.menu?.nonVegItems?.length || 0) - 4} more
                        </span>
                    )}
                </div>
            </div>

            {/* Action Button */}
            <Button className="w-full bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white py-2">
                <Link to={`/mess/${mess.mess_id}`} className="block w-full h-full">
                    View Details
                </Link>
            </Button>
        </div>
    );
};

// Filter Controls Component (Mobile & Desktop)
const FilterControls = ({ filters, setFilters }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters */}
            <div className="hidden md:flex flex-wrap items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2">
                    <FaSearch className="text-gray-400" />
                    <Input
                        placeholder="Search by name or location..."
                        value={filters.searchQuery}
                        onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                        className="max-w-xs"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <FaRupeeSign className="text-gray-400" />
                    <Input
                        type="number"
                        placeholder="Min Price"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="max-w-[100px]"
                    />
                    <span className="text-gray-400">to</span>
                    <Input
                        type="number"
                        placeholder="Max Price"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="max-w-[100px]"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <FaUtensils className="text-gray-400" />
                    <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Mess Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All</SelectItem>
                            <SelectItem value="veg">Veg</SelectItem>
                            <SelectItem value="non-veg">Non-Veg</SelectItem>
                            <SelectItem value="both">Both</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="flex items-center gap-2">
                    <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Sort By" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest_first">Newest First</SelectItem>
                            <SelectItem value="oldest_first">Oldest First</SelectItem>
                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Mobile Filters */}
            <div className="md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" className="w-full">
                            <FaFilter className="mr-2" /> Filters
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[80vh] overflow-y-auto">
                        <SheetTitle className="mb-4">Filter Mess Services</SheetTitle>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Search</label>
                                <Input
                                    placeholder="Search by name or location..."
                                    value={filters.searchQuery}
                                    onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Min Price</label>
                                    <Input
                                        type="number"
                                        placeholder="Min"
                                        value={filters.minPrice}
                                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Max Price</label>
                                    <Input
                                        type="number"
                                        placeholder="Max"
                                        value={filters.maxPrice}
                                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Mess Type</label>
                                <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Mess Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="veg">Veg</SelectItem>
                                        <SelectItem value="non-veg">Non-Veg</SelectItem>
                                        <SelectItem value="both">Both</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Sort By</label>
                                <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sort Order" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest_first">Newest First</SelectItem>
                                        <SelectItem value="oldest_first">Oldest First</SelectItem>
                                        <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                                        <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
    );
};

const MessPage = ({ headerContent }) => {
    const [messServices, setMessServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        searchQuery: '',
        minPrice: '',
        maxPrice: '',
        messType: 'all',
        sortBy: 'newest_first',
    });

    useEffect(() => {
        const fetchMess = async () => {
            try {
                setLoading(true);
                const results = await getMess(filters);
                setMessServices(results || []);
            } catch (err) {
                setError('Failed to fetch mess services. Please try again later.');
                console.error("Error fetching mess services:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMess();
    }, [filters]);

    // Simulate filtering and sorting based on filters state
    // Note: Actual filtering/sorting should happen in the backend API call
    const filteredMess = messServices.filter(mess => {
        const matchesSearch = mess.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
            mess.address.toLowerCase().includes(filters.searchQuery.toLowerCase());
        const matchesType = filters.messType === 'all' || mess.menu?.type === filters.messType;
        const matchesPrice = (!filters.minPrice || mess.monthly_plan >= filters.minPrice) &&
            (!filters.maxPrice || mess.monthly_plan <= filters.maxPrice);

        return matchesSearch && matchesType && matchesPrice;
    }).sort((a, b) => {
        if (filters.sortBy === 'newest_first') return b.created_at - a.created_at; // Assuming timestamp exists
        if (filters.sortBy === 'oldest_first') return a.created_at - b.created_at;
        if (filters.sortBy === 'price_low_high') return a.monthly_plan - b.monthly_plan;
        if (filters.sortBy === 'price_high_low') return b.monthly_plan - a.monthly_plan;
        return 0;
    });

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Find Your Perfect Mess</h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Discover delicious and convenient mess services with the best amenities. Filter by your preferences to find the perfect match.
                    </p>
                </div>

                <FilterControls filters={filters} setFilters={setFilters} />

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div key={index} className="bg-white rounded-xl shadow-md p-4 animate-pulse">
                                <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                                <div className="h-10 bg-gray-200 rounded-lg"></div>
                            </div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <p className="text-red-500 text-lg">{error}</p>
                        <Button onClick={() => window.location.reload()} className="mt-4">
                            Retry
                        </Button>
                    </div>
                ) : filteredMess.length > 0 ? (
                    <>
                        <div className="mb-4 flex justify-between items-center">
                            <p className="text-gray-600">
                                Showing <span className="font-semibold">{filteredMess.length}</span> results
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredMess.map(mess => (
                                <MessCard key={mess.mess_id} mess={mess} />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12">
                        <FaSearch className="mx-auto text-gray-400 text-4xl mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No mess services found</h3>
                        <p className="text-gray-600 mb-4">
                            Try adjusting your filters to find what you're looking for.
                        </p>
                        <Button onClick={() => setFilters({
                            searchQuery: '',
                            minPrice: '',
                            maxPrice: '',
                            messType: 'all',
                            sortBy: 'newest_first',
                        })}>
                            Reset Filters
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessPage;