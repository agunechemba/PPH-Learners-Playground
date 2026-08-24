// ===== CONFIGURATION =====
const TABS = ['html', 'css', 'js'];
const DEFAULT_CONTENT = {
    html: `<h1>Hello, PPH!</h1>\n<p>Start coding here...</p>`,
    css: `h1 {\n  color: #27ae60;\n  font-family: sans-serif;\n}`,
    js: `console.log("Welcome to PPH Learners Playground!");\n\ndocument.querySelector('h1')?.addEventListener('click', () => {\n  alert('You clicked the heading!');\n});`
};

// Language mapping for Prism
const LANG_MAP = {
    html: 'markup',
    css: 'css',
    js: 'javascript'
};

// ===== DOM REFERENCES =====
const editors = {};
const lineNumbers = {};
const highlightingContents = {};
const highlightingElements = {};

TABS.forEach(tab => {
    editors[tab] = document.getElementById(`editor-${tab}`);
    lineNumbers[tab] = document.getElementById(`lineNumbers-${tab}`);
    highlightingContents[tab] = document.getElementById(`highlighting-content-${tab}`);
    highlightingElements[tab] = document.getElementById(`highlighting-${tab}`);
});

const preview = document.getElementById('preview');
const runBtn = document.getElementById('runBtn');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const tabBtns = document.querySelectorAll('.tab-btn');

// ===== THEME MANAGEMENT =====
function getSystemTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function setTheme(theme) {
    const root = document.documentElement;
    if (theme === 'system') {
        root.removeAttribute('data-theme');
    } else {
        root.setAttribute('data-theme', theme);
    }
    // Store preference
    localStorage.setItem('pph-theme', theme);
}

function getCurrentTheme() {
    const root = document.documentElement;
    return root.getAttribute('data-theme') || 'system';
}

function toggleTheme() {
    const current = getCurrentTheme();
    if (current === 'system') {
        const systemTheme = getSystemTheme();
        setTheme(systemTheme === 'dark' ? 'light' : 'dark');
    } else if (current === 'dark') {
        setTheme('light');
    } else {
        setTheme('dark');
    }
}

function updateThemeToggleIcon() {
    const current = getCurrentTheme();
    let icon = '🌓';
    if (current === 'system') {
        icon = '🌓';
    } else if (current === 'dark') {
        icon = '🌙';
    } else {
        icon = '☀️';
    }
    themeToggleBtn.textContent = icon;
}

// Initialize theme
function initTheme() {
    const savedTheme = localStorage.getItem('pph-theme') || 'system';
    setTheme(savedTheme);
    updateThemeToggleIcon();
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getCurrentTheme() === 'system') {
        // If in system mode, update dynamically
        // The CSS media query handles this automatically
    }
});

themeToggleBtn.addEventListener('click', () => {
    toggleTheme();
    updateThemeToggleIcon();
});

// ===== TAB SWITCHING =====
let activeTab = 'html';

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        switchTab(tab);
    });
});

function switchTab(tab) {
    activeTab = tab;
    
    // Update tab buttons
    tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    
    // Update editor visibility
    document.querySelectorAll('.editor-wrapper').forEach(el => {
        el.classList.toggle('active', el.id === `${tab}-editor`);
    });
    
    // Refresh highlighting and line numbers for the new tab
    setTimeout(() => {
        updateAll(tab);
        syncScroll(tab);
    }, 10);
}

// ===== SYNC SCROLLING =====
TABS.forEach(tab => {
    editors[tab].addEventListener('scroll', () => {
        syncScroll(tab);
    });
});

function syncScroll(tab) {
    const editor = editors[tab];
    lineNumbers[tab].scrollTop = editor.scrollTop;
    if (highlightingElements[tab]) {
        highlightingElements[tab].scrollTop = editor.scrollTop;
        highlightingElements[tab].scrollLeft = editor.scrollLeft;
    }
}

// ===== UPDATE HIGHLIGHTING & LINE NUMBERS =====
function updateAll(tab) {
    const content = editors[tab].value;
    const lang = LANG_MAP[tab];
    
    // Update Highlighting
    if (highlightingContents[tab]) {
        // Set the content
        highlightingContents[tab].textContent = content + (content.endsWith('\n') ? ' ' : '');
        
        // Set the language class on the code element
        highlightingContents[tab].className = `language-${lang}`;
        
        // Re-highlight with Prism
        if (window.Prism) {
            try {
                Prism.highlightElement(highlightingContents[tab]);
            } catch (e) {
                console.warn('Prism highlighting error:', e);
            }
        }
    }
    
    // Update Line Numbers
    const lines = content.split('\n').length;
    lineNumbers[tab].innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
}

// ===== UPDATE ALL TABS =====
function updateAllTabs() {
    TABS.forEach(tab => updateAll(tab));
}

// ===== GENERATE FULL HTML =====
function generateFullHTML() {
    const html = editors.html.value;
    const css = editors.css.value;
    const js = editors.js.value;
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PPH Playground Output</title>
    <style>${css}</style>
</head>
<body>
    ${html}
    <script>${js}<\/script>
</body>
</html>`;
}

// ===== RUN PREVIEW =====
function runPreview() {
    preview.srcdoc = generateFullHTML();
}

// ===== DOWNLOAD =====
downloadBtn.addEventListener('click', () => {
    const fullHTML = generateFullHTML();
    const blob = new Blob([fullHTML], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
});

// ===== RESET =====
resetBtn.addEventListener('click', () => {
    if (confirm('Reset all code to default?')) {
        TABS.forEach(tab => {
            editors[tab].value = DEFAULT_CONTENT[tab];
            updateAll(tab);
        });
        runPreview();
    }
});

// ===== EVENT LISTENERS =====
TABS.forEach(tab => {
    editors[tab].addEventListener('input', () => {
        updateAll(tab);
    });
});

runBtn.addEventListener('click', runPreview);

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter to run
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runPreview();
    }
    // Tab to insert spaces (not switch focus)
    if (e.key === 'Tab') {
        const editor = editors[activeTab];
        if (document.activeElement === editor) {
            e.preventDefault();
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
            editor.selectionStart = editor.selectionEnd = start + 2;
            updateAll(activeTab);
        }
    }
});

// ===== INITIALIZATION =====
function init() {
    // Initialize theme
    initTheme();
    
    // Set default content
    TABS.forEach(tab => {
        editors[tab].value = DEFAULT_CONTENT[tab];
        updateAll(tab);
    });
    
    // Run preview
    runPreview();
    
    // Switch to HTML tab by default
    switchTab('html');
}

// Ensure Prism is loaded before initializing
if (window.Prism) {
    init();
} else {
    document.addEventListener('DOMContentLoaded', init);
}