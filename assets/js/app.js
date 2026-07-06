const form = document.querySelector("#qrForm");
    const qrText = document.querySelector("#qrText");
    const qrSize = document.querySelector("#qrSize");
    const errorLevel = document.querySelector("#errorLevel");
    const darkColor = document.querySelector("#darkColor");
    const darkColorText = document.querySelector("#darkColorText");
    const lightColor = document.querySelector("#lightColor");
    const lightColorText = document.querySelector("#lightColorText");
    const statusBox = document.querySelector("#status");
    const canvas = document.querySelector("#qrCanvas");
    const downloadPng = document.querySelector("#downloadPng");
    const downloadSvg = document.querySelector("#downloadSvg");
    const checks = document.querySelector("#checks");

    let latestSvg = "";

    function normalizeHex(value, fallback) {
      const trimmed = value.trim();
      return /^#[0-9a-f]{6}$/i.test(trimmed) ? trimmed : fallback;
    }

    function luminance(hex) {
      const values = hex.slice(1).match(/.{2}/g).map((part) => {
        const channel = parseInt(part, 16) / 255;
        return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
      });
      return (0.2126 * values[0]) + (0.7152 * values[1]) + (0.0722 * values[2]);
    }

    function contrastRatio(a, b) {
      const light = Math.max(luminance(a), luminance(b));
      const dark = Math.min(luminance(a), luminance(b));
      return (light + 0.05) / (dark + 0.05);
    }

    function setColorPair(colorInput, textInput, fallback) {
      const normalized = normalizeHex(textInput.value, fallback);
      textInput.value = normalized;
      colorInput.value = normalized;
      return normalized;
    }

    function updateChecks(text, foreground, background, size) {
      const ratio = contrastRatio(foreground, background);
      const items = [
        {
          title: "Contraste",
          text: ratio >= 7 ? "Otimo para leitura" : ratio >= 4.5 ? "Funciona, mas pode melhorar" : "Baixo para impressao",
          state: ratio >= 7 ? "good" : ratio >= 4.5 ? "warn" : "bad"
        },
        {
          title: "Densidade",
          text: text.length <= 80 ? "Link curto e limpo" : text.length <= 150 ? "Aceitavel" : "Use URL menor",
          state: text.length <= 80 ? "good" : text.length <= 150 ? "warn" : "bad"
        },
        {
          title: "Arquivo",
          text: Number(size) >= 1024 ? "Bom para grafica" : "Use 1024 px ou mais",
          state: Number(size) >= 1024 ? "good" : "warn"
        }
      ];

      checks.innerHTML = items.map((item) => `
        <div class="check ${item.state}">
          <strong>${item.title}</strong>
          <span>${item.text}</span>
        </div>
      `).join("");
    }

    async function generateQr() {
      const text = qrText.value.trim();
      const size = Number(qrSize.value);
      const foreground = setColorPair(darkColor, darkColorText, "#111827");
      const background = setColorPair(lightColor, lightColorText, "#ffffff");

      if (!text) {
        statusBox.textContent = "Digite um link ou texto";
        return;
      }

      if (!window.QRCode) {
        statusBox.textContent = "Biblioteca de QR nao carregou";
        return;
      }

      try {
        await QRCode.toCanvas(canvas, text, {
          width: size,
          margin: 4,
          errorCorrectionLevel: errorLevel.value,
          color: {
            dark: foreground,
            light: background
          }
        });
        canvas.style.width = "320px";
        canvas.style.height = "320px";

        latestSvg = await QRCode.toString(text, {
          type: "svg",
          width: size,
          margin: 4,
          errorCorrectionLevel: errorLevel.value,
          color: {
            dark: foreground,
            light: background
          }
        });

        updateChecks(text, foreground, background, size);
        statusBox.textContent = "QR gerado com sucesso";
      } catch (error) {
        statusBox.textContent = "Nao foi possivel gerar o QR";
        console.error(error);
      }
    }

    function downloadBlob(filename, blob) {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      generateQr();
    });

    [qrText, qrSize, errorLevel].forEach((element) => {
      element.addEventListener("input", generateQr);
      element.addEventListener("change", generateQr);
    });

    [[darkColor, darkColorText], [lightColor, lightColorText]].forEach(([colorInput, textInput]) => {
      colorInput.addEventListener("input", () => {
        textInput.value = colorInput.value;
        generateQr();
      });
      textInput.addEventListener("change", generateQr);
    });

    downloadPng.addEventListener("click", () => {
      canvas.toBlob((blob) => {
        if (blob) downloadBlob("qr-code-banner.png", blob);
      }, "image/png");
    });

    downloadSvg.addEventListener("click", () => {
      if (!latestSvg) return;
      downloadBlob("qr-code-banner.svg", new Blob([latestSvg], { type: "image/svg+xml" }));
    });

    generateQr();
