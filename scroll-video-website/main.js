gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("hero-canvas");
const context = canvas.getContext("2d");
const video = document.getElementById("scroll-video");

// Resize canvas to fit window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (video.readyState >= 2) {
        drawFrame();
    }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // initial call

// Draw video frame mimicking object-fit: cover
function drawFrame() {
    if (!video.videoWidth || !video.videoHeight) return;

    const hRatio = canvas.width / video.videoWidth;
    const vRatio = canvas.height / video.videoHeight;
    const ratio  = Math.max(hRatio, vRatio);
    const centerShift_x = (canvas.width - video.videoWidth * ratio) / 2;
    const centerShift_y = (canvas.height - video.videoHeight * ratio) / 2;
    
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight, centerShift_x, centerShift_y, video.videoWidth * ratio, video.videoHeight * ratio);
}

// When video metadata loads, set up GSAP
video.addEventListener("loadedmetadata", () => {
    // Draw initial frame
    video.currentTime = 0;
    
    video.addEventListener('seeked', function onInitialSeek() {
        drawFrame();
        video.removeEventListener('seeked', onInitialSeek);
    });

    // Map scroll progress to video time
    ScrollTrigger.create({
        trigger: ".content-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5, // 0.5 seconds of smoothing
        onUpdate: (self) => {
            // Update video time
            let targetTime = video.duration * self.progress;
            
            // To prevent video from stalling, only set it if it's a new time
            if (Math.abs(video.currentTime - targetTime) > 0.01) {
                video.currentTime = targetTime;
            }
        }
    });

    // Redraw frame constantly during scroll using requestAnimationFrame
    // Since video seeking takes time, we poll for the latest frame
    function loop() {
        drawFrame();
        requestAnimationFrame(loop);
    }
    loop();

    // Animate text sections
    const steps = gsap.utils.toArray(".step");
    steps.forEach((step, i) => {
        gsap.to(step.querySelector(".text-block"), {
            scrollTrigger: {
                trigger: step,
                start: "top 60%",
                end: "bottom 40%",
                toggleActions: "play reverse play reverse",
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out"
        });
    });
});
