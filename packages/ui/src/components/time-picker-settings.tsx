import { createContext, useContext } from "react";
const defaultLabels = {
  time: "Time",
  selectTime: "Select time",
  chooseTime: "Choose time",
  clearTime: "Clear time",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
  meridiem: "AM/PM",
  cancel: "Cancel",
  ok: "OK",
  minTime: "Pick a later time.",
  maxTime: "Pick an earlier time.",
  shouldDisableTime: "That time is not available.",
};
export const TimePickerSettings = createContext({
  labels: defaultLabels,
  snapHourToZero: false,
});
export const useTimePickerSettings = () => useContext(TimePickerSettings);
