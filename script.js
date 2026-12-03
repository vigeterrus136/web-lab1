const form = document.getElementById("point-form");
const yInput = document.getElementById("y-input");
const error = document.getElementById("error");
const resultBody = document.getElementById("result-body");
const canvas = document.getElementById("graph");
const pencil = canvas.getContext("2d");

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const rPixels = 120;

let selectedX = null;
let results = JSON.parse(localStorage.getItem("results")) || [];

const xButtons = [];
for (let i = 1; i <= 9; i++) {
    xButtons.push(document.getElementById("x" + i));
}

function drawGraph() {
    pencil.clearRect(0, 0, canvas.width, canvas.height);
    pencil.fillStyle = "blue";

    pencil.fillRect(centerX - rPixels, centerY, rPixels, rPixels);

    pencil.beginPath();
    pencil.moveTo(centerX, centerY);
    pencil.lineTo(centerX + rPixels, centerY);
    pencil.lineTo(centerX, centerY + rPixels / 2);
    pencil.closePath();
    pencil.fill();

    pencil.beginPath();
    pencil.moveTo(centerX, centerY);
    pencil.arc(centerX, centerY, rPixels, -Math.PI / 2, 0);
    pencil.closePath();
    pencil.fill();

    pencil.fillStyle = "black";
    pencil.beginPath();
    pencil.moveTo(20, centerY);
    pencil.lineTo(380, centerY);
    pencil.moveTo(centerX, 380);
    pencil.lineTo(centerX, 20);
    pencil.stroke();

    pencil.beginPath();
    pencil.moveTo(380, centerY);
    pencil.lineTo(370, centerY - 5);
    pencil.moveTo(380, centerY);
    pencil.lineTo(370, centerY + 5);
    pencil.moveTo(centerX, 20);
    pencil.lineTo(centerX - 5, 30);
    pencil.moveTo(centerX, 20);
    pencil.lineTo(centerX + 5, 30);
    pencil.stroke();

    pencil.fillText("X", 385, 195);
    pencil.fillText("Y", 205, 15);

    const marks = [
        { value: -1, text: "-R" },
        { value: -0.5, text: "-R/2" },
        { value: 0.5, text: "R/2" },
        { value: 1, text: "R" }
    ];

    marks.forEach(function(mark) {
        const x = centerX + mark.value * rPixels;
        const y = centerY - mark.value * rPixels;

        pencil.beginPath();
        pencil.moveTo(x, centerY - 5);
        pencil.lineTo(x, centerY + 5);
        pencil.moveTo(centerX - 5, y);
        pencil.lineTo(centerX + 5, y);
        pencil.stroke();

        pencil.fillText(mark.text, x - 12, centerY + 20);
        pencil.fillText(mark.text, centerX + 10, y + 4);
    });
}

function drawPoint(x, y, r) {
    const scale = rPixels / r;
    const canvasX = centerX + x * scale;
    const canvasY = centerY - y * scale;

    pencil.fillStyle = "black";
    pencil.beginPath();
    pencil.arc(canvasX, canvasY, 4, 0, 2 * Math.PI);
    pencil.fill();
}

function isHit(x, y, r) {
    const inSquare = x >= -r && x <= 0 && y >= -r && y <= 0;
    const inCircle = x >= 0 && y >= 0 && x * x + y * y <= r * r;
    const inTriangle = x >= 0 && x <= r && y <= 0 && y >= x / 2 - r / 2;

    return inSquare || inCircle || inTriangle;
}

function addResult(result) {
    const row = document.createElement("tr");
    const values = [
        result.x,
        result.y,
        result.r,
        result.hit ? "Попадание" : "Промах",
        new Date(result.time).toLocaleString("ru-RU")
    ];

    values.forEach(function(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    resultBody.appendChild(row);
}

results.forEach(function(result) {
    addResult(result);
});

drawGraph();

xButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        selectedX = Number(button.value);
        xButtons.forEach(function(otherButton) {
            otherButton.classList.remove("selected");
        });
        button.classList.add("selected");
    });
});

form.addEventListener("submit", function(event) {
    event.preventDefault();
    error.textContent = "";

    if (selectedX === null) {
        error.textContent = "Выберите X";
        return;
    }

    if (
        selectedX !== -2 &&
        selectedX !== -1.5 &&
        selectedX !== -1 &&
        selectedX !== -0.5 &&
        selectedX !== 0 &&
        selectedX !== 0.5 &&
        selectedX !== 1 &&
        selectedX !== 1.5 &&
        selectedX !== 2
    ) {
        error.textContent = "Некорректное значение X";
        return;
    }

    const yText = yInput.value.trim();
    if (yText === "") {
        error.textContent = "Введите Y";
        return;
    }

    if (!/^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(yText)) {
        error.textContent = "Y должен быть числом";
        return;
    }

    const y = Number(yText.replace(",", "."));
    if (!Number.isFinite(y)) {
        error.textContent = "Y должен быть числом";
        return;
    }

    if (y <= -3 || y >= 5) {
        error.textContent = "Y должен быть больше -3 и меньше 5";
        return;
    }

    let r = null;
    for (let i = 1; i <= 5; i++) {
        const radio = document.getElementById("r" + i);
        if (radio.checked) {
            r = Number(radio.value);
        }
    }

    if (r === null) {
        error.textContent = "Выберите R";
        return;
    }

    if (r !== 1 && r !== 2 && r !== 3 && r !== 4 && r !== 5) {
        error.textContent = "Некорректное значение R";
        return;
    }

    const result = {
        x: selectedX,
        y: y,
        r: r,
        hit: isHit(selectedX, y, r),
        time: new Date().toISOString()
    };

    results.push(result);
    localStorage.setItem("results", JSON.stringify(results));
    addResult(result);

    drawGraph();
    drawPoint(selectedX, y, r);
});
