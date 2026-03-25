import React, { useState } from 'react';

const ImageGallery = ({ coverPhoto, otherPhotos }) => {
    const [mainImage, setMainImage] = useState(coverPhoto);
    const allImages = [coverPhoto, ...otherPhotos];

    return (
        <div className="space-y-4">
            <div className="w-full aspect-video rounded-xl overflow-hidden bg-gray-100">
                <img src={mainImage} alt="Main listing" className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
                {allImages.map((image, index) => (
                    <div
                        key={index}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                            image === mainImage
                                ? 'border-primary ring-2 ring-primary/20'
                                : 'border-transparent hover:border-gray-300'
                        }`}
                        onClick={() => setMainImage(image)}
                    >
                        <img src={image} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ImageGallery;
