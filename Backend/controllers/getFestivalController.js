import Festival from "../models/Festival.js";
import { addDaysToDateString } from "../utils/time.js";

export const getOrCreateFestival = async () => {
  let festival = await Festival.findOne();
  if (!festival) {
    festival = await Festival.create({});
  }
  return festival;
};

export const festivalResponse = (festival) => {
  const firstDate = festival.firstDate
    ? new Date(festival.firstDate).toISOString().slice(0, 10)
    : null;
  return {
    title: festival.title,
    profileId: festival.profileId,
    firstDate,
    dates: firstDate
      ? [firstDate, addDaysToDateString(firstDate, 1), addDaysToDateString(firstDate, 2)]
      : [],
    clock: festival.clock,
    datesLocked: festival.datesLocked,
  };
};

const getFestivalController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    res.json({ festival: festivalResponse(festival) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getFestivalController;
