import { MONTHS } from './months'

/**
 * Regular expression for email
 * @type {RegExp}
 * @default
 */
const regexEmail = new RegExp(/^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/)

/**
 * Regular expression for password
 * @type {RegExp}
 * @default
 */
const regexPassword = new RegExp(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z!*^?+-_@#$%&]{8,}$/)

/**
 * Regular expression for a quantity of money. Allow any integer value and float numbers up to two decimals. The decimal separator must be a point. Example: 123.45
 * @type {RegExp}
 * @default
 */
const regexQuantityOfMoney = new RegExp(/^\s*-?\d+(\.\d{1,2})?\s*$/)

/**
 * Validate the login form data. This is useful for reduce traffic to backend.
 * Password strength is not checked here: rejecting a stored password that does not
 * match the current rules would lock out password managers. Only the backend decides
 * @param {string} email
 * @param {string} password
 * @returns {boolean}                - True means data is valid
 */
const validateLoginForm = (email, password) => {
	let dataIsValid = true

	if (!email || !password) {
		dataIsValid = false
	}

	if (!regexEmail.test(email)) {
		dataIsValid = false
	}

	return dataIsValid
}

/**
 * Validate the registration form data
 * @param {string} email
 * @param {string} password
 * @param {string} repeatPassword
 * @returns {boolean}                - True means data is valid
 */
const validateRegisterForm = (email, password, repeatPassword) => {
	let dataIsValid = true

	if (!email || !password || !repeatPassword) {
		dataIsValid = false
	}

	if (password !== repeatPassword) {
		dataIsValid = false
	}

	if (!regexEmail.test(email)) {
		dataIsValid = false
	}

	if (!regexPassword.test(password)) {
		dataIsValid = false
	}
	return dataIsValid
}

/**
 * Validate the registration of monthly balance
 * @param {Integer|Float} balance
 * @param {Integer} year
 * @param {string} month - A Month enum value, e.g. 'JANUARY'
 * @returns {boolean}         		- True means data is valid
 */
const validateRegisterMonthlyBalanceForm = (balance, year, month) => {
	let dataIsValid = true

	if (!year || !month) {
		dataIsValid = false
	}

	if (!balance && balance !== 0) {
		dataIsValid = false
	}

	if (!regexQuantityOfMoney.test(balance)) {
		dataIsValid = false
	}

	if (!Number.isInteger(parseInt(year))) {
		dataIsValid = false
	}

	if (year.toString().length !== 4) {
		dataIsValid = false
	}

	if (!MONTHS.some(({ value }) => value === month)) {
		dataIsValid = false
	}

	return dataIsValid
}

/**
 * Validate the amount and date of an expense
 * @param {Integer|Float|string} quantity - Zero is not a valid value
 * @param {Date} date
 * @returns {boolean}         		- True means data is valid
 */
const validateExpenseAmountAndDate = (quantity, date) => {
	if (!date || Object.prototype.toString.call(date) !== '[object Date]') {
		return false
	}

	return isValidExpenseAmount(quantity)
}

/**
 * @param {Integer|Float|string} quantity - Zero is not a valid value
 * @returns {boolean}
 */
const isValidExpenseAmount = (quantity) => {
	return Boolean(quantity) && Math.sign(quantity) === 1 && regexQuantityOfMoney.test(quantity)
}

const FIRST_DAY_OF_MONTH = 1
const LAST_DAY_OF_MONTH = 31

/**
 * @param {unknown} day
 * @returns {boolean}
 */
const isDayOfMonth = (day) => {
	return Number.isInteger(day) && day >= FIRST_DAY_OF_MONTH && day <= LAST_DAY_OF_MONTH
}

/**
 * Validate the add expense form with category selection
 * @param {Integer|Float|string} quantity - Zero is not a valid value
 * @param {Date} date
 * @param {Object|null} selectedCategory - Category object with categoryID and optional subcategoryID
 * @returns {boolean}         		- True means data is valid
 */
const validateAddExpenseForm = (quantity, date, selectedCategory) => {
	if (!selectedCategory || !selectedCategory.categoryID) {
		return false
	}

	return validateExpenseAmountAndDate(quantity, date)
}

/**
 * Validate the spending suggestion form
 * @param {Integer|Float|string} quantity - Zero is not a valid value
 * @param {number} startDay - Day of the month, 1 to 31
 * @param {number} endDay - Day of the month, 1 to 31, not before startDay
 * @param {Object|null} selectedCategory - Category object with categoryID and optional subcategoryID
 * @returns {boolean}
 */
const validateRecurringSpendingForm = (quantity, startDay, endDay, selectedCategory) => {
	if (!selectedCategory || !selectedCategory.categoryID) {
		return false
	}

	return isDayOfMonth(startDay) && isDayOfMonth(endDay) && startDay <= endDay && isValidExpenseAmount(quantity)
}

/**
 * @param {string} email
 * @returns {boolean}
 */
const isValidEmail = (email) => {
	return regexEmail.test(email)
}

/**
 * @param {string} password
 * @returns {boolean}
 */
const isValidPassword = (password) => {
	return regexPassword.test(password)
}

export {
	isValidEmail,
	isValidPassword,
	isValidExpenseAmount,
	validateLoginForm,
	validateRegisterForm,
	validateRegisterMonthlyBalanceForm,
	validateExpenseAmountAndDate,
	validateAddExpenseForm,
	validateRecurringSpendingForm,
}
