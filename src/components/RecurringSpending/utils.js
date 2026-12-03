/**
 * Short label of the days of the month a recurring spending is suggested on
 * @example formatDayRange(28, 3) // 'Days 28 to 3'
 */
export const formatDayRange = (startDay, endDay) => {
	if (startDay === endDay) {
		return `Day ${startDay}`
	}

	return `Days ${startDay} to ${endDay}`
}

/**
 * Full sentence that explains when a recurring spending is suggested, including ranges that cross into the next month
 * @example describeDayRange(28, 3) // 'Shows from day 28 to day 3 of the next month.'
 */
export const describeDayRange = (startDay, endDay) => {
	if (startDay === endDay) {
		return `Shows on day ${startDay}.`
	}

	if (startDay > endDay) {
		return `Shows from day ${startDay} to day ${endDay} of the next month.`
	}

	return `Shows from day ${startDay} to day ${endDay}.`
}

export const RECURRING_SPENDING_LIST_PATH = '/recurring-spending/list'
