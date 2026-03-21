import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { getMess } from '../api/listingService';
import MessCard from '../components/listings/MessCard';
import SkeletonCard from '../components/listings/SkeletonCard';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Button } from '../components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '../components/ui/sheet';
import { FaFilter, FaRupeeSign, FaSearch, FaUtensils } from 'react-icons/fa';
import Pagination from '../components/ui/Pagination';

// ===== 1. Debounce Hook (Navin Add Kela) =====
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

// Filter Controls Component
const MessFilterControls = ({ filters, setFilters }) => {
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="mb-6">
            {/* Desktop Filters */}
            <div className="hidden md:flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-lg">
                <div className="flex items-center gap-2 flex-1">
                    <FaSearch className="text-gray-400" />
                    <Input
                        placeholder="Search by name or location..."
                        value={filters.searchQuery}
                        onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                        className="flex-1"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <FaRupeeSign className="text-gray-400" />
                    <Input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="max-w-[80px]"
                    />
                    <span className="text-gray-400">-</span>
                    <Input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="max-w-[80px]"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <FaUtensils className="text-gray-400" />
                    <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                        <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Types" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="veg">Pure Veg</SelectItem>
                            <SelectItem value="non-veg">Non-Veg Only</SelectItem>
                            <SelectItem value="both">Veg & Non-Veg</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                        <SelectTrigger className="w-[150px]"><SelectValue placeholder="Newest First" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest_first">Newest First</SelectItem>
                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Mobile Filters (Sheet) */}
            <div className="md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" className="w-full"><FaFilter className="mr-2" /> Advanced Filters</Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[70vh] overflow-y-auto">
                        <SheetTitle className="mb-4">Filter Mess Services</SheetTitle>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Search</label>
                                <Input placeholder="Name or Location" value={filters.searchQuery} onChange={(e) => handleFilterChange('searchQuery', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Input type="number" placeholder="Min Price" value={filters.minPrice} onChange={(e) => handleFilterChange('minPrice', e.target.value)} />
                                <Input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Mess Type</label>
                                <Select value={filters.messType} onValueChange={(value) => handleFilterChange('messType', value)}>
                                    <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="veg">Pure Veg</SelectItem>
                                        <SelectItem value="non-veg">Non-Veg</SelectItem>
                                        <SelectItem value="both">Both</SelectItem>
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
    const [messes, setMesses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        searchQuery: '',
        minPrice: '',
        maxPrice: '',
        messType: 'all',
        sortBy: 'newest_first',
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    // Paginate messes
    const paginatedMesses = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return messes.slice(startIndex, startIndex + itemsPerPage);
    }, [messes, currentPage]);

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ===== 2. DEBOUNCE EFFECT =====
    // Purna 'filters' state la 500ms delay sobat debounce kara
    const debouncedFilters = useDebounce(filters, 500);

    useEffect(() => {
        const fetchMesses = async () => {
            try {
                setLoading(true);
                // Call API with debounced filters
                const results = await getMess(debouncedFilters);
                setMesses(results || []);
            } catch (err) {
                setError('Failed to fetch mess services. Please try again later.');
                console.error("Error fetching messes:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMesses();
    }, [debouncedFilters]); // Trigger ONLY when debounced filters change

    return (
        <div className="min-h-screen bg-gray-50">
            {headerContent}
            
            {/* Exact Banner as per your screenshot */}
            <div className="bg-green-900 py-12 px-4 text-white">
                <div className="container mx-auto text-center">
                    <h1 className="text-5xl font-bold mb-2">
                        Find Your Perfect <span className="text-yellow-300">Mess & Tiffin</span>
                    </h1>
                    <p className="text-lg max-w-2xl mx-auto mb-6">
                        Discover delicious and convenient mess services with the best amenities.
                        <br />
                        Filter by your preferences to find the perfect match.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <MessFilterControls filters={filters} setFilters={setFilters} />

                <div className="flex justify-between items-center mb-4">
                    <p className="text-gray-600">Showing <span className="font-semibold">{messes.length}</span> mess services</p>
                    <Button variant="ghost" className="text-green-600 hover:text-green-700">
                        <FaFilter className="mr-2" /> Advanced Filters
                    </Button>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Array.from({ length: 6 }).map((_, index) => <SkeletonCard key={index} />)}
                    </div>
                ) : error ? (
                    <div className="text-center py-12"><p className="text-red-500 text-lg">{error}</p></div>
                ) : messes.length > 0 ? (
                    <>
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: {
                                        staggerChildren: 0.1
                                    }
                                }
                            }}
                            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                        >
                            {paginatedMesses.map(mess => (
                                <motion.div
                                    key={mess.mess_id}
                                    variants={{
                                        hidden: { opacity: 0, y: 20 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                >
                                    <MessCard mess={mess} />
                                </motion.div>
                            ))}
                        </motion.div>
                        <Pagination
                            currentPage={currentPage}
                            totalItems={messes.length}
                            itemsPerPage={itemsPerPage}
                            onPageChange={handlePageChange}
                        />
                    </>
                ) : (
                    <div className="text-center py-12">
                        <FaUtensils className="mx-auto text-gray-400 text-4xl mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No mess services found</h3>
                        <p className="text-gray-600 mb-4">Try adjusting your filters.</p>
                        <Button onClick={() => setFilters({ searchQuery: '', minPrice: '', maxPrice: '', messType: 'all', sortBy: 'newest_first' })}>Reset Filters</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessPage;