type Resolution = 'Low' | 'Medium' | 'High';

// Map UI resolution to the 'factor' which determines brick size.
// A higher factor means more bricks (higher resolution).
const getFactorForResolution = (resolution: Resolution): number => {
    switch (resolution) {
        case 'Low':
            return 30; // Fewer, larger bricks
        case 'Medium':
            return 50;
        case 'High':
            return 80; // More, smaller bricks
        default:
            return 50;
    }
};

// The function now takes an image URL instead of base64 data.
export const convertImageToLego = (
    imageUrl: string,
    resolution: Resolution
): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = imageUrl;

        img.onload = () => {
            try {
                const factor = getFactorForResolution(resolution);
                const width = img.width;
                const height = img.height;
                const brickSize = Math.max(1, Math.round(width / factor));
                
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }

                // 1. Create pixelated version
                ctx.imageSmoothingEnabled = false;
                // @ts-ignore
                ctx.webkitImageSmoothingEnabled = false;
                // @ts-ignore
                ctx.mozImageSmoothingEnabled = false;

                // Draw small, then scale up to pixelate
                ctx.drawImage(img, 0, 0, width / brickSize, height / brickSize);
                ctx.drawImage(canvas, 0, 0, width / brickSize, height / brickSize, 0, 0, width, height);
                
                const imageData = ctx.getImageData(0, 0, width, height).data;

                // 2. Redraw with bricks and studs
                ctx.clearRect(0, 0, width, height);

                for (let y = 0; y < height; y += brickSize) {
                    for (let x = 0; x < width; x += brickSize) {
                        // Get the color from the center of the pixelated block
                        const i = (Math.floor(y + brickSize / 2) * width + Math.floor(x + brickSize / 2)) * 4;
                        const r = imageData[i];
                        const g = imageData[i + 1];
                        const b = imageData[i + 2];
                        
                        // Skip transparent pixels
                        if (imageData[i+3] === 0) continue; 

                        // Draw the brick
                        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                        ctx.fillRect(x, y, brickSize, brickSize);

                        // Draw the stud (simple semi-transparent circle)
                        ctx.fillStyle = 'rgba(0,0,0,0.2)';
                        const studRadius = brickSize / 3;
                        ctx.beginPath();
                        ctx.arc(x + brickSize / 2, y + brickSize / 2, studRadius, 0, 2 * Math.PI);
                        ctx.fill();
                    }
                }
                resolve(canvas.toDataURL());
            } catch (e) {
                reject(e);
            }
        };

        img.onerror = () => {
            reject(new Error('Failed to load the image for processing.'));
        };
    });
};