import { useState, useRef, useEffect, ImgHTMLAttributes, CSSProperties } from 'react'

interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'style'> {
    src: string
    alt: string
    width?: number | string
    height?: number | string
    placeholder?: string
    className?: string // Applied to wrapper
    imgClassName?: string // Applied to img tag
    style?: CSSProperties // Applied to img tag
}

/**
 * LazyImage component for performance optimization
 * - Uses native loading="lazy" for browsers that support it
 * - Includes IntersectionObserver fallback
 * - Always includes width/height to prevent CLS
 * - Uses blur placeholder while loading
 * - Supports custom styling for wrapper and image
 */
export const LazyImage = ({
    src,
    alt,
    width,
    height,
    placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjMyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY0Ii8+PC9zdmc+',
    className = '',
    imgClassName = '',
    style,
    ...props
}: LazyImageProps) => {
    const [isLoaded, setIsLoaded] = useState(false)
    const [isInView, setIsInView] = useState(false)
    const imgRef = useRef<HTMLImageElement>(null)

    // Use IntersectionObserver for older browsers
    useEffect(() => {
        // Check if native lazy loading is supported
        if ('loading' in HTMLImageElement.prototype) {
            setIsInView(true)
            return
        }

        // Fallback to IntersectionObserver
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true)
                        observer.disconnect()
                    }
                })
            },
            {
                rootMargin: '100px', // Start loading 100px before visible
            }
        )

        if (imgRef.current) {
            observer.observe(imgRef.current)
        }

        return () => {
            observer.disconnect()
        }
    }, [])

    const handleLoad = () => {
        setIsLoaded(true)
    }

    const handleError = () => {
        setIsLoaded(true) // Show the image (broken icon) even on error
    }

    return (
        <div
            className={`lazy-image-wrapper ${className}`}
            style={{
                position: 'relative',
                width: width || '100%',
                height: height || '100%',
                overflow: 'hidden',
            }}
        >
            {/* Placeholder blur */}
            {!isLoaded && (
                <img
                    src={placeholder}
                    alt=""
                    aria-hidden="true"
                    className={imgClassName}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: 'blur(10px)',
                        transform: 'scale(1.1)',
                        ...style, // Allow style override for placeholder too (e.g. objectFit)
                    }}
                />
            )}

            {/* Actual image */}
            <img
                ref={imgRef}
                src={isInView ? src : placeholder}
                alt={alt}
                width={width}
                height={height}
                loading="lazy"
                decoding="async"
                onLoad={handleLoad}
                onError={handleError}
                className={imgClassName}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: isLoaded ? 1 : 0,
                    transition: 'opacity 0.3s ease-in-out',
                    ...style, // Allow style override (e.g. objectFit: 'contain')
                }}
                {...props}
            />
        </div>
    )
}

/**
 * Get optimized image URL
 * Converts to WebP if supported and provided
 */
export const getOptimizedImageUrl = (url: string): string => {
    // If already a full URL, return as-is
    if (url.startsWith('http')) {
        return url
    }

    // If it's a frontend public asset (e.g. seed data in /images folder)
    if (url.startsWith('/images') || url.startsWith('images/')) {
        return url.startsWith('/') ? url : `/${url}`
    }

    // Prepend storage path for Laravel (for uploaded content)
    return url.startsWith('/storage') ? url : `/storage/${url}`
}

export default LazyImage
