import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMess, getUploadUrl } from '../../api/listingService';
import toast from 'react-hot-toast';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
import { FaLeaf, FaDrumstickBite, FaUtensils, FaPlus } from 'react-icons/fa';

const libraries = ['places'];

const MESS_TYPE_OPTIONS = [
    { key: 'veg', name: 'Veg', icon: FaLeaf },
    { key: 'non-veg', name: 'Non-Veg', icon: FaDrumstickBite },
    { key: 'both', name: 'Both', icon: FaUtensils }
];

const CreateMessForm = () => {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [price_per_month, setPricePerMonth] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");
    const [selectedMessType, setSelectedMessType] = useState('veg');
    const [vegMenu, setVegMenu] = useState('');
    const [nonVegMenu, setNonVegMenu] = useState('');
    const [coverPhoto, setCoverPhoto] = useState(null);
    const [otherPhotos, setOtherPhotos] = useState([]);
    const searchBoxRef = useRef(null);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
        libraries,
    });

    const handlePlaceSelect = () => {
        const place = searchBoxRef.current.getPlace();
        if (place && place.geometry) {
            setAddress(place.formatted_address);
            setLocation({
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            });
        }
    };

    const handleMessTypeSelect = (key) => {
        setSelectedMessType(key);
    };

    // ===== 'handleSubmit' FUNCTION LA "OTHER PHOTOS" SATHI UPDATE KELE AHE =====
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!location || !coverPhoto) {
            toast.error('Please select a location and a cover photo.');
            return;
        }
        setIsLoading(true);

        try {
            // Step 1: Cover Photo upload (he adhi sarkhech)
            toast.loading('Uploading cover photo...');
            const { uploadUrl, imageUrl: finalCoverUrl } = await getUploadUrl(coverPhoto.type, 'mess');
            await fetch(uploadUrl, { method: 'PUT', body: coverPhoto, headers: { 'Content-Type': coverPhoto.type } });

            // <<< BADAL 1: "Other Photos" na S3 var upload kara >>>
            let finalOtherUrls = [];
            if (otherPhotos.length > 0) {
                toast.loading(`Uploading ${otherPhotos.length} more photos...`);
                // Promise.all vaprun sarva photos ekach veles (parallel) upload kara
                finalOtherUrls = await Promise.all(
                    otherPhotos.map(async (photo) => {
                        const { uploadUrl, imageUrl } = await getUploadUrl(photo.type, 'mess');
                        await fetch(uploadUrl, { method: 'PUT', body: photo, headers: { 'Content-Type': photo.type } });
                        return imageUrl; // Fakt final URL return kara
                    })
                );
            }

            // Step 2: Menu object banva (he adhi sarkhech)
            const menuData = {
                type: selectedMessType,
                details: selectedMessType === 'veg' ? vegMenu : (selectedMessType === 'non-veg' ? nonVegMenu : `Veg: ${vegMenu} | Non-Veg: ${nonVegMenu}`)
            };

            // Step 3: Backend sathi purna JSON data banva
            toast.loading('Saving mess details...');
            const messData = {
                name: name,
                price_per_month: Number(price_per_month),
                description: description,
                address: address,
                location: { lat: location.lat, long: location.lng },
                menu: menuData,
                cover_photo_url: finalCoverUrl,
                // <<< BADAL 2: 'other_photos_urls' cha array pathva >>>
                other_photos_urls: finalOtherUrls 
            };

            await createMess(messData);

            toast.dismiss();
            toast.success('Your mess listing has been submitted for approval.');
            navigate('/dashboard');

        } catch (error) {
            toast.dismiss();
            toast.error(error.message || 'Failed to create mess listing. Please try again.');
            console.error("Create Mess Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    // JSX madhe kahihi badal nahi
    return (
        <div className="full-form-page">
            <form onSubmit={handleSubmit} className="create-room-grid">
                {/* LEFT COLUMN: Image Uploads */}
                <div className="left-column-media">
                    <div className="image-upload-card cover-photo-card">
                        {coverPhoto ? ( <img src={URL.createObjectURL(coverPhoto)} alt="Cover preview" className="image-preview" /> ) : (<><FaPlus size={30} /><p>Add Cover Photo</p></>)}
                        <input type="file" onChange={(e) => setCoverPhoto(e.target.files[0])} accept="image/*" required />
                    </div>
                    <div className="image-upload-card more-photos-card">
                        {otherPhotos.length > 0 ? ( <div className="more-photos-preview">{otherPhotos.map((photo, index) => (<img key={index} src={URL.createObjectURL(photo)} alt={`Preview ${index + 1}`} />))}</div> ) : ( <><FaPlus size={30} /><p>Add More Photos</p></> )}
                        <input type="file" multiple onChange={(e) => setOtherPhotos(Array.from(e.target.files))} accept="image/*" />
                    </div>
                </div>

                {/* RIGHT COLUMN: Form Fields */}
                <div className="right-column-fields">
                    {/* ... baki sarva input fields adhi sarkhech theva ... */}
                    <div className="form-group">
                        <label className="input-label" htmlFor="mess-name">Mess Name</label>
                        <input id="mess-name" type="text" placeholder="e.g., tiffin service" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="input-label" htmlFor="location-search">Location Address</label>
                        <Autocomplete onLoad={(ref) => (searchBoxRef.current = ref)} onPlaceChanged={handlePlaceSelect}>
                            <input id="location-search" type="text" placeholder="Search for address" value={address} onChange={(e) => setAddress(e.target.value)} required />
                        </Autocomplete>
                    </div>
                    <div className="form-group">
                        <label className="input-label" htmlFor="price">Price per month (₹)</label>
                        <input id="price" type="number" placeholder="e.g., 3000" value={price_per_month} onChange={e => setPricePerMonth(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label className="input-label">Facilities / Mess Type:</label>
                        <div className="mess-type-select-grid">
                            {MESS_TYPE_OPTIONS.map(opt => (
                                <div key={opt.key} className={`facility-option ${selectedMessType === opt.key ? 'selected' : ''}`} onClick={() => handleMessTypeSelect(opt.key)}>
                                    <div className="facility-icon-wrapper">{opt.icon({ size: 24 })}</div>
                                    <p>{opt.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="menu-textarea-group">
                        {(selectedMessType === 'veg' || selectedMessType === 'both') && (
                            <div className="form-group"><label className="input-label">Veg Menu:</label><textarea placeholder="Enter Veg menu items..." value={vegMenu} onChange={e => setVegMenu(e.target.value)} rows="4" /></div>
                        )}
                        {(selectedMessType === 'non-veg' || selectedMessType === 'both') && (
                            <div className="form-group"><label className="input-label">Non-Veg Menu:</label><textarea placeholder="Enter Non-Veg menu items..." value={nonVegMenu} onChange={e => setNonVegMenu(e.target.value)} rows="4" /></div>
                        )}
                    </div>
                    <div className="form-group description-group">
                        <label className="input-label">Add Description:</label>
                        <textarea placeholder="Provide a detailed description..." value={description} onChange={e => setDescription(e.target.value)} rows="5" />
                    </div>
                    <div className="form-actions-row">
                        <button type="submit" className="btn-action create-btn" disabled={isLoading}>{isLoading ? 'Submitting...' : 'Create Mess'}</button>
                        <button type="button" className="btn-action cancel-btn" onClick={() => navigate('/dashboard')}>Cancel</button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CreateMessForm;