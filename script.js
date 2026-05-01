/**
 * Professional Stopwatch Application Logic
 * Handles core timer functionality, laps management, and dynamic UI updates.
 * 
 * Developed using Vanilla JavaScript.
 * Ensures an accurate time calculation regardless of browser execution lags 
 * by utilizing the Date.now() timestamp method.
 */

// --- DOM Element References ---
// Grabbing essential elements to manipulate their state and content
const displayElement = document.getElementById('display');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsList = document.getElementById('lapsList');

// --- Global State Variables ---
let startTime = 0;           // Timestamp (ms) representing when the current run started
let elapsedTime = 0;         // Total accumulated time (ms) from previous paused sessions
let timerInterval = null;    // Reference ID for the setInterval loop
let isRunning = false;       // Boolean indicating if the stopwatch is currently active
let lapCount = 0;            // Counter to keep track of the number of recorded laps

// --- Core Logic Functions ---

/**
 * Formats a raw millisecond integer into a padded string: MM:SS:ms
 * 
 * @param {number} timeInMs - The total elapsed time in milliseconds.
 * @returns {string} The formatted time string (e.g., "02:14:05").
 */
function formatTime(timeInMs) {
    // We use a Date object built from milliseconds to easily extract minutes and seconds.
    // UTC methods are utilized to prevent timezone offsets from affecting the results.
    const date = new Date(timeInMs);
    
    // Pad values with '0' to ensure fixed 2-digit width
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');
    
    // Convert ms to hundredths of a second (0-99) to simulate classic stopwatch behavior
    const milliseconds = Math.floor(date.getUTCMilliseconds() / 10).toString().padStart(2, '0');

    return `${minutes}:${seconds}:${milliseconds}`;
}

/**
 * Updates the main digital display interface with the current calculated time.
 */
function updateDisplay() {
    // If running, we calculate time by adding the elapsed time to the difference between now and the start.
    // If paused, we just display the stored elapsed time.
    const currentTime = isRunning ? elapsedTime + (Date.now() - startTime) : elapsedTime;
    displayElement.textContent = formatTime(currentTime);
}

// --- Event Handlers ---

/**
 * Initiates the stopwatch countdown.
 */
function startTimer() {
    if (!isRunning) {
        isRunning = true;
        startTime = Date.now(); // Anchor the start time
        
        // Execute the UI update roughly every 10ms (100 FPS) to ensure smooth MS progression
        timerInterval = setInterval(updateDisplay, 10);
        
        // Manage button accessibility states
        startBtn.disabled = true;
        pauseBtn.disabled = false;
    }
}

/**
 * Halts the stopwatch and commits the time block to elapsed time.
 */
function pauseTimer() {
    if (isRunning) {
        isRunning = false;
        clearInterval(timerInterval); // Stop the constant UI updates
        
        // Accumulate the time passed in the current block to the total elapsed time
        elapsedTime += Date.now() - startTime;
        
        // Manage button accessibility states
        startBtn.disabled = false;
        pauseBtn.disabled = true;
    }
}

/**
 * Completely resets the stopwatch back to zero state, clearing laps.
 */
function resetTimer() {
    // Prevent intervals from running in background
    isRunning = false;
    clearInterval(timerInterval);
    
    // Reset core states back to zero
    elapsedTime = 0;
    startTime = 0;
    lapCount = 0;
    
    // Reset UI to default zero state
    updateDisplay();
    lapsList.innerHTML = ''; // Wipes the recorded laps array from DOM
    
    // Ensure both Start and Pause are interactive again
    startBtn.disabled = false;
    pauseBtn.disabled = false;
}

/**
 * Records the current precise time point and appends it to the DOM list.
 */
function recordLap() {
    // Edge case handling: Do not record a lap if timer has never been started.
    if (!isRunning && elapsedTime === 0) return;

    lapCount++;
    
    // Calculate precise current time to record
    const currentTime = isRunning ? elapsedTime + (Date.now() - startTime) : elapsedTime;
    const formattedTime = formatTime(currentTime);

    // Create the new Document Object Model node for the lap
    const lapItem = document.createElement('li');
    lapItem.classList.add('lap-item');
    
    // Inject the structured HTML for the list item
    lapItem.innerHTML = `
        <span class="lap-number">Lap ${lapCount}</span>
        <span class="lap-time">${formattedTime}</span>
    `;

    // .prepend() is used to add the newest lap to the top of the list for better UX
    lapsList.prepend(lapItem);
}

// --- Event Listeners Integration ---
// Attaching the corresponding handler logic to our DOM Buttons
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
lapBtn.addEventListener('click', recordLap);

// --- Initialization ---
// Ensure the initial visual state reflects 00:00:00 immediately upon loading
updateDisplay();
