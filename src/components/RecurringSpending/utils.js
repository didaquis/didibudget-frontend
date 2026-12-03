/**
 * Short label of the days of the month a spending suggestion is suggested on
 * @example formatDayRange(1, 5) // 'Days 1 to 5'
 */
export const formatDayRange = (startDay, endDay) => {
	if (startDay === endDay) {
		return `Day ${startDay}`
	}

	return `Days ${startDay} to ${endDay}`
}

const FIRST_DAY_OF_MONTH = 1
const LAST_DAY_OF_MONTH = 31

const describeDays = (startDay, endDay) => {
	if (startDay === FIRST_DAY_OF_MONTH && endDay === LAST_DAY_OF_MONTH) {
		return 'every day'
	}

	if (startDay === endDay) {
		return `on day ${startDay}`
	}

	return `from day ${startDay} to day ${endDay}`
}

/**
 * Full sentence that explains when a spending suggestion is suggested
 * @example describeDayRange(1, 5) // 'Suggested on the dashboard from day 1 to day 5.'
 * @example describeDayRange(1, 5, false) // 'When on, it is suggested from day 1 to day 5.'
 */
export const describeDayRange = (startDay, endDay, isActive = true) => {
	const days = describeDays(startDay, endDay)

	return isActive ? `Suggested on the dashboard ${days}.` : `When on, it is suggested ${days}.`
}

export const RECURRING_SPENDING_LIST_PATH = '/spending-suggestion/list'
