const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();

const enquiryForm = document.getElementById("enquiry-form");
const formStatus = document.querySelector(".form-status");
const sendButton = enquiryForm.querySelector("button[type=submit]");
const startedAt = enquiryForm.querySelector("[name=_timestamp]");
startedAt.value = Date.now().toString();

enquiryForm.addEventListener("submit", async event => {
  event.preventDefault();
  sendButton.disabled = true;
  formStatus.textContent = "Sending your enquiry…";
  try {
    const response = await fetch("/api/enquiry", { method: "POST", body: new FormData(enquiryForm) });
    const result = await response.json();
    if (response.ok) {
      formStatus.textContent = "Thank you. We've got your enquiry and will be in touch soon.";
      enquiryForm.reset();
      startedAt.value = Date.now().toString();
    } else {
      formStatus.textContent = result.error || "Something went wrong. Please try again.";
    }
  } catch {
    formStatus.textContent = "We couldn't send your enquiry. Please check your connection and try again.";
  } finally {
    if (window.turnstile) window.turnstile.reset();
    sendButton.disabled = false;
  }
});
