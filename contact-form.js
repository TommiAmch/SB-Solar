(() => {
    const form = document.getElementById("contact-enquiry-form");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const feedback = document.getElementById("contact-feedback");
    const text = (key, english) => document.documentElement.lang === "th"
        ? thaiTranslations[key] || english
        : english;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (submitButton.disabled || !form.reportValidity()) return;

        const formData = new FormData(form);
        if (formData.get("botcheck")) return;
        formData.delete("redirect");
        formData.set("replyto", String(formData.get("email")).trim());
        formData.set("language", document.documentElement.lang);

        submitButton.disabled = true;
        form.setAttribute("aria-busy", "true");
        submitButton.textContent = text("enquirySending", "Sending…");
        feedback.textContent = text("enquirySending", "Sending your message…");
        feedback.dataset.state = "sending";

        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 20000);
        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: formData,
                signal: controller.signal
            });
            const result = await response.json();
            if (!response.ok || result.success !== true) throw new Error("Submission failed");

            form.reset();
            feedback.dataset.state = "success";
            feedback.textContent = text("enquirySuccess", "Thank you — your message has been sent. Our team will contact you soon.");
        } catch (error) {
            feedback.dataset.state = "error";
            feedback.textContent = text("enquiryError", "We could not send your message. Please try again or email sombunsap.official@gmail.com. Your details are still in the form.");
        } finally {
            window.clearTimeout(timeout);
            form.removeAttribute("aria-busy");
            submitButton.disabled = false;
            submitButton.textContent = text("enquirySubmit", "Send message");
        }
    });
})();
