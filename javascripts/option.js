import { getTitleContainer } from "./titleContainer.js";
import { getInt, getDecimal, getEnum, getDate, getString } from "./form.js";
import { loadStockBrokerAccounts, getAccountId } from "./stockBrokerDropdown.js";
import { getOption, createOption, updateOption, deleteOption } from "./services/optionApi.js";
import { loadExchangeRateInfoFormElement, getExchangeRateInfo, getExchangeRateInfoObject } from "./exchangeRateInfo.js";
import { getCurrencyPairs } from "./currencyPairs.js";
import { appendCurrencyOptions } from "./currencyDatalist.js"


const elements = loadElements();
await loadStockBrokerAccounts(elements.stockBrokerAccountIdElem, elements.messageElem);
const parm = loadParm();
let exchangeRateInfoElements = null;
const optionData = await loadForm();
const tickerId = getTickerId();
elements.premiumPriceCurrencyElem.addEventListener("change", optionCurrencyChanged);
elements.costsCurrencyElem.addEventListener("change", optionCurrencyChanged);
appendCurrencyOptions(elements.currencyDatalistElem, parm.currency);
loadTitleContainer();


document
    .getElementById("optionForm")
    .addEventListener("submit", submitOption);

function loadElements() {
    return {
        currencyDatalistElem: document.getElementById("currencyDatalist"),
        stockBrokerAccountIdElem: document.getElementById("stockBrokerAccountId"),
        dateElem: document.getElementById("date"),
        callPutTypeElem: document.getElementById("callPutType"),
        longShortTypeElem: document.getElementById("longShortType"),
        numberOfContractsElem: document.getElementById("numberOfContracts"),
        numberOfSharesPerContractElem: document.getElementById("numberOfSharesPerContract"),
        premiumPriceElem: document.getElementById("premiumPrice"),
        premiumPriceCurrencyElem: document.getElementById("premiumPriceCurrency"),
        strikePriceElem: document.getElementById("strikePrice"),
        strikePriceCurrencyElem: document.getElementById("strikePriceCurrency"),
        expireDateElem: document.getElementById("expireDate"),
        costsElem: document.getElementById("costs"),
        costsCurrencyElem: document.getElementById("costsCurrency"),
        optionExchangeRateInfoElem: document.getElementById("optionExchangeRateInfo"),
        messageElem: document.getElementById("message"),
        titleContainer: document.getElementById("titleContainer")
    };
}

function loadTitleContainer() {

    const onDelete = (optionData === null) ? null : onClickDelete;
    elements.titleContainer.appendChild(getTitleContainer("Option", onDelete));
}

function loadParm() {
    const params = new URLSearchParams(window.location.search);

    return {
        id: params.get("id"),
        tickerId: params.get("tickerid"),
        currency: params.get("currency"),
    };
}

function loadExchangeRateInfoOption() {
    const fromCurrencies = getFromCurrenciesOption();
    return loadExchangeRateInfo(elements.optionExchangeRateInfoElem, fromCurrencies);
}

function loadExchangeRateInfo(element, fromCurrencies) {
    element.replaceChildren();

    const currencyPairMap = getCurrencyPairs(parm.currency, fromCurrencies);

    const elemList = [];

    currencyPairMap.forEach(currencyPair => {
        const elemObject = getExchangeRateInfo(currencyPair);
        element.appendChild(elemObject.mainDiv);
        elemList.push(elemObject);
    });

    return elemList;
}

function getFromCurrenciesOption() {
    const fromCurrencies = [];

    if (elements.premiumPriceCurrencyElem.value != "") {
        fromCurrencies.push(elements.premiumPriceCurrencyElem.value);
    }
    if (elements.costsCurrencyElem.value != "") {
        fromCurrencies.push(elements.costsCurrencyElem.value);
    }

    return fromCurrencies;
}

function optionCurrencyChanged() {
    exchangeRateInfoElements = loadExchangeRateInfoOption();
}

async function onClickDelete() {
    return await deleteOption(optionData.option.id, optionData.option.latestUpdate, elements.messageElem);
}

function getTickerId() {
    if (optionData != null) {
        return optionData.option.tickerId;
    } else {
        return parm.tickerId;
    }
}

async function loadForm() {
    elements.dateElem.value = new Date().toISOString().split("T")[0];

    if (parm.id != null) {
        const optionData = await getOption(parm.id);
        elements.dateElem.value = optionData.option.date;
        elements.callPutTypeElem.value = optionData.option.callPutType;
        elements.longShortTypeElem.value = optionData.option.longShortType;
        elements.numberOfContractsElem.value = optionData.option.numberOfContracts;
        elements.numberOfSharesPerContractElem.value = optionData.option.numberOfSharesPerContract;
        elements.premiumPriceElem.value = optionData.option.premiumPrice;
        elements.premiumPriceCurrencyElem.value = optionData.option.premiumPriceCurrency;
        elements.strikePriceElem.value = optionData.option.strikePrice;
        elements.strikePriceCurrencyElem.value = optionData.option.strikePriceCurrency;
        elements.expireDateElem.value = optionData.option.expireDate;
        elements.costsElem.value = optionData.option.costs;
        elements.costsCurrencyElem.value = optionData.option.costsCurrency;
        elements.stockBrokerAccountIdElem.value = optionData.option.stockBrokerAccountId;
        exchangeRateInfoElements = loadExchangeRateInfoForm(elements.optionExchangeRateInfoElem, optionData.exchangeRateInfos);
        return optionData;
    } else {
        return null;
    }
}

function loadExchangeRateInfoForm(element, exchangeRateInfos) {
    if (exchangeRateInfos === null) {
        return;
    }
    
    const elementList = [];

    exchangeRateInfos.forEach(exchangeRateInfo => {
        const exchangeRateInfoElement = loadExchangeRateInfoFormElement(exchangeRateInfo);
        element.appendChild(exchangeRateInfoElement.mainDiv);
        elementList.push(exchangeRateInfoElement);
    }); 

    return elementList;
}

async function submitOption(event) {
    event.preventDefault();

    elements.messageElem.textContent = "";

    const date = getDate(elements.dateElem);
    const callPutType = getEnum(elements.callPutTypeElem, 0, 1);
    const longShortType = getEnum(elements.longShortTypeElem, 0, 1);
    const numberOfContracts = getDecimal(elements.numberOfContractsElem);
    const numberOfSharesPerContract = getDecimal(elements.numberOfSharesPerContractElem);
    const premiumPrice = getDecimal(elements.premiumPriceElem);
    const premiumPriceCurrency = getString(elements.premiumPriceCurrencyElem);
    const strikePrice = getDecimal(elements.strikePriceElem);
    const strikePriceCurrency = getString(elements.strikePriceCurrencyElem);
    const expireDate = getDate(elements.expireDateElem);
    const costs = getDecimal(elements.costsElem);
    const costsCurrency = getString(elements.costsCurrencyElem);
    const stockBrokerAccountId = getInt(elements.stockBrokerAccountIdElem);

    if (isValid(stockBrokerAccountId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency)) {
        const response = await saveOption(stockBrokerAccountId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency);
        
        const accountid = getAccountId(stockBrokerAccountId);
        window.location.href = `ticker.html?tickerid=${tickerId}&accountid=${accountid}`;
    } else {
        elements.messageElem.textContent = "Fejl i input";
    }
}

async function saveOption(stockBrokerAccountId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency) {
    const exchangeRateInfos = getExchangeRateInfos(exchangeRateInfoElements);

    if (optionData === null) {
        return await createOption(stockBrokerAccountId, parm.tickerId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency, exchangeRateInfos, elements.messageElem);
    } else {
        return await updateOption(optionData.option.id, stockBrokerAccountId, optionData.option.tickerId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency, exchangeRateInfos, optionData.option.latestUpdate, elements.messageElem);
    }
}

function getExchangeRateInfos(elemList) {
    if (elemList === null) {
        return null;
    }

    const exchangeRateInfos = [];

    elemList.forEach(elem => {
        exchangeRateInfos.push(getExchangeRateInfoObject(elem));
    });

    return exchangeRateInfos;
}


function isValid(stockBrokerAccountId, date, callPutType, longShortType, numberOfContracts, numberOfSharesPerContract, premiumPrice, premiumPriceCurrency, strikePrice, strikePriceCurrency, expireDate, costs, costsCurrency) {
    if (stockBrokerAccountId === null) {
        return false;
    }

    if (date === null) {
        return false;
    }

    if (callPutType === null) {
        return false;
    }

    if (longShortType === null) {
        return false;
    }

    if (numberOfContracts === null) {
        return false;
    }

    if (numberOfSharesPerContract === null) {
        return false;
    }

    if (premiumPrice === null) {
        return false;
    }

    if (premiumPriceCurrency === null) {
        return false;
    }

    if (strikePrice === null) {
        return false;
    }

    if (strikePriceCurrency === null) {
        return false;
    }

    if (expireDate === null) {
        return false;
    }

    if (costs === null) {
        return false;
    }

    if (costsCurrency === null) {
        return false;
    }

    return true;
}
