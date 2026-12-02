import { getOptionTypeString, getDateFormat, getAmountFormat, getNumberFormat } from "./global.js";

export function createExerciseCard(element, currency) {
    const exerciseCard = document.createElement("div");
    exerciseCard.className = "item eventItem pointer";
    exerciseCard.onclick = () => {
        const query = new URLSearchParams({ id: element.id, currency });
        window.location.href = `exercise.html?${query}`;
    };

    exerciseCard.innerHTML = `
        <div class="statLogo">E</div>
        <div class="tickerEventStats"></div>
    `;

    const stats = exerciseCard.querySelector(".tickerEventStats");
    const numberOfShares = element.numberOfContracts * element.numberOfSharesPerContract;
    const values = [
        ["Dato", getDateFormat(element.date)],
        ["Antal", getNumberFormat(numberOfShares)],
        ["Type", getOptionTypeString(element.callPutType, element.longShortType)],
        ["Strike", getAmountFormat(element.strikePrice, element.strikePriceCurrency)],
        ["Udløbsdato", getDateFormat(element.expireDate)]
    ];

    for (const [label, value] of values) {
        const stat = document.createElement("div");
        stat.className = "stat";

        const labelElement = document.createElement("div");
        labelElement.className = "itemStatLabel";
        labelElement.textContent = label;

        const valueElement = document.createElement("div");
        valueElement.className = "itemStatValue";
        valueElement.textContent = value;

        stat.append(labelElement, valueElement);
        stats.appendChild(stat);
    }

    return exerciseCard;
}
