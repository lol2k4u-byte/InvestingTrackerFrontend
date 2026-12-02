import { getDateFormat } from "./global.js";
import { createTradeCard } from "./tradeCard.js";
import { createOptionCard } from "./optionCard.js";
import { createDividendCard } from "./dividendCard.js";
import { createExerciseCard } from "./exerciseCard.js";
import { getSharedTicker } from "./tickerCache.js"
import { getTickerEvents } from "./services/tickerApi.js";

const parm = loadParm();

if (parm.accountId) {
  buildEventList();
}

function loadParm() {
  const params = new URLSearchParams(window.location.search);

  return {
    accountId: params.get("accountid"),
    tickerId: params.get("tickerid")
  };
}

async function buildEventList() {
  const eventList = document.getElementById("eventList");
  const ticker = await getSharedTicker(parm.accountId, parm.tickerId);
  const events = await getTickerEvents(parm.accountId, parm.tickerId);

  events.forEach((event) => {
    if (event.trade != null) {
      const tradeCard = createTradeCard(event.trade, ticker.currency);
      eventList.appendChild(tradeCard);
    }
    if (event.option != null) {
      const optionCard = createOptionCard(event.option, ticker.currency);
      eventList.appendChild(optionCard);
    }
    if (event.dividend != null) {
      const dividendCard = createDividendCard(event.dividend, ticker.currency);
      eventList.appendChild(dividendCard);
    }
    if (event.exercise != null) {
      const exerciseCard = createExerciseCard(event.exercise, ticker.currency);
      eventList.appendChild(exerciseCard);
    }
  }
)};



