import { useState } from 'react'
import PropTypes from 'prop-types'
import { useMutation } from '@apollo/client'
import { Link, useNavigate } from 'react-router'

import { ErrorAlert } from '../../ErrorAlert'
import { SubmitButton } from '../../SubmitButton'
import { SubmitButtonHelper, describeMissingFields } from '../../SubmitButtonHelper'
import { ToggleButton } from '../../ToggleButton'
import { CategoryPicker } from '../../Expenses/CategoryPicker'
import { buildLeafFromNames, isSameLeaf } from '../../Expenses/CategoryPicker/utils'

import { REGISTER_RECURRING_EXPENSE_SUGGESTION, UPDATE_RECURRING_EXPENSE_SUGGESTION } from '../../../gql/mutations/recurringExpenseSuggestions'
import { isValidExpenseAmount, validateRecurringSpendingForm } from '../../../utils/validations'
import { formatAmount } from '../../../utils/currency'
import { getLocalDay } from '../../../utils/utils'
import { describeDayRange, RECURRING_SPENDING_LIST_PATH } from '../utils'

const DAYS_OF_MONTH = Array.from({ length: 31 }, (_, index) => index + 1)

const buildInitialValues = (suggestion) => {
	if (!suggestion) {
		const today = getLocalDay()

		return { amount: '', startDay: today, endDay: today, selected: null, isActive: true }
	}

	return {
		amount: String(suggestion.suggestedExpense.quantity),
		startDay: suggestion.startDay,
		endDay: suggestion.endDay,
		selected: buildLeafFromNames(suggestion.suggestedExpense),
		isActive: suggestion.isActive
	}
}

const hasChanged = (initial, current) => {
	return parseFloat(initial.amount) !== parseFloat(current.amount)
		|| initial.startDay !== current.startDay
		|| initial.endDay !== current.endDay
		|| initial.isActive !== current.isActive
		|| !isSameLeaf(initial.selected, current.selected)
}

const DAY_RANGE_ERROR_ID = 'recurringSpendingFormDayRangeError'
const AMOUNT_ERROR_ID = 'recurringSpendingFormAmountError'

const describeSuggestionProblem = ({ amount, selected, isAmountInvalid, isDayRangeInvalid, isChanged }) => {
	const missing = [amount === '' && 'an amount', !selected && 'a category'].filter(Boolean)
	if (missing.length > 0) {
		return describeMissingFields(missing, 'save')
	}

	if (isAmountInvalid) {
		return 'Fix the amount to save.'
	}

	if (isDayRangeInvalid) {
		return 'Fix the days to save.'
	}

	return isChanged ? null : 'Change a field to save.'
}

const DaySelect = ({ id, label, value, disabled, isInvalid = false, onChange }) => {
	return (
		<div className="col">
			<label htmlFor={id} className="text-light">{label} <span className="text-danger">*</span></label>
			<select
				id={id}
				className={`form-select${isInvalid ? ' is-invalid' : ''}`}
				value={value}
				disabled={disabled}
				aria-invalid={isInvalid}
				aria-describedby={isInvalid ? DAY_RANGE_ERROR_ID : undefined}
				onChange={(event) => onChange(Number(event.target.value))}
			>
				{
					DAYS_OF_MONTH.map(day => <option key={day} value={day}>{day}</option>)
				}
			</select>
		</div>
	)
}

DaySelect.propTypes = {
	id: PropTypes.string.isRequired,
	label: PropTypes.string.isRequired,
	value: PropTypes.number.isRequired,
	disabled: PropTypes.bool.isRequired,
	isInvalid: PropTypes.bool,
	onChange: PropTypes.func.isRequired
}

export const RecurringSpendingForm = ({ categories, frequentCategories, suggestion }) => {
	const navigate = useNavigate()
	const isEditing = Boolean(suggestion)

	const [initial] = useState(() => buildInitialValues(suggestion))
	const [amount, setAmount] = useState(initial.amount)
	const [startDay, setStartDay] = useState(initial.startDay)
	const [endDay, setEndDay] = useState(initial.endDay)
	const [selected, setSelected] = useState(initial.selected)
	const [isActive, setIsActive] = useState(initial.isActive)
	const [isDisabled, setIsDisabled] = useState(false)
	const [error, setError] = useState(null)

	const [saveSuggestion] = useMutation(isEditing ? UPDATE_RECURRING_EXPENSE_SUGGESTION : REGISTER_RECURRING_EXPENSE_SUGGESTION)

	const isValid = validateRecurringSpendingForm(amount, startDay, endDay, selected)
	const isDayRangeInvalid = startDay > endDay
	const isAmountInvalid = amount !== '' && !isValidExpenseAmount(amount)

	const changeStartDay = (day) => {
		setStartDay(day)
		if (day > endDay) {
			setEndDay(day)
		}
	}
	const isChanged = !isEditing || hasChanged(initial, { amount, startDay, endDay, selected, isActive })

	const handleSubmit = (event) => {
		event.preventDefault()
		if (!isValid || !isChanged) {
			return
		}
		setIsDisabled(true)
		setError(null)

		const quantity = parseFloat(amount)
		const variables = {
			...(isEditing && { uuid: suggestion.uuid }),
			isActive,
			startDay,
			endDay,
			suggestedExpense: {
				category: selected.categoryID,
				subcategory: selected.subcategoryID,
				quantity
			}
		}

		saveSuggestion({ variables }).then(() => {
			const message = `Suggestion saved: ${formatAmount(quantity)} · ${selected.label}`
			navigate(RECURRING_SPENDING_LIST_PATH, { state: { notice: { id: Date.now(), message } } })
		}).catch(e => {
			setError(e.message)
			setIsDisabled(false)
		})
	}

	return (
		<div className="row justify-content-center">
			<form className="col-md-8" onSubmit={handleSubmit}>

				<div className="mb-4">
					<label htmlFor="inputAmountRecurringSpendingForm" className="text-light">Amount <span className="text-danger">*</span></label>
					<input
						disabled={isDisabled}
						inputMode="decimal"
						className={`form-control${isAmountInvalid ? ' is-invalid' : ''}`}
						id="inputAmountRecurringSpendingForm"
						placeholder="12.50"
						type="number"
						step="0.01"
						min="0.01"
						aria-invalid={isAmountInvalid}
						aria-describedby={isAmountInvalid ? AMOUNT_ERROR_ID : undefined}
						value={amount}
						onChange={(event) => setAmount(event.target.value)}
						required
						autoFocus={!isEditing}
					/>
					{
						isAmountInvalid
							? <p id={AMOUNT_ERROR_ID} className="invalid-feedback d-block mb-0">Enter an amount above 0, with up to two decimals.</p>
							: <small className="form-text text-white-50 d-block">Use decimal point as decimal separator. Negative numbers are not valid.</small>
					}
				</div>

				<div className="mb-4">
					<div className="row g-3">
						<DaySelect id="selectStartDayRecurringSpendingForm" label="First day" value={startDay} disabled={isDisabled} onChange={changeStartDay} />
						<DaySelect id="selectEndDayRecurringSpendingForm" label="Last day" value={endDay} disabled={isDisabled} isInvalid={isDayRangeInvalid} onChange={setEndDay} />
					</div>
					{
						isDayRangeInvalid
							? <p id={DAY_RANGE_ERROR_ID} className="invalid-feedback d-block mb-0">Last day can&apos;t be before first day.</p>
							: <small className="form-text text-white-50 d-block">{describeDayRange(startDay, endDay, isActive)}</small>
					}
				</div>

				{
					isEditing && (
						<div className="mb-4">
							<ToggleButton text="Suggest on the dashboard" onToggle={setIsActive} isOnByDefault={initial.isActive} isDisabled={isDisabled} />
							<small className="form-text text-white-50 d-block">{isActive ? 'Turn it off to pause it.' : 'Paused. It is not suggested on the dashboard.'}</small>
						</div>
					)
				}

				<div className="mb-4" role="group" aria-labelledby="recurringSpendingFormCategoryLabel">
					<p id="recurringSpendingFormCategoryLabel" className="text-light mb-1">Category <span className="text-danger">*</span></p>
					<CategoryPicker
						categories={categories}
						frequentCategories={frequentCategories}
						selected={selected}
						onSelect={setSelected}
					/>
				</div>

				<div>
					<SubmitButton disabled={isDisabled || !isValid || !isChanged}>{isEditing ? 'Save changes' : 'Save suggestion'}</SubmitButton>
					<SubmitButtonHelper message={describeSuggestionProblem({ amount, selected, isAmountInvalid, isDayRangeInvalid, isChanged })} />
				</div>

				{
					error && <ErrorAlert errorMessage={error} variant="form" />
				}

				<div className="d-grid d-md-block mt-2">
					<Link to={RECURRING_SPENDING_LIST_PATH} className="btn btn-lg btn-link text-info text-decoration-none">Cancel</Link>
				</div>
			</form>
		</div>
	)
}

RecurringSpendingForm.propTypes = {
	categories: PropTypes.array.isRequired,
	frequentCategories: PropTypes.array.isRequired,
	suggestion: PropTypes.shape({
		uuid: PropTypes.string.isRequired,
		isActive: PropTypes.bool.isRequired,
		startDay: PropTypes.number.isRequired,
		endDay: PropTypes.number.isRequired,
		suggestedExpense: PropTypes.shape({
			category: PropTypes.string.isRequired,
			categoryName: PropTypes.string.isRequired,
			categoryEmojis: PropTypes.arrayOf(PropTypes.string),
			subcategory: PropTypes.string,
			subcategoryName: PropTypes.string,
			subcategoryEmojis: PropTypes.arrayOf(PropTypes.string),
			quantity: PropTypes.number.isRequired
		}).isRequired
	})
}
