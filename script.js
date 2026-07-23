const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxjr7cqjsbiUSad76DWC9X5pcvOC4lbcOMJrDN1BI3UY1b0nBkcnnrdBgh6fAmerKo/exec";

const pages = document.querySelectorAll(".page");
const nextButtons = document.querySelectorAll(".next-btn");
const form = document.getElementById("surveyForm");

let currentPage = 0;

// Limitación de selección máxima (ej: checkboxes de marca a 3 opciones)
const brandCheckboxes = document.querySelectorAll('input[name="brand"]');
brandCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        const checked = document.querySelectorAll('input[name="brand"]:checked');
        if (checked.length > 3) {
            checkbox.checked = false;
            alert("Puedes seleccionar un máximo de 3 opciones.");
        }
    });
});

// Limitación para el otro grupo de checkboxes en la última pantalla (valueMost) si deseas limitar también a 3
const valueMostCheckboxes = document.querySelectorAll('input[name="valueMost"]');
valueMostCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        const checked = document.querySelectorAll('input[name="valueMost"]:checked');
        if (checked.length > 3) {
            checkbox.checked = false;
            alert("Puedes seleccionar un máximo de 3 opciones.");
        }
    });
});

// Control de botones (Siguiente y Enviar)
nextButtons.forEach(button => {
    button.addEventListener("click", (e) => {
        // Validar la página actual antes de avanzar
        if (!validarPagina()) {
            alert("Por favor, responde todas las preguntas antes de continuar.");
            return;
        }

        // Si el botón pulsado es el de enviar (type="submit"), gestionamos el envío por AJAX
        if (button.type === "submit") {
            e.preventDefault(); // Evitamos recarga por defecto para manejarlo con fetch

            const formData = new FormData(form);
            const data = {};

            // Agrupamos correctamente los checkboxes múltiples con el mismo name
            for (let [key, value] of formData.entries()) {
                if (data[key]) {
                    data[key] += ", " + value;
                } else {
                    data[key] = value;
                }
            }

            // Añadir fecha y hora del envío
            data["fechaEnvio"] = new Date().toLocaleString();

            // Deshabilitar botón para evitar doble envío
            button.disabled = true;
            button.textContent = "Enviando...";

            // Enviar a Google Sheets
            fetch(SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                cache: "no-cache",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            })
            .then(() => {
                avanzarPagina(); // Mostrar pantalla final de agradecimiento
            })
            .catch(error => {
                console.error("Error al enviar:", error);
                alert("Hubo un error al enviar la encuesta. Inténtalo de nuevo.");
                button.disabled = false;
                button.textContent = "Enviar encuesta";
            });

            return;
        }

        // Si es un botón normal de "Siguiente", avanzamos de página
        avanzarPagina();
    });
});

function avanzarPagina() {
    pages[currentPage].classList.remove("active");
    currentPage++;

    if (currentPage >= pages.length) {
        currentPage = pages.length - 1;
        return;
    }

    pages[currentPage].classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function validarPagina() {
    const pagina = pages[currentPage];
    const preguntas = pagina.querySelectorAll(".question.required");

    for (const pregunta of preguntas) {
        // Text
        const text = pregunta.querySelector('input[type="text"]');
        if (text) {
            if (text.value.trim() === "") {
                return false;
            }
            continue;
        }

        // Textarea
        const textarea = pregunta.querySelector("textarea");
        if (textarea) {
            if (textarea.value.trim() === "") {
                return false;
            }
            continue;
        }

        // Radio
        const radios = pregunta.querySelectorAll('input[type="radio"]');
        if (radios.length > 0) {
            const algunoMarcado = [...radios].some(r => r.checked);
            if (!algunoMarcado) {
                return false;
            }
            continue;
        }

        // Checkbox
        const checks = pregunta.querySelectorAll('input[type="checkbox"]');
        if (checks.length > 0) {
            const algunoMarcado = [...checks].some(c => c.checked);
            if (!algunoMarcado) {
                return false;
            }
            continue;
        }
    }

    return true;
}