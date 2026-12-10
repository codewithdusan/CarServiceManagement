
document.addEventListener("DOMContentLoaded", async function () {
    const currencySelector = document.getElementById("currencySelector");

    if (!currencySelector) return;

    let selectedCurrency = localStorage.getItem("selectedCurrency") || "RSD";

    let rates = {
        RSD: 1,
        EUR: null,
        USD: null
    };

    try {
        const [rsdResponse, usdResponse] = await Promise.all([
            fetch("https://api.frankfurter.dev/v2/rate/eur/rsd"),
            fetch("https://api.frankfurter.dev/v2/rate/eur/usd")
        ]);

        if (!rsdResponse.ok || !usdResponse.ok) {
            throw new Error("Kursna lista nije dostupna.");
        }

        const rsdData = await rsdResponse.json();
        const usdData = await usdResponse.json();

        rates.RSD = rsdData.rate;
        rates.EUR = 1;
        rates.USD = usdData.rate;

        if (!rates.RSD || !rates.USD) {
            throw new Error("Neispravni kursevi.");
        }

    } catch (error) {
        console.error("Greška pri učitavanju kurseva:", error);
        selectedCurrency = "RSD";
        localStorage.setItem("selectedCurrency", "RSD");
    }

    currencySelector.value = selectedCurrency;

    function updateCurrency() {
        const currency = currencySelector.value;
        window.currencyRates = rates;

        if (!rates.RSD || !rates.USD) return;

        localStorage.setItem("selectedCurrency", currency);

        document.querySelectorAll("[data-price-rsd]").forEach(element => {
            const priceRsd = Number(element.dataset.priceRsd);

            if (!Number.isFinite(priceRsd)) return;

            let convertedPrice = priceRsd;

            if (currency === "EUR") {
                convertedPrice = priceRsd / rates.RSD;
            } else if (currency === "USD") {
                convertedPrice = (priceRsd / rates.RSD) * rates.USD;
            }

            const formattedPrice = new Intl.NumberFormat("sr-RS", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(convertedPrice);

            element.textContent = `${formattedPrice} ${currency}`;
        });

        document.dispatchEvent(new CustomEvent("currencyChanged", {
            detail: {
                currency: currency,
                rates: rates
            }
        }));
    }

    currencySelector.addEventListener("change", updateCurrency);

    updateCurrency();
});
