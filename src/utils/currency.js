/**
 * Get the symbol of a currency from its ISO 4217 code (e.g., 'EUR' -> '€').
 * @param {string} [currencyISO='EUR'] - An ISO 4217 currency code.
 * @returns {string} The currency symbol, or the code itself when it has no known symbol.
 */
const currencySymbol = (currencyISO = 'EUR') => {
	try {
		const parts = new Intl.NumberFormat('en', { style: 'currency', currency: currencyISO }).formatToParts(0)

		return parts.find(part => part.type === 'currency')?.value ?? currencyISO
	} catch {
		return currencyISO
	}
}

/**
 * Show a whole amount without decimals and any other amount with two (e.g., 30 -> '30', 1.1 -> '1.10').
 * Leaves a value that is not a number as it is.
 * @param {number|string} amount
 * @returns {number|string}
 */
const formatQuantity = (amount) => {
	const number = Number(amount)
	if (amount === '' || amount === null || amount === undefined || !Number.isFinite(number)) {
		return amount
	}

	const rounded = Math.round(number * 100) / 100

	return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2)
}

/**
 * Join an amount and its currency symbol with a non-breaking space (e.g., 12.5, 'EUR' -> '12.50 €').
 * @param {number|string} amount - Whole amounts show no decimals, any other shows two.
 * @param {string} [currencyISO='EUR'] - An ISO 4217 currency code.
 * @returns {string} The amount followed by the currency symbol.
 */
const formatAmount = (amount, currencyISO = 'EUR') => `${formatQuantity(amount)}\u00a0${currencySymbol(currencyISO)}`

export { currencySymbol, formatAmount }
