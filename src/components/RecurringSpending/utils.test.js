import { formatDayRange, describeDayRange } from './utils'

describe('formatDayRange', () => {
	test('names a single day when the range starts and ends on the same day', () => {
		expect(formatDayRange(15, 15)).toBe('Day 15')
	})

	test('names both ends of a range within the month', () => {
		expect(formatDayRange(1, 5)).toBe('Days 1 to 5')
	})

	test('keeps the order of a range that crosses into the next month', () => {
		expect(formatDayRange(28, 3)).toBe('Days 28 to 3')
	})
})

describe('describeDayRange', () => {
	test('describes a single day', () => {
		expect(describeDayRange(15, 15)).toBe('Suggested on the dashboard on day 15.')
	})

	test('describes a range within the month', () => {
		expect(describeDayRange(1, 5)).toBe('Suggested on the dashboard from day 1 to day 5.')
	})

	test('describes the whole month as every day', () => {
		expect(describeDayRange(1, 31)).toBe('Suggested on the dashboard every day.')
	})

	test('describes the days of a paused suggestion as conditional', () => {
		expect(describeDayRange(1, 5, false)).toBe('When on, it is suggested from day 1 to day 5.')
	})
})
