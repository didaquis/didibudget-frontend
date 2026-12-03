import { currencySymbol, formatAmount } from './currency'

describe('currencySymbol', () => {
	test('should return the euro sign for EUR', () => {
		expect(currencySymbol('EUR')).toBe('€')
	})

	test('should default to the euro sign when no currency is given', () => {
		expect(currencySymbol()).toBe('€')
	})

	test('should return the symbol of other currencies', () => {
		expect(currencySymbol('USD')).toBe('$')
	})

	test('should fall back to the code when it is not a valid currency', () => {
		expect(currencySymbol('NOPE1')).toBe('NOPE1')
	})
})

describe('formatAmount', () => {
	test('should put the currency symbol after the amount', () => {
		expect(formatAmount('12.50', 'EUR')).toBe('12.50\u00a0€')
	})

	test('should show a whole amount without decimals', () => {
		expect(formatAmount(30)).toBe('30\u00a0€')
	})

	test('should drop zero decimals from a whole amount', () => {
		expect(formatAmount('30.00')).toBe('30\u00a0€')
	})

	test('should show two decimals when the amount is not whole', () => {
		expect(formatAmount(1.1)).toBe('1.10\u00a0€')
	})

	test('should round to two decimals', () => {
		expect(formatAmount(0.1 + 0.2)).toBe('0.30\u00a0€')
	})

	test('should keep the sign of a negative amount', () => {
		expect(formatAmount(-1.5)).toBe('-1.50\u00a0€')
	})

	test('should leave a value that is not a number as it is', () => {
		expect(formatAmount('n/a')).toBe('n/a\u00a0€')
	})

	test('should default to euros when no currency is given', () => {
		expect(formatAmount(7)).toBe('7\u00a0€')
	})
})
