// content.js - גרסה 1.1 (תמיכה ב-Content Editable). Powered by Raziel Amir.

const keyboardMap = {
    'q': '/', 'w': "'", 'e': 'ק', 'r': 'ר', 't': 'א', 'y': 'ט', 'u': 'ו', 'i': 'ן', 'o': 'ם', 'p': 'פ', '[': ']', ']': '[',
    'a': 'ש', 's': 'ד', 'd': 'ג', 'f': 'כ', 'g': 'ע', 'h': 'י', 'j': 'ח', 'k': 'ל', 'l': 'ך', ';': 'ף', "'": ',', '\\': '`',
    'z': 'ז', 'x': 'ס', 'c': 'ב', 'v': 'ה', 'b': 'נ', 'n': 'מ', 'm': 'צ', ',': 'ת', '.': 'ץ', '/': '.', ' ': ' ',
    
    'Q': '/', 'W': '"', 'E': 'ק', 'R': 'ר', 'T': 'א', 'Y': 'ט', 'U': 'ו', 'I': 'ן', 'O': 'ם', 'P': 'פ', '{': '}', '}': '{',
    'A': 'ש', 'S': 'ד', 'D': 'ג', 'F': 'כ', 'G': 'ע', 'H': 'י', 'J': 'ח', 'K': 'ל', 'L': 'ף', ':': ':', '"': ':', '|': '~',
    'Z': 'ז', 'X': 'ס', 'C': 'ב', 'V': 'ה', 'B': 'נ', 'N': 'מ', 'M': 'צ', '<': '>', '>': '<', '?': '?',
    
    '`': '~', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', '0': '0', '-': '-', '=': '=',
    '~': '`', '!': '!', '@': '@', '#': '#', '$': '$', '%': '%', '^': '^', '&': '^', '*': '*', '(': ')', ')': '(', '_': '_', '+': '+'
};

/**
 * פונקציה שמבצעת את ההמרה בפועל.
 * המרה דו-כיוונית: אנגלית לעברית, או עברית לאנגלית.
 * @param {string} text - הטקסט שיש להמיר.
 * @returns {string} - הטקסט שהומר.
 */
function switchLayout(text) {
    let result = '';
    
    const reversedMap = Object.entries(keyboardMap).reduce((acc, [key, value]) => {
        acc[value] = key;
        return acc;
    }, {});

    for (const char of text) {
        if (keyboardMap[char]) {
            result += keyboardMap[char];
        } 
        else if (reversedMap[char]) {
            result += reversedMap[char];
        } 
        else {
            result += char;
        }
    }
    return result;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "toggle-layout") {
        
        let targetElement = document.activeElement;
        
        if (targetElement && (targetElement.tagName === 'INPUT' || 
                              targetElement.tagName === 'TEXTAREA' || 
                              targetElement.isContentEditable)) {
            
            if (targetElement.isContentEditable) {
                const selection = window.getSelection();
                
                if (selection.rangeCount === 0 || selection.toString().length === 0) {
                    sendResponse({ status: "error", message: "No text selected in content editable field." });
                    return true;
                }
                
                const range = selection.getRangeAt(0);
                const textToSwitch = range.toString();

                if (!textToSwitch) {
                    sendResponse({ status: "error", message: "No text selected in content editable field." });
                    return true;
                }

                const switchedText = switchLayout(textToSwitch);
                
                range.deleteContents(); 
                range.insertNode(document.createTextNode(switchedText)); // הוספת הטקסט המומר
                
                targetElement.focus();

                sendResponse({ status: "success" });
                return true;
                
            } else {
                const originalText = targetElement.value;
                let start = targetElement.selectionStart;
                let end = targetElement.selectionEnd;
                
                let textToSwitch = '';
                
                if (start !== end) {
                    textToSwitch = originalText.substring(start, end);
                } else {
                    textToSwitch = originalText;
                    start = 0;
                    end = originalText.length;
                }

                const switchedText = switchLayout(textToSwitch);

                targetElement.value = originalText.substring(0, start) + switchedText + originalText.substring(end);
                
                targetElement.focus();
                targetElement.selectionStart = start;
                targetElement.selectionEnd = start + switchedText.length;

                sendResponse({ status: "success" });
                return true; 
            }

        }

        sendResponse({ status: "error", message: "No active input field or selected text found." });
        return true; 
    }
});