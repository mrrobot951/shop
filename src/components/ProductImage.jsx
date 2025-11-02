import React, { useState } from 'react';

export default function ProductImage({ src, alt, style, fallbackSrc = "https://picsum.photos/150/150?random=999" }) {
  const [imgSrc, setImgSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(fallbackSrc);
    }
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      style={style}
      onError={handleError}
      loading="lazy"
    />
  );
}
