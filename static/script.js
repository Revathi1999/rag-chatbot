
const uploadForm = document.getElementById("upload-form");
const uploadStatus = document.getElementById("upload-status");
const uploadButton = document.getElementById("upload-button");

const chatForm = document.getElementById("chat-form");
const chatBox = document.getElementById("chat-box");
const questionInput = document.getElementById("question");
const sendButton = document.getElementById("send-button");


// Display chat message

function addMessage(message, className) {

    const div = document.createElement("div");

    div.className = className;
    div.textContent = message;

    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;

    return div;
}


// Check existing uploaded document

async function checkStatus() {

    try {

        const response = await fetch("/status");
        const data = await response.json();

        if (data.uploaded) {

            uploadStatus.textContent =
                "Active document: " + data.filename;

        } else {

            uploadStatus.textContent =
                "No document uploaded";

        }

    } catch (error) {

        uploadStatus.textContent =
            "Unable to check document status";

    }
}


// Upload document

uploadForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const fileInput = document.getElementById("file");

    if (!fileInput.files.length) {

        uploadStatus.textContent = "Please select a file";
        return;

    }

    const formData = new FormData();

    formData.append("file", fileInput.files[0]);

    uploadButton.disabled = true;

    uploadStatus.textContent =
        "Uploading and processing document...";

    try {

        const response = await fetch("/upload", {

            method: "POST",
            body: formData

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error);

        }

        uploadStatus.textContent =
            "Active document: " + data.filename +
            " | Total chunks: " + data.chunks;

        chatBox.replaceChildren();

        addMessage(
            "Document uploaded successfully. You can now ask questions.",
            "bot-message"
        );

    } catch (error) {

        uploadStatus.textContent =
            "Error: " + error.message;

    } finally {

        uploadButton.disabled = false;

    }

});


// Ask question

chatForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const question = questionInput.value.trim();

    if (!question) {
        return;
    }

    addMessage(question, "user-message");

    questionInput.value = "";

    sendButton.disabled = true;

    const loadingMessage = addMessage(
        "Searching document...",
        "bot-message"
    );

    try {

        const response = await fetch("/ask", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                question: question
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error);

        }

        loadingMessage.textContent = data.answer;

    } catch (error) {

        loadingMessage.textContent =
            "Error: " + error.message;

    } finally {

        sendButton.disabled = false;

        chatBox.scrollTop = chatBox.scrollHeight;

        questionInput.focus();

    }

});


// Check document when page loads

checkStatus();
