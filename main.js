import './style.css';

// Force manual scroll restoration to always start at the top on reload
if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
}
window.scrollTo(0, 0);

const canvas = document.getElementById('scroll-canvas');
const context = canvas.getContext('2d');

const frameCount = 240;
const currentFrame = index => (
  `/frames/frame_${(index + 1).toString().padStart(4, '0')}.webp?v=2`
);

const images = [];
let imagesLoaded = 0;

// Render dimensions for the canvas
let renderWidth = 1920;
let renderHeight = 1080;
canvas.width = renderWidth;
canvas.height = renderHeight;

// Preload the first image immediately to paint the initial state
const initialImg = new Image();
initialImg.src = currentFrame(0);
initialImg.onload = () => {
    // Calculate aspect ratio dynamically based on the image
    renderWidth = 1920;
    renderHeight = (initialImg.height / initialImg.width) * 1920;
    canvas.width = renderWidth;
    canvas.height = renderHeight;
    
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(initialImg, 0, 0, renderWidth, renderHeight);
};

// Preload the rest of the images
for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
    img.onload = () => {
        imagesLoaded++;
    };
}

const heroHeading = document.getElementById('hero-heading');

let targetScrollTop = 0;
let currentScrollTop = 0;

window.addEventListener('scroll', () => {
    targetScrollTop = document.documentElement.scrollTop;
});

function renderLoop() {
    // Apply Linear Interpolation (LERP) for buttery smooth scrolling
    // A factor of 0.08 gives a very smooth, high-end Apple-style delay
    currentScrollTop += (targetScrollTop - currentScrollTop) * 0.08;
    
    // Total scrollable height for pure animation = scroll-container height - viewport height
    const scrollContainer = document.querySelector('.scroll-container');
    if (scrollContainer) {
        const maxScrollTop = scrollContainer.offsetHeight - window.innerHeight;
        
        // Scroll fraction between 0 and 1
        const scrollFraction = Math.max(0, Math.min(1, currentScrollTop / maxScrollTop));
        
        // Determine which frame to show
        const frameIndex = Math.min(
            frameCount - 1,
            Math.floor(scrollFraction * (frameCount - 1))
        );
        
        updateImage(frameIndex);
    }

    if (heroHeading) {
        // Fade out smoothly based on exact scroll position (fades out fully after scrolling 40% of the screen height)
        const fadeOutPoint = window.innerHeight * 0.4;
        const opacity = Math.max(0, 1 - (currentScrollTop / fadeOutPoint));
        heroHeading.style.opacity = opacity.toString();
        // Remove the CSS transition since we are driving opacity via JS every frame
        heroHeading.style.transition = 'none'; 
    }

    requestAnimationFrame(renderLoop);
}

// Start the smooth animation loop
requestAnimationFrame(renderLoop);

function updateImage(index) {
    if (images[index] && images[index].complete) {
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        context.drawImage(images[index], 0, 0, renderWidth, renderHeight);
    }
}

// Fade-in animation logic using Intersection Observer
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.3 // Trigger when 30% of the element is visible
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        } else {
            // Remove visible class when it leaves screen to re-animate on scroll back
            entry.target.classList.remove('visible');
        }
    });
}, observerOptions);

document.querySelectorAll('.fade-in-up').forEach((element) => {
    observer.observe(element);
});
