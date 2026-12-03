/**
 * Short label of the days of the month a recurring spending is suggested on
 * @example formatDayRange(1, 5) // 'Days 1 to 5'
 */
export const formatDayRange = (startDay, endDay) => {
	if (startDay === endDay) {
		return `Day ${startDay}`
	}

	return `Days ${startDay} to ${endDay}`
}

/**
 * Full sentence that explains when a recurring spending is suggested
 * @example describeDayRange(1, 5) // 'Shows from day 1 to day 5.'
 */
export const describeDayRange = (startDay, endDay) => {
	if (startDay === endDay) {
		return `Shows on day ${startDay}.`
	}

	return `Shows from day ${startDay} to day ${endDay}.`
}

export const RECURRING_SPENDING_LIST_PATH = '/recurring-spending/list'
