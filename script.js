// ---------- Cookie helpers ----------
function setCookie(name, value, days = 30) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
    const match = document.cookie
        .split("; ")
        .find(row => row.startsWith(name + "="));
    return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

// ---------- Elements ----------
const likeBtn = document.getElementById("like-btn");
const dislikeBtn = document.getElementById("dislike-btn");
const likeCount = document.getElementById("like-count");
const dislikeCount = document.getElementById("dislike-count");
const commentForm = document.getElementById("comment-form");
const commentInput = document.getElementById("comment-input");
const commentBtn = document.getElementById("comment-btn");
const commentsList = document.getElementById("comments-list");
const resetBtn = document.getElementById("reset-btn");
const message = document.getElementById("message");

// ---------- State (initialised, then restored from cookies) ----------
let likes = 0;
let dislikes = 0;
let comments = [];
let vote = null;          // "like" | "dislike" | null
let hasCommented = false;

function loadState() {
    likes = parseInt(getCookie("likes")) || 0;
    dislikes = parseInt(getCookie("dislikes")) || 0;
    vote = getCookie("vote");
    hasCommented = getCookie("hasCommented") === "true";
    try {
        comments = JSON.parse(getCookie("comments")) || [];
    } catch {
        comments = [];
    }
}

function saveState() {
    setCookie("likes", likes);
    setCookie("dislikes", dislikes);
    setCookie("comments", JSON.stringify(comments));
    if (vote) setCookie("vote", vote);
    if (hasCommented) setCookie("hasCommented", "true");
}

// ---------- UI ----------
function updateUI() {
    likeCount.textContent = likes;
    dislikeCount.textContent = dislikes;

    const voted = vote !== null;
    likeBtn.disabled = voted;
    dislikeBtn.disabled = voted;
    likeBtn.classList.toggle("chosen", vote === "like");
    dislikeBtn.classList.toggle("chosen", vote === "dislike");

    commentInput.disabled = hasCommented;
    commentBtn.disabled = hasCommented;
    commentInput.placeholder = hasCommented
        ? "You have already commented"
        : "Leave a comment...";

    commentsList.innerHTML = "";
    comments.forEach(c => {
        const li = document.createElement("li");
        li.textContent = `${c.vote === "like" ? "👍" : c.vote === "dislike" ? "👎" : "💬"} ${c.text}`;
        commentsList.appendChild(li);
    });

    if (voted && !message.textContent) {
        message.textContent = `You voted "${vote}". Only one vote is allowed.`;
    }
}

// ---------- Event handlers ----------
function handleVote(type) {
    if (vote) {
        message.textContent = "You have already voted!";
        return;
    }
    vote = type;
    if (type === "like") likes++;
    else dislikes++;
    saveState();
    message.textContent = `Thanks for your ${type}!`;
    updateUI();
}

likeBtn.addEventListener("click", () => handleVote("like"));
dislikeBtn.addEventListener("click", () => handleVote("dislike"));

commentForm.addEventListener("submit", event => {
    event.preventDefault();
    if (hasCommented) {
        message.textContent = "You have already left a comment.";
        return;
    }
    const text = commentInput.value.trim();
    if (!text) {
        message.textContent = "Please write a comment first.";
        return;
    }
    comments.push({ text, vote });
    hasCommented = true;
    saveState();
    commentInput.value = "";
    message.textContent = "Comment added!";
    updateUI();
});

resetBtn.addEventListener("click", () => {
    if (!confirm("Reset your vote and comments?")) return;
    ["likes", "dislikes", "vote", "comments", "hasCommented"].forEach(deleteCookie);
    likes = 0;
    dislikes = 0;
    comments = [];
    vote = null;
    hasCommented = false;
    message.textContent = "Everything has been reset.";
    updateUI();
});

// ---------- On page load ----------
loadState();
updateUI();
