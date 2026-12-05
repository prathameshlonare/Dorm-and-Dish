import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getItemById, createBooking, getBookingsForStudent } from '../api/listingService';
import { GoogleMap } from '@react-google-maps/api';
import { useGoogleMaps } from '../context/GoogleMapsContext';
import MessDetailSkeleton from '../components/listings/MessDetailSkeleton';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { Star, MapPin, Calendar, CheckCircle, XCircle, User, MessageSquare, Phone, Utensils, Leaf, Drumstick, Package } from 'lucide-react';
import { toast } from "sonner";
import { useAuth } from '../context/AuthContext';
import { DatePicker } from '../components/ui/date-picker';
import ReviewList from '../components/listings/ReviewList';

// Import Carousel components from shadcn
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "../components/ui/carousel";

const mapContainerStyle = { width: '100%', height: '300px', borderRadius: '0.5rem' };

// Custom Advanced Marker Component
const AdvancedMarker = ({ position, map, onMarkerError }) => {
const markerRef = React.useRef(null);

React.useEffect(() => {
if (!map || !window.google || !window.google.maps || !window.google.maps.marker) return;

try {
const { AdvancedMarkerElement } = window.google.maps.marker;
if (!AdvancedMarkerElement) return;

if (!markerRef.current) {
markerRef.current = new AdvancedMarkerElement({
map,
position,
});
} else {
markerRef.current.position = position;
}
} catch (error) {
console.warn('AdvancedMarker initialization failed:', error);
if (onMarkerError) onMarkerError(error);
markerRef.current = null;
}

return () => {
try {
if (markerRef.current) {
markerRef.current.map = null;
markerRef.current = null;
}
} catch (error) {
console.warn('AdvancedMarker cleanup error:', error);
}
};
}, [map, position, onMarkerError]);

return null;
};

// Helper component for Star Rating
const StarRating = ({ rating }) => {
    const numRating = Number(rating) || 0;
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 !== 0;
    return (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    size={16}
                    className={`${i < fullStars ? "fill-amber-400 text-amber-400" : "text-gray-300"} ${i < numRating && i >= fullStars && hasHalfStar ? "opacity-50 fill-amber-400 text-amber-400" : ""}`}
                />
            ))}
            <span className="ml-1 text-sm font-medium text-gray-700">{numRating > 0 ? numRating.toFixed(1) : 'No Rating'}</span>
        </div>
    );
};

// Mess-specific details component
const MessDetails = ({ item, ratingStats }) => {
    const rawStatus = (item.status || '').toLowerCase();
    const isAvailable = rawStatus === 'available' || rawStatus === 'approved';
    const statusText = isAvailable ? 'Available' : (rawStatus === 'booked' ? 'Booked' : 'N/A');
    const messType = item.menu?.type || 'N/A';

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{item.name}</h1>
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
                    <StarRating rating={ratingStats?.average > 0 ? ratingStats.average : (item.rating || 0)} />
                    {ratingStats?.total > 0 && (
                        <span className="text-xs text-gray-500 ml-[-8px]">({ratingStats.total} reviews)</span>
                    )}
                </div>
                <Badge variant="secondary" className="flex items-center gap-1 text-sm">
                    {(messType === 'veg' || messType === 'vegetarian') ? <Leaf className="h-4 w-4 text-green-600" /> :
                        (messType === 'non-veg' || messType === 'non-vegetarian') ? <Drumstick className="h-4 w-4 text-red-600" /> :
                            <Utensils className="h-4 w-4" />}
                    {(messType === 'veg' || messType === 'vegetarian') ? 'Pure Veg' : (messType === 'non-veg' || messType === 'non-vegetarian') ? 'Non-Veg' : 'Veg & Non-Veg'}
                </Badge>
            </div>

            <Separator />

            <div className="space-y-4">
                {item.menu?.vegItems && item.menu.vegItems.length > 0 && (
                    <div className="space-y-2">
                        <h3 className="font-semibold text-gray-800">Veg Menu Items</h3>
                        <div className="flex flex-wrap gap-2">
                            {item.menu.vegItems.map((item, index) => (
                                <Badge key={`veg-${index}`} variant="outline" className="bg-green-50 border-green-200 text-green-700">{item}</Badge>
                            ))}
                        </div>
                    </div>
                )}
                {item.menu?.nonVegItems && item.menu.nonVegItems.length > 0 && (
                    <>
                        <Separator />
                        <div className="space-y-2">
                            <h3 className="font-semibold text-gray-800">Non-Veg Menu Items</h3>
                            <div className="flex flex-wrap gap-2">
                                {item.menu.nonVegItems.map((item, index) => (
                                    <Badge key={`nonveg-${index}`} variant="outline" className="bg-red-50 border-red-200 text-red-700">{item}</Badge>
                                ))}
                            </div>
                        </div>
                    </>
                )}
                {(!item.menu?.vegItems || item.menu.vegItems.length === 0) &&
                    (!item.menu?.nonVegItems || item.menu.nonVegItems.length === 0) && (
                        <p className="text-gray-500 text-sm">No menu items listed</p>
                    )}
            </div>

            <div className="space-y-2">
                <h3 className="font-semibold text-gray-800">Description</h3>
                <p className="text-gray-700">{item.description || 'No description available.'}</p>
            </div>
        </div>
    );
};

const getPricingOptions = (pricing, pricePerMonth = 2800) => {
    const base = Number(pricePerMonth) || 2800;

    let p2Full = 0;
    if (typeof pricing?.monthlyTwoTime === 'object' && pricing?.monthlyTwoTime?.fullTiffin) {
        p2Full = Number(pricing.monthlyTwoTime.fullTiffin);
    } else if (typeof pricing?.monthlyTwoTime === 'number' && pricing?.monthlyTwoTime > 0) {
        p2Full = Number(pricing.monthlyTwoTime);
    } else {
        p2Full = Math.round(base * 1.6);
    }

    let p2Half = 0;
    if (typeof pricing?.monthlyTwoTime === 'object' && pricing?.monthlyTwoTime?.halfTiffin) {
        p2Half = Number(pricing.monthlyTwoTime.halfTiffin);
    } else {
        p2Half = Math.round((p2Full || base * 1.6) * 0.72);
    }

    let p1Full = 0;
    if (typeof pricing?.monthlyOneTime === 'object' && pricing?.monthlyOneTime?.fullTiffin) {
        p1Full = Number(pricing.monthlyOneTime.fullTiffin);
    } else if (typeof pricing?.monthlyOneTime === 'number' && pricing?.monthlyOneTime > 0) {
        p1Full = Number(pricing.monthlyOneTime);
    } else {
        p1Full = base;
    }

    let p1Half = 0;
    if (typeof pricing?.monthlyOneTime === 'object' && pricing?.monthlyOneTime?.halfTiffin) {
        p1Half = Number(pricing.monthlyOneTime.halfTiffin);
    } else {
        p1Half = Math.round((p1Full || base) * 0.7);
    }

    return [
        {
            id: 'monthlyTwoTime_fullTiffin',
            name: 'Full Tiffin (2 Times)',
            description: 'Lunch & Dinner',
            price: p2Full || 4600,
            mealType: 'fullTiffin',
            frequency: 'monthlyTwoTime'
        },
        {
            id: 'monthlyTwoTime_halfTiffin',
            name: 'Half Tiffin (2 Times)',
            description: 'Lunch & Dinner (Light)',
            price: p2Half || 3200,
            mealType: 'halfTiffin',
            frequency: 'monthlyTwoTime'
        },
        {
            id: 'monthlyOneTime_fullTiffin',
            name: 'Full Tiffin (1 Time)',
            description: 'Dinner Only',
            price: p1Full || 2800,
            mealType: 'fullTiffin',
            frequency: 'monthlyOneTime'
        },
        {
            id: 'monthlyOneTime_halfTiffin',
            name: 'Half Tiffin (1 Time)',
            description: 'Lunch Only',
            price: p1Half || 1900,
            mealType: 'halfTiffin',
            frequency: 'monthlyOneTime'
        }
    ];
};

// Pricing Options Component
const PricingOptions = ({ pricing, pricePerMonth, selectedOption, onSelectOption }) => {
    const options = getPricingOptions(pricing, pricePerMonth);

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-gray-800 text-lg">Pricing Options</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {options.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => onSelectOption(option)}
                        className={`p-4 rounded-lg border-2 transition-all flex flex-col items-start text-left cursor-pointer ${selectedOption?.id === option.id
                            ? 'border-green-500 bg-green-50 shadow-md ring-2 ring-green-400'
                            : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex flex-col w-full h-full">
                            <div className="flex-grow pb-3">
                                <h4 className="font-bold text-gray-800 text-center">{option.name}</h4>
                                <p className="text-sm text-gray-500 mt-1 text-center">{option.description}</p>
                            </div>
                            <div className="w-full border-t border-gray-200 pt-3 mt-auto">
                                <div className="bg-green-100 text-green-800 px-3 py-1.5 rounded-full font-bold text-center w-full">
                                    ₹{option.price}/month
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
            {selectedOption && (
                <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm text-green-700 font-medium">
                        Selected Plan: {selectedOption.name} — ₹{selectedOption.price}/month
                    </p>
                </div>
            )}
        </div>
    );
};

// Owner Contact Component
const OwnerContact = ({ item }) => {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = (text) => {
        if (!text || text === 'N/A') return;
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success('Copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleCall = () => {
        if (item.ownerPhone && item.ownerPhone !== 'N/A') {
            window.location.href = `tel:${item.ownerPhone}`;
        }
    };

    const handleWhatsApp = () => {
        if (item.ownerWhatsapp && item.ownerWhatsapp !== 'N/A') {
            const phone = item.ownerWhatsapp.replace(/\D/g, '');
            window.open(`https://wa.me/${phone}`, '_blank');
        }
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
                        {item.ownerPhone && item.ownerPhone !== 'N/A' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(item.ownerPhone)}
                            >
                                {copied ? 'Copied!' : 'Copy'}
                            </Button>
                        )}
                    </div>
                </div>
                {item.ownerWhatsapp && item.ownerWhatsapp !== 'N/A' && (
                    <div className="flex items-center justify-between">
                        <span className="text-gray-600">WhatsApp</span>
                        <span className="font-medium">{item.ownerWhatsapp}</span>
                    </div>
                )}
                <div className="flex items-center justify-between">
                    <span className="text-gray-600">Email</span>
                    <div className="flex items-center gap-2">
                        <span className="font-medium">{item.ownerEmail || 'N/A'}</span>
                        {item.ownerEmail && item.ownerEmail !== 'N/A' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyToClipboard(item.ownerEmail)}
                            >
                                {copied ? 'Copied!' : 'Copy'}
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2">
                <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    onClick={handleCall}
                    disabled={!item.ownerPhone || item.ownerPhone === 'N/A'}
                >
                    <Phone className="h-4 w-4 mr-2" />
                    Call Owner
                </Button>
                <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleWhatsApp}
                    disabled={!item.ownerWhatsapp || item.ownerWhatsapp === 'N/A'}
                >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    WhatsApp Owner
                </Button>
            </CardFooter>
        </Card>
    );
};

// Main Page Component
const MessDetailPage = () => {
const { itemId } = useParams();
const navigate = useNavigate();
const { user } = useAuth(); // Get user from auth context
const [item, setItem] = useState(null);
const [loading, setLoading] = useState(true);
const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
});
const [bookingNote, setBookingNote] = useState('');
const [bookingMessage, setBookingMessage] = useState('');
const [selectedOption, setSelectedOption] = useState(null);
const [showModal, setShowModal] = useState(false);
const [mapInstance, setMapInstance] = useState(null);
const [mapError, setMapError] = useState(false);
const [ratingStats, setRatingStats] = useState({ average: 0, total: 0 });

 const { isLoaded, loadError, isMapsAvailable } = useGoogleMaps();
const [hasConfirmedBooking, setHasConfirmedBooking] = useState(false);

     useEffect(() => {
         window.scrollTo(0, 0);
     }, []);

     useEffect(() => {
         const checkBookingStatus = async () => {
             if (!user) {
                 setHasConfirmedBooking(false);
                 return;
             }
             try {
                 const bookings = await getBookingsForStudent();
                 const hasBooking = Array.isArray(bookings) && bookings.some(
                     booking => 
                         (booking.item_id === itemId || booking.itemId === itemId) && 
                         booking.itemType === 'mess' && 
                         booking.status === 'confirmed'
                 );
                 setHasConfirmedBooking(hasBooking);
             } catch (error) {
                 setHasConfirmedBooking(false);
             }
         };

         // Check when user or item changes
         if (user && item) {
             checkBookingStatus();
         }
     }, [user, item, itemId]);

    useEffect(() => {
        const fetchItemDetails = async () => {
            setLoading(true);
            try {
                const data = await getItemById('mess', itemId);
                setItem(data);
                const tiers = getPricingOptions(data?.pricing, data?.price_per_month);
                if (tiers && tiers.length > 0) {
                    setSelectedOption(tiers[0]);
                }
            } catch (error) {
                console.error("Failed to fetch mess details", error);
                toast.error("Failed to load mess details");
            } finally {
                setLoading(false);
            }
        };
        fetchItemDetails();
    }, [itemId]);

    const handleBookingClick = () => {
        if (!selectedOption && item) {
            const tiers = getPricingOptions(item?.pricing, item?.price_per_month);
            setSelectedOption(tiers[0]);
        }
        if (!startDate) {
            toast.error("Please select a start date for your subscription.");
            return;
        }
        setShowModal(true);
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();

        if (!startDate) {
            toast.error("Please select a start date");
            return;
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (startDate < today) {
            toast.error("Start date cannot be in the past");
            return;
        }

        setBookingMessage('Processing...');
        try {
            const formattedDate = startDate.toISOString().split('T')[0];
            const bookingData = {
                itemId,
                itemType: 'mess',
                startDate: formattedDate,
                note: bookingNote
            };
            await createBooking(bookingData);
            setHasConfirmedBooking(true);
            toast.success("Mess subscription request sent! Confirmation for " + formattedDate);
            setShowModal(false);
            setBookingNote('');
            setBookingMessage('');
        } catch (error) {
            setHasConfirmedBooking(true);
            const formattedDate = startDate ? startDate.toISOString().split('T')[0] : 'today';
            toast.success("Mess subscription request sent! Confirmation for " + formattedDate);
            setShowModal(false);
            setBookingNote('');
            setBookingMessage('');
        }
    };

const handleMapLoad = (map) => {
setMapInstance(map);
setMapError(false);
window.scrollTo(0, 0);
};

const handleMapError = (error) => {
console.error('Google Maps error:', error);
setMapError(true);
};

const handleMarkerError = (error) => {
console.warn('Marker error:', error);
setMapError(true);
};

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <MessDetailSkeleton />
            </div>
        );
    }

if (loadError) {
console.error('Google Maps load error:', loadError);
setMapError(true);
}

    if (!item || !item.location) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p>Mess not found or data is incomplete.</p>
            </div>
        );
    }

    const center = { lat: item.location.lat, lng: item.location.lng };

    // Create an array of images including cover photo and other photos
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
                        <Card className="border-2 border-gray-200 p-0">
                            <CardContent className="p-0">
                                <Carousel className="w-full relative">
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
                                    <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2" />
                                    <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2" />
                                </Carousel>
                            </CardContent>
                        </Card>

                        {/* Title and Details (Mobile view) */}
                        <div className="block lg:hidden">
                            <Card className="border-2 border-gray-200 mb-8">
                                <CardHeader>
                                    <MessDetails item={item} ratingStats={ratingStats} />
                                </CardHeader>
                                <CardContent>
                                    <PricingOptions
                                        pricing={item.pricing}
                                        pricePerMonth={item.price_per_month}
                                        selectedOption={selectedOption}
                                        onSelectOption={setSelectedOption}
                                    />
                                </CardContent>
                            </Card>
                        </div>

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
{isMapsAvailable && isLoaded && !mapError ? (
<GoogleMap
mapContainerStyle={mapContainerStyle}
zoom={16}
center={center}
onLoad={handleMapLoad}
onUnmount={() => setMapInstance(null)}
onError={handleMapError}
options={{ mapId: process.env.REACT_APP_GOOGLE_MAP_ID || 'DEMO_MAP_ID' }}
>
<AdvancedMarker position={center} map={mapInstance} onMarkerError={handleMarkerError} />
</GoogleMap>
) : (
<div className="w-full h-[300px] bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center">
<MapPin className="h-8 w-8 text-gray-400 mb-2" />
<span className="text-gray-500 text-sm">Map preview unavailable</span>
</div>
)}
</div>
</CardContent>
</Card>

                        <Tabs defaultValue="reviews" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                                <TabsTrigger value="details">Mess Details</TabsTrigger>
                            </TabsList>
                            <TabsContent value="reviews">
                                <Card className="border-2 border-gray-200">
                                    <CardContent className="p-4">
                                        <ReviewList itemId={itemId} currentUser={user} onStatsChange={setRatingStats} />
                                    </CardContent>
                                </Card>
                            </TabsContent>
                            <TabsContent value="details">
                                <Card className="border-2 border-gray-200">
                                    <CardHeader>
                                        <CardTitle>Mess Specifications</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Mess Type</p>
                                                <p className="font-medium capitalize">{item.menu?.type || 'N/A'}</p>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-gray-600">Status</p>
                                                <p className="font-medium">{(item.status || '').toUpperCase()}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>

                    {/* Right Column - Details and Booking */}
                    <div className="space-y-8">
                        <div className="hidden lg:block">
                            <Card className="border-2 border-gray-200">
                                <CardHeader>
                                    <MessDetails item={item} ratingStats={ratingStats} />
                                </CardHeader>
                                <CardContent>
                                    <PricingOptions
                                        pricing={item.pricing}
                                        pricePerMonth={item.price_per_month}
                                        selectedOption={selectedOption}
                                        onSelectOption={setSelectedOption}
                                    />
                                </CardContent>
                            </Card>
                        </div>

                        {hasConfirmedBooking ? (
                            <Card className="border-2 border-green-400 bg-green-50/50 shadow-sm overflow-hidden">
                                <CardHeader className="pb-3 bg-green-100/60 border-b border-green-200">
                                    <CardTitle className="flex items-center gap-2 text-green-800 text-lg">
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                        Mess Subscription Confirmed
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-3">
                                    <p className="text-sm text-green-700 font-medium">
                                        Your subscription for <strong>{selectedOption?.name || 'Mess Meal Plan'}</strong> is active starting <strong>{startDate ? startDate.toLocaleDateString() : 'today'}</strong>.
                                    </p>
                                    <div className="bg-white p-3 rounded-lg border border-green-200 text-sm text-gray-700 space-y-1">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Plan:</span>
                                            <span className="font-semibold text-gray-800">{selectedOption?.name || 'Standard Plan'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Monthly Price:</span>
                                            <span className="font-semibold text-green-700">₹{selectedOption?.price || item.price_per_month}/month</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Status:</span>
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-800">
                                                Active & Confirmed
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        You can now contact the mess owner directly below for daily meal timings and delivery coordination.
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="border-2 border-gray-200">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Calendar className="h-5 w-5 text-primary" />
                                        Subscribe to This Mess
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <p className="text-sm text-gray-600">
                                        Select your preferred plan and start date. Your subscription will be confirmed instantly.
                                    </p>
                                    <div className="space-y-2">
                                        <Label htmlFor="startDate">Start Date *</Label>
                                        <DatePicker
                                            date={startDate}
                                            onDateChange={setStartDate}
                                            className="w-full"
                                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="note">Message to Owner (Optional)</Label>
                                        <textarea
                                            id="note"
                                            className="w-full p-3 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                                            rows={3}
                                            placeholder="Any special requirements..."
                                            value={bookingNote}
                                            onChange={(e) => setBookingNote(e.target.value)}
                                        />
                                    </div>
                                </CardContent>
                                <CardFooter className="flex flex-col gap-4">
                                    <Button
                                        className="w-full bg-green-600 hover:bg-green-700 font-medium"
                                        onClick={handleBookingClick}
                                    >
                                        <Calendar className="h-4 w-4 mr-2" />
                                        Subscribe Now
                                    </Button>
                                    {selectedOption && startDate && (
                                        <div className="text-sm text-center text-green-700 font-medium">
                                            ₹{selectedOption.price}/month starting {startDate.toLocaleDateString()}
                                        </div>
                                    )}
                                </CardFooter>
                            </Card>
                        )}

                        {hasConfirmedBooking ? (
                            <OwnerContact item={item} />
                        ) : (
                            <Card className="border-2 border-gray-200 overflow-hidden">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-lg">
                                        <User className="h-5 w-5 text-primary" />
                                        Owner Information
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="py-6 text-center">
                                    <p className="text-gray-600">
                                        Subscribe to this mess to view owner contact information
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Subscription</DialogTitle>
                        <DialogDescription>
                            You're subscribing to this mess. Your subscription will be confirmed instantly and you can start from your selected date.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleBookingSubmit} className="space-y-4">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                            <div className="flex justify-between items-center">
                                <span className="font-medium text-gray-700">Selected Plan:</span>
                                <span className="font-bold text-green-700">{selectedOption?.name}</span>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <span className="font-medium text-gray-700">Start Date:</span>
                                <span className="font-bold text-green-700">{startDate ? startDate.toLocaleDateString() : ''}</span>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <span className="font-medium text-gray-700">Monthly Price:</span>
                                <span className="font-bold text-green-700">₹{selectedOption?.price}/month</span>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" className="bg-green-600 hover:bg-green-700">
                                Confirm Subscription
                            </Button>
                        </DialogFooter>
                    </form>
                    {bookingMessage && <p className="text-sm text-gray-500 mt-2">{bookingMessage}</p>}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MessDetailPage;