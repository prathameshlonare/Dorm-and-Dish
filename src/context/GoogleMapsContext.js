// src/context/GoogleMapsContext.js
// Centralized Google Maps loader — load the SDK ONCE for the entire app.
// All pages/components consume this via useGoogleMaps() instead of calling useLoadScript individually.
import React, { createContext, useContext } from 'react';
import { useLoadScript } from '@react-google-maps/api';

// IMPORTANT: This array must be defined OUTSIDE the component so it has a stable reference.
// If defined inside a component, a new array is created every render and @react-google-maps/api
// throws a "Changing libraries is not supported" warning and can reload the SDK.
const LIBRARIES = ['places', 'maps', 'marker'];

const GoogleMapsContext = createContext({ isLoaded: false, loadError: null });

export const GoogleMapsProvider = ({ children }) => {
    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries: LIBRARIES,
    });

    return (
        <GoogleMapsContext.Provider value={{ isLoaded, loadError }}>
            {children}
        </GoogleMapsContext.Provider>
    );
};

export const useGoogleMaps = () => useContext(GoogleMapsContext);
