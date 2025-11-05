import React from 'react';
import './FilterControls.css'; // Apan ya file madhe navin styles add karu

const FilterControls = ({ filters, setFilters }) => {

    // General handler for text inputs, numbers, and radio buttons
    const handleInputChange = (e) => {
        const { name, value, type } = e.target;
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: type === 'number' ? Number(value) : value
        }));
    };

    // Handler for checkbox groups (e.g., Room Type, Facilities)
    const handleCheckboxGroupChange = (e) => {
        const { name, value, checked } = e.target;
        setFilters(prevFilters => {
            const currentValues = prevFilters[name] || [];
            const newValues = checked
                ? [...currentValues, value]
                : currentValues.filter(item => item !== value);
            return { ...prevFilters, [name]: newValues };
        });
    };

    // Handler for a single checkbox (e.g., Kitchen)
    const handleSingleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: checked
        }));
    };


    return (
        <div className="filter-controls-wrapper">
            {/* Search and Sort (Top Row) */}
            <div className="filter-row">
                <div className="filter-group flex-grow-3">
                    <label htmlFor="searchQuery">Search by Name</label>
                    <input type="text" id="searchQuery" name="searchQuery" placeholder="e.g., 'Spacious room'" value={filters.searchQuery} onChange={handleInputChange} />
                </div>
                <div className="filter-group flex-grow-1">
                    <label htmlFor="sortBy">Sort By</label>
                    <select id="sortBy" name="sortBy" value={filters.sortBy} onChange={handleInputChange} className="form-select">
                        <option value="newest_first">Newest First</option>
                        <option value="price_low_high">Price: Low to High</option>
                        <option value="price_high_low">Price: High to Low</option>
                    </select>
                </div>
            </div>

            {/* Price Range and Gender (Second Row) */}
            <div className="filter-row">
                <div className="filter-group">
                    <label>Price Range (₹)</label>
                    <div className="price-inputs">
                        <input type="number" name="minPrice" placeholder="Min" value={filters.minPrice} onChange={handleInputChange} />
                        <span>-</span>
                        <input type="number" name="maxPrice" placeholder="Max" value={filters.maxPrice} onChange={handleInputChange} />
                    </div>
                </div>
                <div className="filter-group">
                    <label>Gender</label>
                    <div className="radio-group-inline">
                        <label><input type="radio" name="gender" value="any" checked={filters.gender === 'any'} onChange={handleInputChange} /> Any</label>
                        <label><input type="radio" name="gender" value="boys" checked={filters.gender === 'boys'} onChange={handleInputChange} /> Boys</label>
                        <label><input type="radio" name="gender" value="girls" checked={filters.gender === 'girls'} onChange={handleInputChange} /> Girls</label>
                    </div>
                </div>
            </div>

            <div className="filter-group">
                <label>Light Bill</label>
                <div className="radio-group-inline">
                    <label><input type="radio" name="lightBillIncluded" value="any" checked={filters.lightBillIncluded === 'any'} onChange={handleInputChange} /> Any</label>
                    <label><input type="radio" name="lightBillIncluded" value="yes" checked={filters.lightBillIncluded === 'yes'} onChange={handleInputChange} /> Included</label>
                </div>
            </div>

            {/* Room Type, Bathroom, and other checkboxes (Third Row) */}
            <div className="filter-row">
                <div className="filter-group">
                    <label>Room Type</label>
                    <div className="checkbox-group-inline">
                        <label><input type="checkbox" name="roomType" value="single" checked={filters.roomType.includes('single')} onChange={handleCheckboxGroupChange} /> Single</label>
                        <label><input type="checkbox" name="roomType" value="double" checked={filters.roomType.includes('double')} onChange={handleCheckboxGroupChange} /> Double</label>
                        <label><input type="checkbox" name="roomType" value="triple" checked={filters.roomType.includes('triple')} onChange={handleCheckboxGroupChange} /> Triple</label>
                    </div>
                </div>
                <div className="filter-group">
                    <label>Bathroom</label>
                    <div className="radio-group-inline">
                        <label><input type="radio" name="bathroom" value="any" checked={filters.bathroom === 'any'} onChange={handleInputChange} /> Any</label>
                        <label><input type="radio" name="bathroom" value="attached" checked={filters.bathroom === 'attached'} onChange={handleInputChange} /> Attached</label>
                        <label><input type="radio" name="bathroom" value="shared" checked={filters.bathroom === 'shared'} onChange={handleInputChange} /> Shared</label>
                    </div>
                </div>
                <div className="filter-group">
                    <label>Other</label>
                    <div className="checkbox-group-inline">
                        <label><input type="checkbox" name="kitchen" checked={filters.kitchen} onChange={handleSingleCheckboxChange} /> Kitchen</label>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FilterControls;