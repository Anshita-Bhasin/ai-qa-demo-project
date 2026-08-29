const promoInput = document.querySelector('[data-testid="promo-code-input"]');
const applyButton = document.querySelector('[data-testid="apply-promo-button"]');
const continueButton = document.querySelector('[data-testid="continue-payment-button"]');
const promoMessage = document.querySelector('[data-testid="promo-message"]');
const discount = document.querySelector('[data-testid="discount"]');
const total = document.querySelector('[data-testid="total"]');
const paymentStep = document.querySelector('[data-testid="payment-step"]');
const paymentStatus = document.querySelector('[data-testid="payment-status"]');

let save20Applied = false;

applyButton.addEventListener("click", () => {
  const code = promoInput.value.trim().toUpperCase();

  if (code === "SAVE20") {
    save20Applied = true;
    discount.textContent = "-$20.00";
    total.textContent = "$80.00";
    promoMessage.textContent = "SAVE20 applied. You saved $20.00.";
    return;
  }

  save20Applied = false;
  discount.textContent = "$0.00";
  total.textContent = "$100.00";
  promoMessage.textContent = "Promo code is not valid.";
});

continueButton.addEventListener("click", () => {
  paymentStep.classList.remove("blank");

  // Intentional training bug: mobile checkout goes blank after applying SAVE20.
  if (save20Applied && window.innerWidth <= 720) {
    paymentStep.classList.add("blank");
    return;
  }

  paymentStatus.textContent = save20Applied
    ? "Payment step is ready with SAVE20 discount."
    : "Payment step is ready.";
});
