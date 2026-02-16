// State Management
const state = {
    currentUser: null,
    currentSociolect: null,
    searchHistory: [],
    favorites: [],
    darkMode: false,
    fontSize: 'medium',
    aiMode: 'casual'
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Show loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen').classList.add('hide');
    }, 1500);
    
    // Load saved settings
    loadSettings();
    
    // Set Word of the Day
    setWordOfTheDay();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Check for logged in user
    checkLoginStatus();
}

// Event Listeners
function initializeEventListeners() {
    // Header buttons
    document.getElementById('settingsBtn').addEventListener('click', openSettings);
    document.getElementById('profileBtn').addEventListener('click', openProfile);
    
    // Sociolect cards
    document.querySelectorAll('.sociolect-card').forEach(card => {
        card.addEventListener('click', () => {
            const sociolect = card.getAttribute('data-sociolect');
            openSociolect(sociolect);
        });
    });
    
    // Back button
    document.getElementById('backBtn').addEventListener('click', goToHomepage);
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    
    // Modal close buttons
    document.getElementById('closeModal').addEventListener('click', closeWordModal);
    document.getElementById('closeSettings').addEventListener('click', closeSettings);
    document.getElementById('closeLogin').addEventListener('click', closeLogin);
    
    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
    
    // Settings controls
    document.getElementById('darkModeToggle').addEventListener('change', toggleDarkMode);
    document.getElementById('fontSizeSelect').addEventListener('change', changeFontSize);
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
    
    // Login functionality
    document.getElementById('loginBtn').addEventListener('click', handleLogin);
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    
    // Favorite button
    document.getElementById('favoriteBtn').addEventListener('click', toggleFavorite);
    
    // AI Assistant
    document.getElementById('aiChatBtn').addEventListener('click', toggleAIChat);
    document.getElementById('aiMinimizeBtn').addEventListener('click', toggleAIChat);
    document.getElementById('aiSendBtn').addEventListener('click', sendAIMessage);
    document.getElementById('aiChatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendAIMessage();
    });
    document.getElementById('aiClearBtn').addEventListener('click', clearAIChat);
    document.getElementById('aiModeToggle').addEventListener('click', toggleAIMode);
}

// Settings Management
function loadSettings() {
    const savedSettings = JSON.parse(localStorage.getItem('lingobridge_settings') || '{}');
    
    if (savedSettings.darkMode) {
        document.body.classList.add('dark-mode');
        document.getElementById('darkModeToggle').checked = true;
        state.darkMode = true;
    }
    
    if (savedSettings.fontSize) {
        document.body.classList.add(`font-${savedSettings.fontSize}`);
        document.getElementById('fontSizeSelect').value = savedSettings.fontSize;
        state.fontSize = savedSettings.fontSize;
    }
}

function saveSettings() {
    localStorage.setItem('lingobridge_settings', JSON.stringify({
        darkMode: state.darkMode,
        fontSize: state.fontSize
    }));
}

function toggleDarkMode() {
    state.darkMode = !state.darkMode;
    document.body.classList.toggle('dark-mode');
    saveSettings();
    showNotification(state.darkMode ? 'Dark mode enabled' : 'Light mode enabled');
}

function changeFontSize(e) {
    // Remove previous font size class
    document.body.classList.remove('font-small', 'font-medium', 'font-large');
    
    // Add new font size class
    state.fontSize = e.target.value;
    if (state.fontSize !== 'medium') {
        document.body.classList.add(`font-${state.fontSize}`);
    }
    
    saveSettings();
    showNotification('Font size updated');
}

function clearHistory() {
    if (confirm('Sigurado ka bang gusto mong burahin ang search history?')) {
        state.searchHistory = [];
        if (state.currentUser) {
            const users = JSON.parse(localStorage.getItem('lingobridge_users') || '{}');
            if (users[state.currentUser]) {
                users[state.currentUser].searchHistory = [];
                localStorage.setItem('lingobridge_users', JSON.stringify(users));
            }
        }
        showNotification('Search history cleared');
    }
}

// Word of the Day
function setWordOfTheDay() {
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    const wotd = wordsOfTheDay[dayOfYear % wordsOfTheDay.length];
    
    document.getElementById('wotdWord').textContent = wotd.word;
    document.getElementById('wotdMeaning').textContent = wotd.meaning;
    document.getElementById('wotdExample').textContent = `"${wotd.example}"`;
}

// Navigation
function openSociolect(sociolect) {
    state.currentSociolect = sociolect;
    const info = sociolectInfo[sociolect];
    
    // Update header
    document.getElementById('currentIcon').textContent = info.icon;
    document.getElementById('currentSociolect').textContent = info.name;
    
    // Clear search
    document.getElementById('searchInput').value = '';
    
    // Load words
    loadWords(sociolect);
    
    // Switch page
    document.getElementById('homepage').classList.remove('active');
    document.getElementById('sociolectPage').classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

function goToHomepage() {
    document.getElementById('sociolectPage').classList.remove('active');
    document.getElementById('homepage').classList.add('active');
    state.currentSociolect = null;
}

// Word Display
function loadWords(sociolect, searchTerm = '') {
    const words = wordDatabase[sociolect];
    const wordList = document.getElementById('wordList');
    const noResults = document.getElementById('noResults');
    
    if (!words) return;
    
    let filteredWords = words;
    
    if (searchTerm) {
        filteredWords = words.filter(word => 
            word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
            word.meaning.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    if (filteredWords.length === 0) {
        wordList.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }
    
    wordList.style.display = 'grid';
    noResults.style.display = 'none';
    
    wordList.innerHTML = filteredWords.map(word => `
        <div class="word-item" onclick="openWordModal('${sociolect}', '${word.word}')">
            <h3 class="word-item-title">${word.word}</h3>
            <p class="word-item-meaning">${word.meaning}</p>
        </div>
    `).join('');
}

function handleSearch(e) {
    const searchTerm = e.target.value;
    loadWords(state.currentSociolect, searchTerm);
}

// Word Modal
function openWordModal(sociolect, wordText) {
    const words = wordDatabase[sociolect];
    const word = words.find(w => w.word === wordText);
    
    if (!word) return;
    
    // Update modal content
    document.getElementById('modalWord').textContent = word.word;
    document.getElementById('modalBadge').textContent = sociolectInfo[sociolect].name;
    document.getElementById('modalMeaning').textContent = word.meaning;
    document.getElementById('modalExample').textContent = `"${word.example}"`;
    document.getElementById('modalFormal').textContent = word.formal;
    document.getElementById('modalEnglish').textContent = word.english;
    
    // Check if favorited
    const isFavorite = state.favorites.some(f => f.word === word.word && f.sociolect === sociolect);
    const favoriteBtn = document.getElementById('favoriteBtn');
    
    if (isFavorite) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Na-save na sa Paborito
        `;
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Idagdag sa Paborito
        `;
    }
    
    // Store current word data
    favoriteBtn.dataset.word = word.word;
    favoriteBtn.dataset.sociolect = sociolect;
    
    // Add to search history
    addToSearchHistory(word, sociolect);
    
    // Show modal
    document.getElementById('wordModal').classList.add('active');
}

function closeWordModal() {
    document.getElementById('wordModal').classList.remove('active');
}

// Favorites
function toggleFavorite() {
    if (!state.currentUser) {
        showNotification('Kailangan mong mag-login para mag-save ng favorites');
        openProfile();
        return;
    }
    
    const favoriteBtn = document.getElementById('favoriteBtn');
    const word = favoriteBtn.dataset.word;
    const sociolect = favoriteBtn.dataset.sociolect;
    
    const index = state.favorites.findIndex(f => f.word === word && f.sociolect === sociolect);
    
    if (index > -1) {
        // Remove from favorites
        state.favorites.splice(index, 1);
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Idagdag sa Paborito
        `;
        showNotification('Tinanggal sa favorites');
    } else {
        // Add to favorites
        state.favorites.push({ word, sociolect });
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            Na-save na sa Paborito
        `;
        showNotification('Naidagdag sa favorites!');
    }
    
    // Save to localStorage
    saveFavorites();
}

function saveFavorites() {
    if (state.currentUser) {
        const users = JSON.parse(localStorage.getItem('lingobridge_users') || '{}');
        if (users[state.currentUser]) {
            users[state.currentUser].favorites = state.favorites;
            localStorage.setItem('lingobridge_users', JSON.stringify(users));
        }
    }
}

// Search History
function addToSearchHistory(word, sociolect) {
    if (!state.currentUser) return;
    
    const historyItem = {
        word: word.word,
        sociolect: sociolect,
        timestamp: Date.now()
    };
    
    // Remove duplicates
    state.searchHistory = state.searchHistory.filter(h => 
        !(h.word === word.word && h.sociolect === sociolect)
    );
    
    // Add to beginning
    state.searchHistory.unshift(historyItem);
    
    // Limit to 50 items
    if (state.searchHistory.length > 50) {
        state.searchHistory = state.searchHistory.slice(0, 50);
    }
    
    // Save to localStorage
    saveSearchHistory();
    
    // Update profile stats
    updateProfileStats();
}

function saveSearchHistory() {
    if (state.currentUser) {
        const users = JSON.parse(localStorage.getItem('lingobridge_users') || '{}');
        if (users[state.currentUser]) {
            users[state.currentUser].searchHistory = state.searchHistory;
            localStorage.setItem('lingobridge_users', JSON.stringify(users));
        }
    }
}

// Login/Profile Management
function checkLoginStatus() {
    const savedUser = localStorage.getItem('lingobridge_current_user');
    if (savedUser) {
        const users = JSON.parse(localStorage.getItem('lingobridge_users') || '{}');
        if (users[savedUser]) {
            state.currentUser = savedUser;
            state.searchHistory = users[savedUser].searchHistory || [];
            state.favorites = users[savedUser].favorites || [];
        }
    }
}

function openProfile() {
    if (state.currentUser) {
        // Show profile view
        document.querySelector('.login-form').style.display = 'none';
        document.getElementById('userProfile').style.display = 'block';
        document.getElementById('profileUsername').textContent = state.currentUser;
        updateProfileStats();
    } else {
        // Show login form
        document.querySelector('.login-form').style.display = 'flex';
        document.getElementById('userProfile').style.display = 'none';
    }
    
    document.getElementById('loginModal').classList.add('active');
}

function updateProfileStats() {
    document.getElementById('searchCount').textContent = state.searchHistory.length;
}

function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        showNotification('Punan ang lahat ng fields');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('lingobridge_users') || '{}');
    
    if (users[username]) {
        // Existing user - verify password
        if (users[username].password === password) {
            state.currentUser = username;
            state.searchHistory = users[username].searchHistory || [];
            state.favorites = users[username].favorites || [];
            localStorage.setItem('lingobridge_current_user', username);
            
            // Update UI
            document.querySelector('.login-form').style.display = 'none';
            document.getElementById('userProfile').style.display = 'block';
            document.getElementById('profileUsername').textContent = username;
            updateProfileStats();
            
            showNotification(`Welcome back, ${username}!`);
        } else {
            showNotification('Maling password');
        }
    } else {
        // New user - create account
        users[username] = {
            password: password,
            searchHistory: [],
            favorites: [],
            createdAt: Date.now()
        };
        
        localStorage.setItem('lingobridge_users', JSON.stringify(users));
        localStorage.setItem('lingobridge_current_user', username);
        
        state.currentUser = username;
        state.searchHistory = [];
        state.favorites = [];
        
        // Update UI
        document.querySelector('.login-form').style.display = 'none';
        document.getElementById('userProfile').style.display = 'block';
        document.getElementById('profileUsername').textContent = username;
        updateProfileStats();
        
        showNotification(`Account created! Welcome, ${username}!`);
    }
}

function handleLogout() {
    if (confirm('Sigurado ka bang gusto mong mag-logout?')) {
        state.currentUser = null;
        state.searchHistory = [];
        state.favorites = [];
        localStorage.removeItem('lingobridge_current_user');
        
        // Reset form
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        
        // Update UI
        document.getElementById('userProfile').style.display = 'none';
        document.querySelector('.login-form').style.display = 'flex';
        
        closeLogin();
        showNotification('Successfully logged out');
    }
}

// Modal Controls
function openSettings() {
    document.getElementById('settingsModal').classList.add('active');
}

function closeSettings() {
    document.getElementById('settingsModal').classList.remove('active');
}

function closeLogin() {
    document.getElementById('loginModal').classList.remove('active');
}

// AI Assistant
function toggleAIChat() {
    document.getElementById('aiChatWindow').classList.toggle('active');
}

function toggleAIMode() {
    state.aiMode = state.aiMode === 'casual' ? 'formal' : 'casual';
    document.querySelector('.mode-text').textContent = state.aiMode === 'casual' ? 'Casual' : 'Formal';
    showNotification(`AI mode: ${state.aiMode}`);
}

function sendAIMessage() {
    const input = document.getElementById('aiChatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addAIMessage(message, 'user');
    
    // Clear input
    input.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Generate response
    setTimeout(() => {
        hideTypingIndicator();
        const response = generateAIResponse(message);
        addAIMessage(response, 'bot');
    }, 1000 + Math.random() * 1000);
}

function addAIMessage(text, sender) {
    const messagesContainer = document.getElementById('aiChatMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ai-message-${sender}`;
    
    messageDiv.innerHTML = `
        <div class="ai-avatar">${sender === 'bot' ? '🤖' : '👤'}</div>
        <div class="ai-bubble">${text}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('aiChatMessages');
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'ai-message ai-message-bot typing-indicator-container';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="ai-avatar">🤖</div>
        <div class="ai-bubble">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

function generateAIResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check for greetings
    if (lowerMessage.match(/^(hi|hello|hey|kumusta|kamusta|eow|oy)/)) {
        return aiResponses.greetings[Math.floor(Math.random() * aiResponses.greetings.length)];
    }
    
    // Check for keywords
    for (const [keyword, responses] of Object.entries(aiResponses.keywords)) {
        const regex = new RegExp(keyword, 'i');
        if (regex.test(lowerMessage)) {
            if (responses.template) {
                return responses.response;
            }
            return responses[state.aiMode];
        }
    }
    
    // Check for word conversion requests
    if (lowerMessage.includes('paano') && (lowerMessage.includes('formal') || lowerMessage.includes('pormal'))) {
        return "Para i-convert ang salita sa pormal, mag-click lang sa salita mula sa listahan at makikita mo ang 'Pormal na Tagalog' na bersyon!";
    }
    
    // Check for specific word queries
    const wordMatch = lowerMessage.match(/ano.+ibig sabihin.+["'](.+)["']/);
    if (wordMatch) {
        const word = wordMatch[1];
        return searchWordInDatabase(word);
    }
    
    // Fallback response
    return aiResponses.fallback[Math.floor(Math.random() * aiResponses.fallback.length)];
}

function searchWordInDatabase(searchWord) {
    for (const [sociolect, words] of Object.entries(wordDatabase)) {
        const found = words.find(w => w.word.toLowerCase() === searchWord.toLowerCase());
        if (found) {
            const sociolectName = sociolectInfo[sociolect].name;
            return `Ang "${found.word}" ay salita sa ${sociolectName} na nangangahulugang "${found.meaning}". Halimbawa: "${found.example}" Sa pormal na Tagalog: "${found.formal}"`;
        }
    }
    return `Pasensya na, wala akong nahanap na "${searchWord}" sa database. Maaari mong subukang mag-browse sa mga sosyolek para sa mas maraming salita!`;
}

function clearAIChat() {
    if (confirm('I-clear ang conversation?')) {
        const messagesContainer = document.getElementById('aiChatMessages');
        messagesContainer.innerHTML = `
            <div class="ai-message ai-message-bot">
                <div class="ai-avatar">🤖</div>
                <div class="ai-bubble">
                    Kumusta! Ako si GabayLingo 👋 Ano ang gusto mong malaman tungkol sa sosyolek ngayon?
                </div>
            </div>
        `;
        showNotification('Conversation cleared');
    }
}

// Notification System
function showNotification(message) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    
    notificationText.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions globally accessible
window.openWordModal = openWordModal;
