import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getItemById } from '../api/listingService';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import Spinner from '../components/common/Spinner';
import './DetailsPage.css'; // Navin CSS file

const mapContainerStyle = { width: '100%', height: '400px', borderRadius: '8px' };

const DetailsPage = ({ itemType }) => {
    const { itemId } = useParams(); // URL madhun ID ghya
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchItemDetails = async () => {
            try {
                const data = await getItemById(itemType, itemId);
                setItem(data);
            } catch (error) {
                console.error("Failed to fetch item details", error);
            } finally {
                setLoading(false);
            }
        };

        fetchItemDetails();
    }, [itemId, itemType]); // Rerender when ID or type changes

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
    });

    if (loading || !isLoaded) return <Spinner />;
    if (loadError) return <div>Error loading maps</div>;
    if (!item) return <div>Item not found.</div>;

    const center = { lat: item.location.lat, lng: item.location.long };

    return (
        <div className="container details-container">
            {itemType === 'room' ? (
                <>
                    <h1>{item.title}</h1>
                    <p className="rent">₹{item.rent} / month</p>
                    <p><strong>Facilities:</strong> {item.facilities.join(', ')}</p>
                </>
            ) : (
                <>
                    <h1>{item.name}</h1>
                    <p className="rent">₹{item.price_per_month} / month</p>
                    <p><strong>Menu:</strong> {item.menu.details}</p>
                </>
            )}
            
            <hr />

            <h3>Address</h3>
            <p>{item.address}</p>
            
            <div className="map-wrapper">
                <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={16}
                    center={center}
                >
                    <Marker position={center} />
                </GoogleMap>
            </div>
        </div>
    );
};

export default DetailsPage;