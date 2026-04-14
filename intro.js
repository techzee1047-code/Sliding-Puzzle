window.addEventListener('load', () => {
    const appIntro = document.getElementById('app-intro');
    const splash = document.getElementById('splash-screen');
    const container = document.querySelector('.container');

    // Show app icon for 1 second
    setTimeout(() => {
        appIntro.style.transition = 'opacity 0.5s ease';
        appIntro.style.opacity = 0;
        setTimeout(() => {
            appIntro.style.display = 'none';

            // Show splash for 1.5 seconds
            splash.style.display = 'flex';
            splash.style.opacity = 1;
            setTimeout(() => {
                splash.style.transition = 'opacity 0.5s ease';
                splash.style.opacity = 0;
                setTimeout(() => {
                    splash.style.display = 'none';
                    // Show game container
                    container.classList.add('show');
                }, 500); // fade out splash
            }, 1500); // splash duration
        }, 500); // fade out app icon
    }, 1000); // app icon duration
});