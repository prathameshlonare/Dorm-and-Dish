import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createMess } from '../../api/listingService';
import toast from 'react-hot-toast';
import './CreateForm.css';
import { useLoadScript, Autocomplete } from '@react-google-maps/api';
// Icons for Veg/Non-Veg. FaUtensils can represent 'Both'.
import { FaLeaf, FaDrumstickBite, FaUtensils, FaPlus } from 'react-icons/fa';

const libraries = ['places'];

const MESS_TYPE_OPTIONS = [
    { key: 'veg', name: 'Veg', icon: FaLeaf },
    { key: 'non-veg', name: 'Non-Veg', icon: FaDrumstickBite },
    { key: 'both', name: 'Both', icon: FaUtensils } // <<< Using a more neutral 'Utensils' icon for Both
];

const CreateMessForm = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [pricePerMonth, setPricePerMonth] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");

    // Mess Type (Veg/Non-Veg) selection
    const [selectedMessType, setSelectedMessType] = useState('veg');
    const [vegMenu, setVegMenu] = useState('');
    const [nonVegMenu, setNonVegMenu] = useState('');

    // Image Upload states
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

    // <<< ADDED: Handler function for Mess Type selection >>>
    const handleMessTypeSelect = (key) => {
        setSelectedMessType(key);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!location || !coverPhoto) {
            toast.error('Please select a location and a cover photo.');
            return;
        }
        setIsLoading(true);

        try {
            const formData = new FormData();

            // Append form data
            formData.append('name', title);
            formData.append('price_per_month', Number(pricePerMonth));
            formData.append('description', description);
            formData.append('address', address);
            formData.append('mess_type', selectedMessType);

            // Append menu details
            const menuData = {
                veg: vegMenu,
                nonVeg: (selectedMessType === 'non-veg' || selectedMessType === 'both') ? nonVegMenu : ''
            };
            formData.append('menu', JSON.stringify(menuData));
            formData.append('location', JSON.stringify({ lat: location.lat, long: location.lng }));

            // <<< CORRECTED: Appending files to FormData >>>
            formData.append('coverPhoto', coverPhoto);
            otherPhotos.forEach(photo => {
                formData.append('otherPhotos', photo);
            });

            await createMess(formData);

            toast.success('Your listing has been submitted for approval.');
            
            // <<< CORRECTED: Clearing all form states >>>
            setTitle('');
            setPricePerMonth('');
            setDescription('');
            setAddress('');
            setLocation(null);
            setSelectedMessType('veg');
            setVegMenu('');
            setNonVegMenu('');
            setCoverPhoto(null);
            setOtherPhotos([]);
            // You might need to clear the file input fields visually as well, which is a bit more complex
            
        } catch (error) {
            toast.error('Failed to create mess listing. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (loadError) return "Error loading maps";
    if (!isLoaded) return "Loading Maps...";

    return (
        <div className="full-form-page">
            <form onSubmit={handleSubmit} className="create-room-grid">
                {/* LEFT COLUMN: Image Uploads */}
                <div className="left-column-media">
                    <div className="image-upload-card cover-photo-card">
                        {coverPhoto ? (
                            <img src={URL.createObjectURL(coverPhoto)} alt="Cover preview" className="image-preview" />
                        ) : (
                            <>
                                <FaPlus size={30} />
                                <p>Add Cover Photo</p>
                            </>
                        )}
                        <input type="file" onChange={(e) => setCoverPhoto(e.target.files[0])} accept="image/*" required />
                    </div>
                    <div className="image-upload-card more-photos-card">
                        {otherPhotos.length > 0 ? (
                            <div className="more-photos-preview">
                                {otherPhotos.map((photo, index) => (
                                    <img key={index} src={URL.createObjectURL(photo)} alt={`Preview ${index + 1}`} />
                                ))}
                            </div>
                        ) : (
                            <>
                                <FaPlus size={30} />
                                <p>Add More Photos</p>
                            </>
                        )}
                        <input type="file" multiple onChange={(e) => setOtherPhotos(Array.from(e.target.files))} accept="image/*" />
                    </div>
                </div>

                {/* RIGHT COLUMN: Form Fields */}
                <div className="right-column-fields">
                    {/* Mess Name */}
                    <div className="form-group">
                        <label className="input-label" htmlFor="mess-name">Mess Name</label>
                        <input
                            id="mess-name"
                            type="text"
                            placeholder="e.g., tiffin service"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    {/* Location */}
                    <div className="form-group">
                        <label className="input-label" htmlFor="location-search">Location Address</label>
                        <Autocomplete onLoad={(ref) => (searchBoxRef.current = ref)} onPlaceChanged={handlePlaceSelect}>
                            <input
                                id="location-search"
                                type="text"
                                placeholder="Search for address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                required
                            />
                        </Autocomplete>
                    </div>

                    {/* Price */}
                    <div className="form-group">
                        <label className="input-label" htmlFor="price">Price per month (₹)</label>
                        <input
                            id="price"
                            type="number"
                            placeholder="e.g., 3000"
                            value={pricePerMonth}
                            onChange={e => setPricePerMonth(e.target.value)}
                            required
                        />
                    </div>

                    {/* --- NEW: MESS TYPE & MENU SECTION --- */}
                    <div className="form-group">
                        <label className="input-label">Facilities / Mess Type:</label>
                        <div className="mess-type-select-grid">
                            {MESS_TYPE_OPTIONS.map(opt => (
                                <div
                                    key={opt.key}
                                    className={`facility-option ${selectedMessType === opt.key ? 'selected' : ''}`}
                                    onClick={() => handleMessTypeSelect(opt.key)}
                                >
                                    <div className="facility-icon-wrapper">{opt.icon({ size: 24 })}</div>
                                    <p>{opt.name}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Conditional Menu Textareas */}
                    <div className="menu-textarea-group">
                        {(selectedMessType === 'veg' || selectedMessType === 'both') && (
                            <div className="form-group">
                                <label className="input-label">Veg Menu:</label>
                                <textarea
                                    placeholder="Enter Veg menu items (e.g., Paneer Butter Masala, Dal Fry...)"
                                    value={vegMenu}
                                    onChange={e => setVegMenu(e.target.value)}
                                    rows="4"
                                />
                            </div>
                        )}
                        {(selectedMessType === 'non-veg' || selectedMessType === 'both') && (
                            <div className="form-group">
                                <label className="input-label">Non-Veg Menu:</label>
                                <textarea
                                    placeholder="Enter Non-Veg menu items (e.g., Butter Chicken, Egg Curry...)"
                                    value={nonVegMenu}
                                    onChange={e => setNonVegMenu(e.target.value)}
                                    rows="4"
                                />
                            </div>
                        )}
                    </div>

                    {/* Description Area */}
                    <div className="form-group description-group">
                        <label className="input-label">Add Description:</label>
                        <textarea
                            placeholder="Provide a detailed description of the mess service and menu..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows="5"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="form-actions-row">
                        <button type="submit" className="btn-action create-btn" disabled={isLoading}>
                            {isLoading ? 'Submitting...' : 'Create Mess'}
                        </button>
                        <button type="button" className="btn-action cancel-btn" onClick={() => navigate('/dashboard')}>Cancel</button>
                    </div>
                </div>
            </form>

        </div>
    );
};

export default CreateMessForm;