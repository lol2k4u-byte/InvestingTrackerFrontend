import { getResponseReqAuthJson } from "./apiBase.js";

export async function createExercise(exercise, message) {
    return await getResponseReqAuthJson("Exercise/create", "POST", exercise, message);
}

export async function updateExercise(id, exercise, latestUpdate, message) {
    const obj = { ...exercise, id, latestUpdate };

    return await getResponseReqAuthJson("Exercise/update", "POST", obj, message);
}

export async function deleteExercise(id, latestUpdate, message) {
    const obj = { id, latestUpdate };

    return await getResponseReqAuthJson("Exercise/delete", "POST", obj, message);
}

export async function getExercise(id, message) {
    return await getResponseReqAuthJson("Exercise/" + id, "GET", null, message);
}
