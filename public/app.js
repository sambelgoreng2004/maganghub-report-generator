
// =========================================================
// ELEMEN UTAMA
// =========================================================

const textNote = document.getElementById("textNote");
const imageFile = document.getElementById("imageFile");
const imageNote = document.getElementById("imageNote");

const activityField = document.getElementById("activity");
const learningField = document.getElementById("learning");
const obstacleField = document.getElementById("obstacle");

const statusMessage = document.getElementById("statusMessage");

let currentTab = "text";
let selectedImage = null;
let imageObjectUrl = null;


// =========================================================
// STATUS
// =========================================================

function showStatus(message, type = "info") {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
}

function hideStatus() {
    statusMessage.className = "status-message hidden";
}


// =========================================================
// TAB
// =========================================================

document.querySelectorAll(".tab-button").forEach(button => {
    button.addEventListener("click", () => {
        currentTab = button.dataset.tab;

        document.querySelectorAll(".tab-button").forEach(item => {
            item.classList.remove("active");
        });

        document.querySelectorAll(".tab-content").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        if (currentTab === "text") {
            document.getElementById("textTab").classList.add("active");
        } else {
            document.getElementById("imageTab").classList.add("active");
        }

        hideStatus();
    });
});


// =========================================================
// HITUNG KARAKTER
// =========================================================

function updateCounter(field, counter) {
    const count = field.value.length;

    counter.textContent = `${count} karakter`;

    counter.classList.toggle("invalid-count", count < 100);
}

activityField.addEventListener("input", () => {
    updateCounter(
        activityField,
        document.getElementById("countActivity")
    );
});

learningField.addEventListener("input", () => {
    updateCounter(
        learningField,
        document.getElementById("countLearning")
    );
});

obstacleField.addEventListener("input", () => {
    updateCounter(
        obstacleField,
        document.getElementById("countObstacle")
    );
});


// =========================================================
// TAMPILKAN HASIL
// =========================================================

function displayResult(data) {
    activityField.value = data.activity || "";
    learningField.value = data.learning || "";
    obstacleField.value = data.obstacle || "";

    updateCounter(
        activityField,
        document.getElementById("countActivity")
    );

    updateCounter(
        learningField,
        document.getElementById("countLearning")
    );

    updateCounter(
        obstacleField,
        document.getElementById("countObstacle")
    );
}


// =========================================================
// GENERATE TEKS
// =========================================================

document.getElementById("textGenerate").addEventListener("click", async () => {
    const note = textNote.value.trim();

    if (!note) {
        alert("Masukkan deskripsi aktivitas terlebih dahulu.");
        return;
    }

    const button = document.getElementById("textGenerate");

    button.disabled = true;
    button.textContent = "Sedang memproses...";

    showStatus("AI sedang menyusun laporan...", "info");

    try {
        const response = await fetch("/api/generate/text", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ note })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Generate gagal.");
        }

        displayResult(result.data);

        showStatus("Laporan berhasil dibuat.", "success");

        loadHistory();

    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        button.disabled = false;
        button.textContent = "Generate Laporan";
    }
});


// =========================================================
// GAMBAR: PREVIEW
// =========================================================

function setImageFile(file) {
    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Format gambar harus JPG, PNG, WEBP, atau GIF.");
        return;
    }

    if (file.size > 12 * 1024 * 1024) {
        alert("Ukuran gambar maksimal 12 MB.");
        return;
    }

    selectedImage = file;

    // Sinkronkan file ke input agar kompatibel dengan form lama
    const transfer = new DataTransfer();
    transfer.items.add(file);
    imageFile.files = transfer.files;

    if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
    }

    imageObjectUrl = URL.createObjectURL(file);

    document.getElementById("preview").src = imageObjectUrl;

    document.getElementById("imageInfo").textContent =
        `${file.name || "Gambar clipboard"} - ${(file.size / 1024).toFixed(1)} KB`;

    document
        .getElementById("previewContainer")
        .classList.remove("hidden");
}


// =========================================================
// GAMBAR: KLIK UPLOAD
// =========================================================

const pasteZone = document.getElementById("pasteZone");

pasteZone.addEventListener("click", () => {
    imageFile.click();
});

imageFile.addEventListener("change", () => {
    if (imageFile.files.length > 0) {
        setImageFile(imageFile.files[0]);
    }
});


// =========================================================
// GAMBAR: CLIPBOARD CTRL + V
// =========================================================

document.addEventListener("paste", event => {
    if (currentTab !== "image") return;

    const items = event.clipboardData?.items;

    if (!items) return;

    for (const item of items) {
        if (item.type.startsWith("image/")) {
            const file = item.getAsFile();

            if (file) {
                event.preventDefault();
                setImageFile(file);
                break;
            }
        }
    }
});


// =========================================================
// GAMBAR: DRAG AND DROP
// =========================================================

pasteZone.addEventListener("dragover", event => {
    event.preventDefault();
    pasteZone.classList.add("drag-over");
});

pasteZone.addEventListener("dragleave", () => {
    pasteZone.classList.remove("drag-over");
});

pasteZone.addEventListener("drop", event => {
    event.preventDefault();

    pasteZone.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (file) {
        setImageFile(file);
    }
});


// =========================================================
// GAMBAR: HAPUS
// =========================================================

document.getElementById("removeImage").addEventListener("click", () => {
    selectedImage = null;
    imageFile.value = "";

    if (imageObjectUrl) {
        URL.revokeObjectURL(imageObjectUrl);
        imageObjectUrl = null;
    }

    document.getElementById("preview").src = "";

    document
        .getElementById("previewContainer")
        .classList.add("hidden");
});


// =========================================================
// GENERATE FOTO
// =========================================================

document.getElementById("imageGenerate").addEventListener("click", async () => {
    if (!selectedImage) {
        alert("Masukkan gambar terlebih dahulu.");
        return;
    }

    const button = document.getElementById("imageGenerate");

    const formData = new FormData();

    formData.append("image", selectedImage);
    formData.append("note", imageNote.value.trim());

    button.disabled = true;
    button.textContent = "Sedang menganalisis foto...";

    showStatus("AI sedang menganalisis gambar...", "info");

    try {
        const response = await fetch("/api/generate/image", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Analisis foto gagal.");
        }

        displayResult(result.data);

        showStatus("Laporan berhasil dibuat dari foto.", "success");

        loadHistory();

    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        button.disabled = false;
        button.textContent = "Generate dari Foto";
    }
});


// =========================================================
// COPY
// =========================================================

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        showStatus("Teks berhasil disalin.", "success");
    } catch (error) {
        showStatus("Gagal menyalin teks.", "error");
    }
}

document.querySelectorAll(".copy-button").forEach(button => {
    button.addEventListener("click", () => {
        const field = document.getElementById(button.dataset.copy);
        copyText(field.value);
    });
});

document.getElementById("copyAll").addEventListener("click", () => {
    const combined = [
        "URAIAN AKTIVITAS",
        activityField.value,
        "",
        "PEMBELAJARAN YANG DIPEROLEH",
        learningField.value,
        "",
        "KENDALA YANG DIALAMI",
        obstacleField.value
    ].join("\n");

    copyText(combined);
});


// =========================================================
// RIWAYAT
// =========================================================

async function loadHistory() {
    const historyList = document.getElementById("historyList");

    historyList.innerHTML = '<p class="empty-message">Memuat riwayat...</p>';

    try {
        const response = await fetch("/api/history");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Gagal mengambil riwayat.");
        }

        const reports = result.data || [];

        if (reports.length === 0) {
            historyList.innerHTML =
                '<p class="empty-message">Belum ada riwayat laporan.</p>';
            return;
        }

        historyList.innerHTML = "";

        reports.forEach(report => {
            const item = document.createElement("div");
            item.className = "history-item";

            const date = document.createElement("div");
            date.className = "history-date";
            date.textContent = report.created_at || "-";

            const source = document.createElement("span");
            source.className = "history-source";
            source.textContent =
                report.source_type === "image" ? "Foto" : "Teks";

            const preview = document.createElement("p");
            preview.textContent = report.activity;

            const viewButton = document.createElement("button");
            viewButton.className = "secondary-button";
            viewButton.textContent = "Lihat Laporan";

            viewButton.addEventListener("click", () => {
                displayResult(report);
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            });

            item.append(date, source, preview, viewButton);
            historyList.appendChild(item);
        });

    } catch (error) {
        historyList.innerHTML =
            `<p class="empty-message">${error.message}</p>`;
    }
}

document.getElementById("refreshHistory").addEventListener(
    "click",
    loadHistory
);


// =========================================================
// EKSPOR EXCEL
// =========================================================

async function exportExcel(allHistory = false) {
    const startDate = document.getElementById("exportStartDate").value;
    const endDate = document.getElementById("exportEndDate").value;

    if (!allHistory && !startDate && !endDate) {
        alert("Pilih minimal satu tanggal atau gunakan Ekspor Semua Riwayat.");
        return;
    }

    if (!allHistory && startDate && endDate && startDate > endDate) {
        alert("Tanggal mulai tidak boleh melebihi tanggal akhir.");
        return;
    }

    const params = new URLSearchParams();

    if (!allHistory) {
        if (startDate) params.append("start_date", startDate);
        if (endDate) params.append("end_date", endDate);
    }

    const url = `/api/export/excel?${params.toString()}`;

    const button = document.getElementById(
        allHistory ? "exportAllExcel" : "exportExcel"
    );

    const originalText = button.textContent;

    button.disabled = true;
    button.textContent = "Menyiapkan Excel...";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || "Ekspor Excel gagal.");
        }

        const blob = await response.blob();

        const downloadUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = downloadUrl;

        const disposition = response.headers.get("Content-Disposition");
        const match = disposition?.match(/filename="?([^"]+)"?/);

        link.download = match
            ? match[1]
            : "laporan_maganghub.xlsx";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(downloadUrl);

        showStatus("File Excel berhasil diunduh.", "success");

    } catch (error) {
        showStatus(error.message, "error");
    } finally {
        button.disabled = false;
        button.textContent = originalText;
    }
}

document.getElementById("exportExcel").addEventListener("click", () => {
    exportExcel(false);
});

document.getElementById("exportAllExcel").addEventListener("click", () => {
    exportExcel(true);
});


// =========================================================
// INISIALISASI
// =========================================================

loadHistory();
