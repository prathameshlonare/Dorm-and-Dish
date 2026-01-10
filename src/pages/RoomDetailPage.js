import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getItemById, createBooking } from '../api/listingService';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Spinner from '../components/common/Spinner';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { Star, MapPin, Calendar, IndianRupee, CheckCircle, XCircle, User, MessageSquare, Phone, Clock } from 'lucide-react';
import { toast } from "sonner";
import { useAuth } from '../context/AuthContext';
import { DatePicker } from '../components/ui/date-picker';

// Import Carousel components from shadcn
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "../components/ui/carousel";

const mapContainerStyle = { width: '100%', height: '300px', borderRadius: '0.5rem' };
const libraries = ['maps'];

// Helper component for Star Rating
const StarRating = ({ rating }) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    return (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    size={16}
                    className={`${i < fullStars ? "fill-amber-400 text-amber-400" : "text-gray-300"} ${i < rating && i >= fullStars && hasHalfStar ? "opacity-50" : ""}`}
                />
            ))}
            <span className="ml-1 text-sm font-medium text-gray-700">{rating > 0 ? rating.toFixed(1) : 'No Rating'}</span>
        </div>
    );
};

// Room-specific details component
const RoomDetails = ({ item }) => {
    const rawStatus = (item.status || '').toLowerCase();
    const isAvailable = rawStatus === 'available' || rawStatus === 'approved';
    const statusText = isAvailable ? 'Available' : (rawStatus === 'booked' ? 'Booked' : 'N/A');

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{item.title}</h1>
                    <div className="flex items-center gap-2 mt-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <p className="text-gray-600 text-sm">{item.address}</p>
                    </div>
                </div>
                <Badge variant={isAvailable ? "default" : "destructive"} className="flex items-center gap-1 w-fit">
                    {isAvailable ? <CheckCircle className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {statusText}
                </Badge>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <IndianRupee className="h-5 w-5 text-green-600" />
                        <span className="text-2xl font-bold text-gray-900">{item.rent}</span>
                        <span className="text-gray-600">/ month</span>
                    </div>
                    <StarRating rating={item.rating || 0} />
                </div>
                <Badge variant="secondary" className="text-sm">
                    {item.roomType} • {item.gender}
                </Badge>
            </div>

            <Separator />

            <div className="space-y-2">
                <h3 className="font-semibold text-gray-800">Facilities</h3>
                <div className="flex flex-wrap gap-2">
                    {item.facilities && item.facilities.length > 0 ? (
                        item.facilities.map((facility, index) => (
                            <Badge key={index} variant="outline">{facility}</Badge>
                        ))
                    ) : (
                        <p className="text-gray-500 text-sm">No facilities listed</p>
                    )}
                </div>
            </div>

            <div className="space-y-2">
                <h3 className="font-semibold text-gray-800">Description</h3>
                <p className="text-gray-700">{item.description || 'No description available.'}</p>
            </div>
        </div>
    );
};

// Owner Contact Component
const OwnerContact = ({ item }) => {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success('Copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Card className="border-2 border-gray-200">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="h-5 w-5 text-primary" />
                    Owner Information
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-gray-600">Owner Name</span>
                    <span className="font-medium">{item.ownerName || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-gray-600">Phone</span>
                    <div className="flex items-center gap-2">
                        <span className="font-medium">{item.ownerPhone || 'N/A'}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(item.ownerPhone)}
                            disabled={!item.ownerPhone}
                        >
                            {copied ? 'Copied!' : 'Copy'}
                        </Button>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-gray-600">Email</span>
                    <div className="flex items-center gap-2">
                        <span className="font-medium">{item.ownerEmail || 'N/A'}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(item.ownerEmail)}
                            disabled={!item.ownerEmail}
                        >
                            {copied ? 'Copied!' : 'Copy'}
                        </Button>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
                <Button className="w-full bg-green-600 hover:bg-green-700">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Owner
                </Button>
                <Button variant="outline" className="w-full">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Message Owner
                </Button>
            </CardFooter>
        </Card>
    );
};

// Main Page Component
const RoomDetailPage = () => {
    const { itemId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth(); // Get user from auth context
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState(null);
    const [bookingMessage, setBookingMessage] = useState('');
    const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    useEffect(() => {
        const fetchItemDetails = async () => {
            setLoading(true);
            try {
                const data = await getItemById('room', itemId);
                setItem(data);
            } catch (error) {
                console.error("Failed to fetch room details", error);
                toast.error("Failed to load room details");
            } finally {
                setLoading(false);
            }
        };
        fetchItemDetails();
    }, [itemId]);

    const handleBookingClick = () => {
        // Check if user is logged in
        if (!user) {
            toast.error('Please login to book this room');
            navigate('/login');
            return;
        }
        // If user is logged in, open booking dialog
        setIsBookingDialogOpen(true);
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        // Validation
        if (!startDate) {
            toast.error("Please select a start date");
            return;
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Clear time for comparison
        if (startDate < today) {
            toast.error("Start date cannot be in the past");
            return;
        }
        // Double check authentication (should already be handled by handleBookingClick)
        if (!user) {
            toast.error('Please login to book this room');
            navigate('/login');
            return;
        }

        setBookingMessage('Processing...');
        try {
            // Convert Date object to string YYYY-MM-DD
            const formattedDate = startDate.toISOString().split('T')[0];
            const bookingData = { itemId, itemType: 'room', startDate: formattedDate };
            const response = await createBooking(bookingData);
            toast.success("Booking request sent! Owner will respond within 24 hours.");
            setBookingMessage('');
            setIsBookingDialogOpen(false);
            setStartDate(null);
        } catch (error) {
            toast.error(error.message || 'Failed to send request.');
            setBookingMessage('');
        }
    };

    if (loading || !isLoaded) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <Spinner />
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p>Error loading maps</p>
            </div>
        );
    }

    if (!item || !item.location) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p>Room not found or data is incomplete.</p>
            </div>
        );
    }

    const center = { lat: item.location.lat, lng: item.location.long || item.location.lng };

    // Create an array of images including cover photo and other photos
// Handle loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading room details...</p>
                </div>
            </div>
        );
    }

    // Handle error state
    if (!item) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Room Not Found</h2>
                    <p className="text-gray-600 mb-6">The room you're looking for doesn't exist or has been removed.</p>
                    <Button onClick={() => navigate('/rooms')}>
                        Browse Other Rooms
                    </Button>
                </div>
            </div>
        );
    }

    const imageUrls = [
        item.cover_photo_url,
        ...(item.other_photos_urls || [])
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-8">
                <div className="mb-6">
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        ← Back
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Gallery and Map */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image Carousel */}
                        <Card className="border-2 border-gray-200">
                            <CardContent className="p-0">
                                <Carousel className="w-full">
                                    <CarouselContent>
                                        {imageUrls.map((url, index) => (
                                            <CarouselItem key={index}>
                                                <div className="p-1">
                                                    <div className="aspect-video w-full overflow-hidden rounded-lg">
                                                        <img
                                                            src={url}
                                                            alt={`${item.name} - View ${index + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                </div>
                                            </CarouselItem>
                                        ))}
                                    </CarouselContent>
                                    <CarouselPrevious />
                                    <CarouselNext />
                                </Carousel>
                            </CardContent>
                        </Card>

                        <Card className="border-2 border-gray-200">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="h-5 w-5 text-primary" />
                                    Location
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-700 mb-4">{item.address}</p>
                                <div className="rounded-lg overflow-hidden">
                                    <GoogleMap mapContainerStyle={mapContainerStyle} zoom={16} center={center}>
                                        <Marker position={center} />
                                    </GoogleMap>
                                </div>
                            </CardContent>
                        </Card>

                        <Tabs defaultValue="reviews" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                                <TabsTrigger value="details">Room Details</TabsTrigger>
                            </TabsList>
                            <TabsContent value="reviews">
                                <Card className="border-2 border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Reviews & Ratings</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
                                        <Button className="w-full bg-green-600 hover:bg-green-700">Write a Review</Button>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                            <TabsContent value="details">
                                <Card className="border-2 border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Room Specifications</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Room Type</p>
                                                <p className="font-medium">{item.roomType}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Gender</p>
                                                <p className="font-medium">{item.gender}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Bathroom</p>
                                                <p className="font-medium">{item.bathroom}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Electricity Included</p>
                                                <p className="font-medium">{item.lightBillIncluded ? 'Yes' : 'No'}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Right Column - Details and Booking */}
                    <div className="space-y-8">
                        <Card className="border-2 border-gray-200">
                            <CardHeader>
                                <RoomDetails item={item} />
                            </CardHeader>
                        </Card>

                        <Card className="border-2 border-gray-200">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-primary" />
                                    Book This Room
                                </CardTitle>
                            </CardHeader>
                            <CardFooter className="flex flex-col gap-4">
                                <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button
                                            className="w-full bg-green-600 hover:bg-green-700"
                                            onClick={handleBookingClick}
                                        >
                                            <Calendar className="h-4 w-4 mr-2" />
                                            Request Booking
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Confirm Booking</DialogTitle>
                                            <DialogDescription>
                                                Enter the start date for your stay. The owner will review your request, After Owner's approval, you have 24 hours to confirm and pay.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <form onSubmit={handleBookingSubmit} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="startDate">Start Date *</Label>
                                                <DatePicker
                                                    date={startDate}
                                                    onDateChange={setStartDate}
                                                    className="w-full"
                                                />
                                            </div>
                                            <DialogFooter>
                                                <Button type="submit" className="bg-green-600 hover:bg-green-700">
                                                    Send Request
                                                </Button>
                                            </DialogFooter>
                                        </form>
                                        {bookingMessage && <p className="text-sm text-gray-500">{bookingMessage}</p>}
                                    </DialogContent>
                                </Dialog>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <Clock className="h-4 w-4" />
                                    <span>Response time: Within 24 hours</span>
                                </div>
                            </CardFooter>
                        </Card>

                        <OwnerContact item={item} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomDetailPage;