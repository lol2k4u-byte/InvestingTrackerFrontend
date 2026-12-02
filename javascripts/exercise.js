import { getTitleContainer } from "./titleContainer.js";
import { getInt, getDecimal, getEnum, getDate, getString } from "./form.js";
import { loadStockBrokerAccounts, getAccountId } from "./stockBrokerDropdown.js";
import { getExercise, createExercise, updateExercise, deleteExercise } from "./services/exerciseApi.js";
import { loadExchangeRateInfoFormElement, getExchangeRateInfo, getExchangeRateInfoObject } from "./exchangeRateInfo.js";
import { getCurrencyPairs } from "./currencyPairs.js";
import { appendCurrencyOptions } from "./currencyDatalist.js";

const elements = loadElements();
const parm = loadParm();
let exchangeRateInfoElements = null;
let isSaving = false;

elements.formElem.addEventListener("submit", submitExercise);
elements.submitButton.disabled = true;

let exercise = null;
try {
    await loadStockBrokerAccounts(elements.stockBrokerAccountIdElem, elements.messageElem);
    exercise = await loadForm();
    elements.submitButton.disabled = parm.id !== null && exercise === null;
} catch (error) {
    showRequestError(error);
}

elements.strikePriceCurrencyElem.addEventListener("change", currencyChanged);
elements.costsCurrencyElem.addEventListener("change", currencyChanged);
appendCurrencyOptions(elements.currencyDatalistElem, parm.currency);
loadTitleContainer();

function loadElements() {
    return {
        formElem: document.getElementById("exerciseForm"),
        submitButton: document.getElementById("submitButton"),
        currencyDatalistElem: document.getElementById("currencyDatalist"),
        stockBrokerAccountIdElem: document.getElementById("stockBrokerAccountId"),
        dateElem: document.getElementById("date"),
        callPutTypeElem: document.getElementById("callPutType"),
        longShortTypeElem: document.getElementById("longShortType"),
        numberOfContractsElem: document.getElementById("numberOfContracts"),
        numberOfSharesPerContractElem: document.getElementById("numberOfSharesPerContract"),
        strikePriceElem: document.getElementById("strikePrice"),
        strikePriceCurrencyElem: document.getElementById("strikePriceCurrency"),
        expireDateElem: document.getElementById("expireDate"),
        costsElem: document.getElementById("costs"),
        costsCurrencyElem: document.getElementById("costsCurrency"),
        exerciseExchangeRateInfoElem: document.getElementById("exerciseExchangeRateInfo"),
        messageElem: document.getElementById("message"),
        titleContainer: document.getElementById("titleContainer")
    };
}

function loadTitleContainer() {
    const onDelete = exercise === null ? null : onClickDelete;
    elements.titleContainer.appendChild(getTitleContainer("Udnyttelse", onDelete));
}

function loadParm() {
    const params = new URLSearchParams(window.location.search);

    return {
        id: params.get("id"),
        tickerId: getInt({ value: params.get("tickerid") }),
        currency: params.get("currency") || "DKK"
    };
}

function currencyChanged() {
    const fromCurrencies = [
        elements.strikePriceCurrencyElem.value.trim(),
        elements.costsCurrencyElem.value.trim()
    ].filter(Boolean);
    const currencyPairs = getCurrencyPairs(parm.currency, fromCurrencies);
    const previousElements = exchangeRateInfoElements ?? [];

    exchangeRateInfoElements = Array.from(currencyPairs.values(), pair => {
        return previousElements.find(element =>
            element.fromCurrency === pair.fromCurrency && element.toCurrency === pair.toCurrency
        ) ?? getExchangeRateInfo(pair);
    });

    elements.exerciseExchangeRateInfoElem.replaceChildren(
        ...exchangeRateInfoElements.map(element => element.mainDiv)
    );
}

async function loadForm() {
    elements.dateElem.value = new Date().toISOString().split("T")[0];

    if (parm.id === null) {
        return null;
    }

    const response = await getExercise(parm.id, elements.messageElem);
    if (!response?.exercise) {
        return null;
    }

    const exercise = response.exercise;
    elements.stockBrokerAccountIdElem.value = exercise.stockBrokerAccountId;
    elements.dateElem.value = exercise.date;
    elements.callPutTypeElem.value = exercise.callPutType;
    elements.longShortTypeElem.value = exercise.longShortType;
    elements.numberOfContractsElem.value = exercise.numberOfContracts;
    elements.numberOfSharesPerContractElem.value = exercise.numberOfSharesPerContract;
    elements.strikePriceElem.value = exercise.strikePrice;
    elements.strikePriceCurrencyElem.value = exercise.strikePriceCurrency;
    elements.expireDateElem.value = exercise.expireDate;
    elements.costsElem.value = exercise.costs;
    elements.costsCurrencyElem.value = exercise.costsCurrency;
    loadExchangeRateInfoForm(response.exchangeRateInfos);

    return exercise;
}

function loadExchangeRateInfoForm(exchangeRateInfos) {
    if (exchangeRateInfos == null) {
        return;
    }

    exchangeRateInfoElements = exchangeRateInfos.map(loadExchangeRateInfoFormElement);
    elements.exerciseExchangeRateInfoElem.append(
        ...exchangeRateInfoElements.map(element => element.mainDiv)
    );
}

async function onClickDelete() {
    if (isSaving) {
        return false;
    }

    setSaving(true);
    elements.messageElem.textContent = "";
    try {
        const response = await deleteExercise(exercise.id, exercise.latestUpdate, elements.messageElem);
        return Boolean(response?.exercise);
    } catch (error) {
        showRequestError(error);
        return false;
    } finally {
        setSaving(false);
    }
}

async function submitExercise(event) {
    event.preventDefault();

    if (elements.submitButton.disabled) {
        return;
    }

    elements.messageElem.textContent = "";

    const data = {
        stockBrokerAccountId: getInt(elements.stockBrokerAccountIdElem),
        tickerId: exercise?.tickerId ?? parm.tickerId,
        date: getDate(elements.dateElem),
        callPutType: getEnum(elements.callPutTypeElem, 0, 1),
        longShortType: getEnum(elements.longShortTypeElem, 0, 1),
        numberOfContracts: getDecimal(elements.numberOfContractsElem),
        numberOfSharesPerContract: getDecimal(elements.numberOfSharesPerContractElem),
        strikePrice: getDecimal(elements.strikePriceElem),
        strikePriceCurrency: getString(elements.strikePriceCurrencyElem)?.trim(),
        expireDate: getDate(elements.expireDateElem),
        costs: getDecimal(elements.costsElem),
        costsCurrency: getString(elements.costsCurrencyElem)?.trim()
    };

    if (Object.values(data).some(value => value == null || value === "")) {
        elements.messageElem.textContent = "Fejl i input";
        return;
    }

    data.exchangeRateInfos = exchangeRateInfoElements?.map(getExchangeRateInfoObject) ?? null;

    setSaving(true);
    try {
        const accountId = getAccountId(data.stockBrokerAccountId);
        const response = await saveExercise(data);
        if (response?.exercise) {
            window.location.href = `ticker.html?tickerid=${data.tickerId}&accountid=${accountId}`;
            return;
        }
    } catch (error) {
        showRequestError(error);
    }

    setSaving(false);
}

async function saveExercise(data) {
    if (exercise === null) {
        return await createExercise(data, elements.messageElem);
    }

    return await updateExercise(exercise.id, data, exercise.latestUpdate, elements.messageElem);
}

function setSaving(value) {
    isSaving = value;
    elements.submitButton.disabled = value;
}

function showRequestError(error) {
    console.error(error);
    if (!elements.messageElem.textContent) {
        elements.messageElem.textContent = "Ukendt fejl";
    }
}
