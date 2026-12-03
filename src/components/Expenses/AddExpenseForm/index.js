import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useMutation } from '@apollo/client'

import { ErrorAlert } from '../../ErrorAlert'
import { SuccessToast } from '../../SuccessToast'
import { SubmitButton } from '../../SubmitButton'
import { SubmitButtonHelper, describeMissingFields } from '../../SubmitButtonHelper'
import { DateQuickSelector } from '../../DateQuickSelector'
import { CategoryPicker } from '../CategoryPicker'

import { isValidExpenseAmount, validateAddExpenseForm } from '../../../utils/validations'
import { formatIsoDate, startOfDay } from '../../../utils/utils'

import { REGISTER_EXPENSE } from '../../../gql/mutations/expenses'
import { formatAmount } from '../../../utils/currency'

const startOfToday = () => startOfDay(new Date())

const AMOUNT_ERROR_ID = 'addExpenseFormAmountError'

const describeSpendingProblem = (amount, selected) => {
	const missing = [amount === '' && 'an amount', !selected && 'a category'].filter(Boolean)

	return describeMissingFields(missing, 'save') ?? 'Fix the amount to save.'
}

export const AddExpenseForm = ({ categories, frequentCategories }) => {
	const [isDisabled, setIsDisabled] = useState(false)
	const [error, setError] = useState(null)
	const [notice, setNotice] = useState(null)
	const noticeIdRef = useRef(0)
	const [amount, setAmount] = useState('')
	const [date, setDate] = useState(startOfToday)
	const [selected, setSelected] = useState(null)
	const amountInputRef = useRef(null)

	const [registerExpense] = useMutation(REGISTER_EXPENSE)

	const isValid = validateAddExpenseForm(amount, date, selected)
	const isAmountInvalid = amount !== '' && !isValidExpenseAmount(amount)

	useEffect(() => {
		if (notice) {
			amountInputRef.current?.focus()
		}
	}, [notice])

	const handleSubmit = (event) => {
		event.preventDefault()
		if (!isValid) {
			return
		}
		setIsDisabled(true)
		setError(null)
		setNotice(null)

		const quantity = parseFloat(amount)
		const label = selected.label

		const variables = {
			category: selected.categoryID,
			subcategory: selected.subcategoryID,
			quantity: quantity,
			date: formatIsoDate(date)
		}

		registerExpense({ variables }).then(() => {
			noticeIdRef.current += 1
			setNotice({ id: noticeIdRef.current, message: `${formatAmount(quantity)} · ${label}` })
			setAmount('')
			setDate(startOfToday())
			setSelected(null)
			setIsDisabled(false)
		}).catch(e => {
			setError(e.message)
			setIsDisabled(false)
		})
	}

	return (
		<div className="row justify-content-center">
			<form className="col-md-8" onSubmit={handleSubmit}>

				<SuccessToast notice={notice} />

				{
					// The error sits above every field on purpose: saving reopens the category picker,
					// so anything below it gets pushed off a 390px screen.
				}
				{
					error && <ErrorAlert errorMessage={error} variant="form" />
				}

				<div className="mb-4">
					<label htmlFor="inputAmountAddExpenseForm" className="text-light">Amount <span className="text-danger">*</span></label>
					<input
						ref={amountInputRef}
						disabled={isDisabled}
						inputMode="decimal"
						className={`form-control${isAmountInvalid ? ' is-invalid' : ''}`}
						id="inputAmountAddExpenseForm"
						placeholder="12.50"
						type="number"
						step="0.01"
						min="0.01"
						aria-invalid={isAmountInvalid}
						aria-describedby={isAmountInvalid ? AMOUNT_ERROR_ID : undefined}
						value={amount}
						onChange={(event) => setAmount(event.target.value)}
						required
						autoFocus
					/>
					{
						isAmountInvalid
							? <p id={AMOUNT_ERROR_ID} className="invalid-feedback d-block mb-0">Enter an amount above 0, with up to two decimals.</p>
							: <small className="form-text text-white-50 d-block">Use decimal point as decimal separator. Negative numbers are not valid.</small>
					}
				</div>

				<div className="mb-4" role="group" aria-labelledby="addExpenseFormDateLabel">
					<p id="addExpenseFormDateLabel" className="text-light mb-1">Date <span className="text-danger">*</span></p>
					<DateQuickSelector value={date} onChange={setDate} />
				</div>

				<div className="mb-4" role="group" aria-labelledby="addExpenseFormCategoryLabel">
					<p id="addExpenseFormCategoryLabel" className="text-light mb-1">Category <span className="text-danger">*</span></p>
					<CategoryPicker
						categories={categories}
						frequentCategories={frequentCategories}
						selected={selected}
						onSelect={setSelected}
					/>
				</div>

				<div>
					<SubmitButton disabled={isDisabled || !isValid}>Save spending</SubmitButton>
					<SubmitButtonHelper message={isValid ? null : describeSpendingProblem(amount, selected)} />
				</div>
			</form>
		</div>
	)
}

AddExpenseForm.propTypes = {
	categories: PropTypes.array.isRequired,
	frequentCategories: PropTypes.array.isRequired
}
