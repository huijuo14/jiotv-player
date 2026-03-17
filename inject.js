// Jio TV Player - TV Remote Control Support
(function() {
    'use strict';
    
    console.log('Jio TV Player Module Loaded');
    
    // Add focus styles
    const style = document.createElement('style');
    style.textContent = `
        .tizen-focus {
            outline: 4px solid #9f87ff !important;
            outline-offset: 4px !important;
            box-shadow: 0 0 20px rgba(159, 135, 255, 0.6) !important;
            transform: scale(1.05) !important;
            transition: all 0.2s ease !important;
            z-index: 1000 !important;
        }
        
        button:focus, a:focus, input:focus, select:focus {
            outline: 3px solid #9f87ff !important;
            outline-offset: 3px !important;
        }
        
        /* Video player container */
        video {
            outline: none !important;
        }
        
        video.tizen-focus {
            outline: 4px solid #9f87ff !important;
        }
        
        /* Control bar focus */
        .video-js .vjs-control:focus {
            outline: 3px solid #9f87ff !important;
        }
        
        /* Add back button hint */
        .tv-back-hint {
            position: fixed;
            top: 20px;
            left: 20px;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 9999;
            opacity: 0.8;
            pointer-events: none;
        }
        
        .tv-controls-hint {
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 9999;
            opacity: 0.8;
            pointer-events: none;
            text-align: center;
        }
    `;
    document.head.appendChild(style);
    
    // Add UI hints
    const backHint = document.createElement('div');
    backHint.className = 'tv-back-hint';
    backHint.innerHTML = 'Press BACK to return to channels';
    document.body.appendChild(backHint);
    
    const controlsHint = document.createElement('div');
    controlsHint.className = 'tv-controls-hint';
    controlsHint.innerHTML = '▶ Play/Pause | ⏹ Stop | Back: Return';
    document.body.appendChild(controlsHint);
    
    // Focus management
    let currentFocus = null;
    let focusableElements = [];
    let videoElement = null;
    
    function updateFocusableElements() {
        focusableElements = Array.from(document.querySelectorAll(
            'button, a, input, select, video'
        )).filter(el => {
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        });
    }
    
    function setFocus(element) {
        if (currentFocus) {
            currentFocus.classList.remove('tizen-focus');
        }
        
        currentFocus = element;
        if (element) {
            element.classList.add('tizen-focus');
            
            // Don't scroll video elements
            if (element.tagName !== 'VIDEO') {
                element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
            }
            
            playSound('focus');
        }
    }
    
    function playSound(type) {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            if (type === 'focus') {
                oscillator.frequency.value = 800;
                gainNode.gain.value = 0.1;
            } else if (type === 'click') {
                oscillator.frequency.value = 1000;
                gainNode.gain.value = 0.15;
            }
            
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.05);
        } catch (e) {
            // Audio not supported
        }
    }
    
    function findVideoElement() {
        // Try to find video element in common players
        videoElement = document.querySelector('video');
        
        if (!videoElement) {
            // Try Video.js
            const videoJs = document.querySelector('.video-js video');
            if (videoJs) videoElement = videoJs;
            
            // Try other video containers
            const videoContainers = document.querySelectorAll('[class*="video"], [id*="video"], [class*="player"], [id*="player"]');
            videoContainers.forEach(container => {
                const video = container.querySelector('video');
                if (video && !videoElement) videoElement = video;
            });
        }
        
        return videoElement;
    }
    
    function togglePlayPause() {
        if (!videoElement) videoElement = findVideoElement();
        
        if (videoElement) {
            if (videoElement.paused) {
                videoElement.play();
                console.log('Playing video');
            } else {
                videoElement.pause();
                console.log('Pausing video');
            }
        } else {
            console.log('No video element found');
            // Try to find and click play button
            const playBtn = document.querySelector('button[title*="Play"], button[aria-label*="Play"], .vjs-play-control');
            if (playBtn) playBtn.click();
        }
    }
    
    function stopVideo() {
        if (!videoElement) videoElement = findVideoElement();
        
        if (videoElement) {
            videoElement.pause();
            videoElement.currentTime = 0;
            console.log('Stopped video');
        }
        
        // Navigate back to channel list
        console.log('Returning to channel list');
        window.location.href = 'https://allinonereborn-jtv.pages.dev';
    }
    
    function handleKeyDown(e) {
        const key = e.key;
        
        console.log('Key pressed:', key);
        
        if (key === 'Back') {
            e.preventDefault();
            // Return to channel list
            window.location.href = 'https://allinonereborn-jtv.pages.dev';
        } else if (key === 'MediaPlayPause' || key === 'Enter') {
            e.preventDefault();
            togglePlayPause();
        } else if (key === 'MediaStop') {
            e.preventDefault();
            stopVideo();
        } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
            e.preventDefault();
            navigate(key);
        }
    }
    
    function navigate(direction) {
        updateFocusableElements();
        
        if (focusableElements.length === 0) return;
        
        const currentIndex = focusableElements.indexOf(currentFocus);
        const currentRect = currentFocus ? currentFocus.getBoundingClientRect() : { x: 0, y: 0, width: 0, height: 0 };
        const threshold = 100;
        
        if (direction === 'ArrowUp') {
            const aboveElements = focusableElements.filter(el => {
                const rect = el.getBoundingClientRect();
                return rect.top < currentRect.top - threshold && Math.abs(rect.left - currentRect.left) < 200;
            });
            
            if (aboveElements.length > 0) {
                const closest = aboveElements.reduce((a, b) => {
                    const distA = Math.abs(a.getBoundingClientRect().top - currentRect.top);
                    const distB = Math.abs(b.getBoundingClientRect().top - currentRect.top);
                    return distA < distB ? a : b;
                });
                setFocus(closest);
            }
        } else if (direction === 'ArrowDown') {
            const belowElements = focusableElements.filter(el => {
                const rect = el.getBoundingClientRect();
                return rect.top > currentRect.top + threshold && Math.abs(rect.left - currentRect.left) < 200;
            });
            
            if (belowElements.length > 0) {
                const closest = belowElements.reduce((a, b) => {
                    const distA = Math.abs(a.getBoundingClientRect().top - currentRect.top);
                    const distB = Math.abs(b.getBoundingClientRect().top - currentRect.top);
                    return distA < distB ? a : b;
                });
                setFocus(closest);
            }
        } else if (direction === 'ArrowLeft') {
            const leftElements = focusableElements.filter(el => {
                const rect = el.getBoundingClientRect();
                return rect.left < currentRect.left - threshold && Math.abs(rect.top - currentRect.top) < 100;
            });
            
            if (leftElements.length > 0) {
                const closest = leftElements.reduce((a, b) => {
                    const distA = Math.abs(a.getBoundingClientRect().left - currentRect.left);
                    const distB = Math.abs(b.getBoundingClientRect().left - currentRect.left);
                    return distA < distB ? a : b;
                });
                setFocus(closest);
            }
        } else if (direction === 'ArrowRight') {
            const rightElements = focusableElements.filter(el => {
                const rect = el.getBoundingClientRect();
                return rect.left > currentRect.left + threshold && Math.abs(rect.top - currentRect.top) < 100;
            });
            
            if (rightElements.length > 0) {
                const closest = rightElements.reduce((a, b) => {
                    const distA = Math.abs(a.getBoundingClientRect().left - currentRect.left);
                    const distB = Math.abs(b.getBoundingClientRect().left - currentRect.left);
                    return distA < distB ? a : b;
                });
                setFocus(closest);
            }
        }
    }
    
    function init() {
        console.log('Initializing Jio TV Player Module');
        
        // Register keydown event
        document.addEventListener('keydown', handleKeyDown);
        
        // Wait for video to load
        setTimeout(() => {
            videoElement = findVideoElement();
            if (videoElement) {
                console.log('Video element found:', videoElement);
                updateFocusableElements();
                
                // Auto-hide hints after 5 seconds
                setTimeout(() => {
                    backHint.style.display = 'none';
                    controlsHint.style.display = 'none';
                }, 5000);
            } else {
                console.log('Waiting for video element...');
                // Retry after delay
                setTimeout(init, 2000);
            }
        }, 1000);
        
        // Update focusable elements periodically
        setInterval(updateFocusableElements, 2000);
        
        console.log('Jio TV Player Module initialized successfully');
    }
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();