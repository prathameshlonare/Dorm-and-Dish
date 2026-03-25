import React from 'react';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';

const FilterControls = ({ filters, setFilters }) => {

    const handleInputChange = (name, value) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: value
        }));
    };

    const handleShadcnCheckboxChange = (name, checked) => {
        setFilters(prevFilters => ({
            ...prevFilters,
            [name]: checked
        }));
    };

    const handleShadcnCheckboxGroupChange = (name, value, checked) => {
        setFilters(prevFilters => {
            const currentValues = prevFilters[name] || [];
            const newValues = checked
                ? [...currentValues, value]
                : currentValues.filter(item => item !== value);
            return { ...prevFilters, [name]: newValues };
        });
    };

    return (
        <div className="space-y-4">
            {/* Search and Sort (Top Row) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="searchQuery">Search by Name</Label>
                    <Input
                        id="searchQuery"
                        placeholder="e.g., 'Spacious room'"
                        value={filters.searchQuery}
                        onChange={(e) => handleInputChange('searchQuery', e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label>Sort By</Label>
                    <Select
                        value={filters.sortBy}
                        onValueChange={(val) => handleInputChange('sortBy', val)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest_first">Newest First</SelectItem>
                            <SelectItem value="price_low_high">Price: Low to High</SelectItem>
                            <SelectItem value="price_high_low">Price: High to Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Price Range and Gender (Second Row) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Price Range (₹)</Label>
                    <div className="flex gap-2 items-center">
                        <Input
                            type="number"
                            placeholder="Min"
                            value={filters.minPrice}
                            onChange={(e) => handleInputChange('minPrice', Number(e.target.value))}
                        />
                        <span className="text-muted-foreground">-</span>
                        <Input
                            type="number"
                            placeholder="Max"
                            value={filters.maxPrice}
                            onChange={(e) => handleInputChange('maxPrice', Number(e.target.value))}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Gender</Label>
                    <RadioGroup
                        value={filters.gender}
                        onValueChange={(val) => handleInputChange('gender', val)}
                        className="flex gap-4"
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="any" id="gender-any" />
                            <Label htmlFor="gender-any" className="font-normal cursor-pointer">Any</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="boys" id="gender-boys" />
                            <Label htmlFor="gender-boys" className="font-normal cursor-pointer">Boys</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="girls" id="gender-girls" />
                            <Label htmlFor="gender-girls" className="font-normal cursor-pointer">Girls</Label>
                        </div>
                    </RadioGroup>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Light Bill</Label>
                <RadioGroup
                    value={filters.lightBillIncluded}
                    onValueChange={(val) => handleInputChange('lightBillIncluded', val)}
                    className="flex gap-4"
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="any" id="light-any" />
                        <Label htmlFor="light-any" className="font-normal cursor-pointer">Any</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="light-yes" />
                        <Label htmlFor="light-yes" className="font-normal cursor-pointer">Included</Label>
                    </div>
                </RadioGroup>
            </div>

            {/* Room Type, Bathroom, and other checkboxes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                    <Label>Room Type</Label>
                    <div className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox id="single" checked={filters.roomType.includes('single')} onCheckedChange={(checked) => handleShadcnCheckboxGroupChange('roomType', 'single', checked)} />
                            <Label htmlFor="single" className="font-normal cursor-pointer">Single</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox id="double" checked={filters.roomType.includes('double')} onCheckedChange={(checked) => handleShadcnCheckboxGroupChange('roomType', 'double', checked)} />
                            <Label htmlFor="double" className="font-normal cursor-pointer">Double</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox id="triple" checked={filters.roomType.includes('triple')} onCheckedChange={(checked) => handleShadcnCheckboxGroupChange('roomType', 'triple', checked)} />
                            <Label htmlFor="triple" className="font-normal cursor-pointer">Triple</Label>
                        </div>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Bathroom</Label>
                    <RadioGroup
                        value={filters.bathroom}
                        onValueChange={(val) => handleInputChange('bathroom', val)}
                        className="flex gap-4"
                    >
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="any" id="bath-any" />
                            <Label htmlFor="bath-any" className="font-normal cursor-pointer">Any</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="attached" id="bath-attached" />
                            <Label htmlFor="bath-attached" className="font-normal cursor-pointer">Attached</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="shared" id="bath-shared" />
                            <Label htmlFor="bath-shared" className="font-normal cursor-pointer">Shared</Label>
                        </div>
                    </RadioGroup>
                </div>
                <div className="space-y-2">
                    <Label>Other</Label>
                    <div className="flex items-center space-x-2">
                        <Checkbox id="kitchen" checked={filters.kitchen} onCheckedChange={(checked) => handleShadcnCheckboxChange('kitchen', checked)} />
                        <Label htmlFor="kitchen" className="font-normal cursor-pointer">Kitchen</Label>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FilterControls;
