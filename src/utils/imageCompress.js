/**
 * Зургийг хэмжээг нь багасгаж WebP формат руу шахаад base64 string буцаана.
 * @param {File} file - Input-аас орж ирсэн зураг
 * @param {Object} options - Тохиргоо
 * @returns {Promise<string>} - Firestore-д хадгалахад бэлэн data URL (base64)
 */
export async function compressImageToBase64(
  file,
  { maxWidth = 1200, maxHeight = 1200, quality = 0.8, maxBytes = 350000 } = {}
) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Зураг уншихад алдаа гарлаа."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Зургийг боловсруулах боломжгүй байна."));
      img.onload = () => {
        // Пропорц алдагдуулахгүйгээр шинэ хэмжээ бодох
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // WebP дэмжихгүй хуучин хөтөч дээр JPEG болгож хувиргах
        let currentQuality = quality;
        let dataUrl = canvas.toDataURL("image/webp", currentQuality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", currentQuality);
        }

        // Хэрэв base64 хэмжээ хэт том байвал чанарыг бага зэрэг буулгаж багтаах
        while (dataUrl.length > maxBytes && currentQuality > 0.45) {
          currentQuality -= 0.1;
          dataUrl = canvas.toDataURL(
            dataUrl.startsWith("data:image/webp") ? "image/webp" : "image/jpeg",
            currentQuality
          );
        }

        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}