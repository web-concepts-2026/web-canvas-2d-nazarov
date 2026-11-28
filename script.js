const canvas = document.getElementById("drawing-canvas");
const ctx = canvas.getContext("2d");
const btnDraw = document.getElementById("btn-draw");
const btnErase = document.getElementById("btn-erase");
const btnStamp = document.getElementById("btn-stamp");
const btnUndo = document.getElementById("btn-undo");
const btnClear = document.getElementById("btn-clear");
const brushSizeInput = document.getElementById("brush-size");
const brushSizeValue = document.getElementById("brush-size-value");
const colorPicker = document.getElementById("color-picker");
let mode = "draw";
let isDrawing = false;
let history = [];

function resetCanvas() {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    history = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
}

function saveState() {
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function undo() {
    if (history.length > 1) {
        history.pop();
        ctx.putImageData(history[history.length - 1], 0, 0);
    }
}

function setMode(newMode, activeBtn) {
    mode = newMode;
    isDrawing = false;

    [btnDraw, btnErase, btnStamp].forEach((btn) => btn.classList.remove("active"));
    if (activeBtn) {
        activeBtn.classList.add("active");
    }
}

function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: ((e.clientX - rect.left) * canvas.width) / rect.width,
        y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
}

function drawStamp(x, y) {
    const size = Math.max(14, Number(brushSizeInput.value) * 2);
    const rOuter = size / 2;
    const rInner = size / 4;

    ctx.fillStyle = "black";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? rOuter : rInner;
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    saveState();
}

canvas.addEventListener("mousedown", (e) => {
    const pos = getPos(e);

    if (mode === "stamp") {
        drawStamp(pos.x, pos.y);
        return;
    }
    isDrawing = true;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brushSizeInput.value;
    ctx.strokeStyle = mode === "erase" ? "white" : colorPicker.value;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineTo(pos.x + 0.01, pos.y + 0.01);
    ctx.stroke();
});

canvas.addEventListener("mousemove", (e) => {
    if (!isDrawing) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
});

function finishStroke() {
    if (!isDrawing) return;
    isDrawing = false;
    ctx.closePath();
    saveState();
}

canvas.addEventListener("mouseup", finishStroke);
canvas.addEventListener("mouseleave", finishStroke);
brushSizeInput.addEventListener("input", () => {
    brushSizeValue.textContent = `${brushSizeInput.value}px`;
});
btnDraw.addEventListener("click", () => setMode("draw", btnDraw));
btnErase.addEventListener("click", () => setMode("erase", btnErase));
btnStamp.addEventListener("click", () => setMode("stamp", btnStamp));
btnUndo.addEventListener("click", undo);
btnClear.addEventListener("click", resetCanvas);
brushSizeValue.textContent = `${brushSizeInput.value}px`;
resetCanvas();