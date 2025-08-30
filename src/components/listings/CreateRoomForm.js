import React, { useState } from 'react';
import { createRoom } from '../../api/listingService';
import './CreateForm.css'; // Common form CSS

const CreateRoomForm = () => {
    const [title, setTitle] = useState('');
    const [rent, setRent] = useState('');
    const [facilities, setFacilities] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            const roomData = {
                title,
                rent: Number(rent),
                facilities: facilities.split(',').map(f => f.trim()),
                // Sadhyasathi location hardcode karu, nantr map integration karu shakto
                location: { lat: 18.52, long: 73.85 } 
            };
            
            // API call kara
            const response = await createRoom(roomData);

            // CORRECT LOGIC TO CHECK SUCCESS:
            // Jar 'response' object ahe aani tyat 'roomId' ahe, tar to success ahe.
            if (response && response.roomId) {
                setMessage('Room created successfully!');
                // Form clear kara
                setTitle('');
                setRent('');
                setFacilities('');
            } else {
                // Jar response madhe kahi problem asel
                setMessage(response.message || 'Failed to create room. Please try again.');
            }

        } catch (error) {
            // Jar API call fail zala (e.g., network error)
            console.error("Error in handleSubmit:", error);
            setMessage('Failed to create room. An error occurred.');
        }
    };

    return (
        <div className="create-form-card">
            <h3>Create a New Room Listing</h3>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Title (e.g., 'Single Room near FC College')" value={title} onChange={e => setTitle(e.target.value)} required />
                <input type="number" placeholder="Rent per month" value={rent} onChange={e => setRent(e.target.value)} required />
                <input type="text" placeholder="Facilities (comma separated, e.g., Wi-Fi, AC)" value={facilities} onChange={e => setFacilities(e.target.value)} required />
                <button type="submit" className="btn-primary">Create Room</button>
            </form>
            {message && <p>{message}</p>}
        </div>
    );
};

export default CreateRoomForm;
