import React from 'react';
import './FilterControls.css';

const FilterControls = ({ filters, setFilters, facilities }) => {
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFilters({ ...filters, [name]: value });
    };

    const handleFacilityChange = (e) => {
        const { name, checked } = e.target;
        const newFacilities = checked
            ? [...filters.facilities, name]
            : filters.facilities.filter((facility) => facility !== name);
        setFilters({ ...filters, facilities: newFacilities });
    };

    return (
        <div className="filter-controls">
            <div className="filter-group">
                <label htmlFor="search">Search by Name:</label>
                <input
                    type="text"
                    id="search"
                    name="searchQuery"
                    placeholder="e.g., 'Spacious room'"
                    value={filters.searchQuery}
                    onChange={handleInputChange}
                />
            </div>
            <div className="filter-group">
                <label htmlFor="price-slider">Max Price: ₹{filters.maxPrice}</label>
                <input
                    type="range"
                    id="price-slider"
                    name="maxPrice"
                    min="500"
                    max="20000"
                    step="500"
                    value={filters.maxPrice}
                    onChange={handleInputChange}
                />
            </div>
            <div className="filter-group">
                <label>Facilities:</label>
                <div className="facilities-grid">
                    {facilities.map((facility) => (
                        <div key={facility.key} className="facility-checkbox">
                            <input
                                type="checkbox"
                                id={facility.key}
                                name={facility.key}
                                checked={filters.facilities.includes(facility.key)}
                                onChange={handleFacilityChange}
                            />
                            <label htmlFor={facility.key}>{facility.name}</label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FilterControls;