import React, { useState } from 'react';
import './ImageGallery.css';

const ImageGallery = ({ coverPhoto, otherPhotos }) => {
    const [mainImage, setMainImage] = useState(coverPhoto);

    const allImages = [coverPhoto, ...otherPhotos];

    return (
        <div className="image-gallery">
            <div className="main-image">
                <img src={mainImage} alt="Main listing" />
            </div>
            <div className="thumbnail-strip">
                {allImages.map((image, index) => (
                    <div
                        key={index}
                        className={`thumbnail ${image === mainImage ? 'active' : ''}`}
                        onClick={() => setMainImage(image)}
                    >
                        <img src={image} alt={`Thumbnail ${index + 1}`} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ImageGallery;