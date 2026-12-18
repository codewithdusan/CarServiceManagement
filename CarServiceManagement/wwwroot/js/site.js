
document.addEventListener("DOMContentLoaded", async function () {
    const currencySelector = document.getElementById("currencySelector");

    if (!currencySelector) return;

    // EUR je podrazumevana valuta
    let selectedCurrency = localStorage.getItem("selectedCurrency") || "EUR";

    let rates = {
        RSD: null,
        EUR: 1,
        USD: null
    };

    try {
        const [rsdResponse, usdResponse] = await Promise.all([
            fetch("https://api.frankfurter.dev/v2/rate/eur/rsd"),
            fetch("https://api.frankfurter.dev/v2/rate/eur/usd")
        ]);

        if (!rsdResponse.ok || !usdResponse.ok) {
            throw new Error("Exchange rates are unavailable.");
        }

        const rsdData = await rsdResponse.json();
        const usdData = await usdResponse.json();

        rates.RSD = rsdData.rate;
        rates.USD = usdData.rate;

        if (!rates.RSD || !rates.USD) {
            throw new Error("Invalid exchange rates.");
        }

    } catch (error) {
        console.error("Error loading exchange rates:", error);
        rates.RSD = null;
        rates.USD = null;
    }

    currencySelector.value = selectedCurrency;

    function updateCurrency() {
        const currency = currencySelector.value;

        window.currencyRates = rates;

        localStorage.setItem("selectedCurrency", currency);

        if (!rates.RSD || !rates.USD) return;

        document.querySelectorAll("[data-price-rsd]").forEach(element => {
            const priceRsd = Number(element.dataset.priceRsd);

            if (!Number.isFinite(priceRsd)) return;

            let convertedPrice = priceRsd;

            if (currency === "EUR") {
                convertedPrice = priceRsd / rates.RSD;
            } else if (currency === "USD") {
                convertedPrice = (priceRsd / rates.RSD) * rates.USD;
            }

            const formattedPrice = new Intl.NumberFormat("en-GB", {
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
