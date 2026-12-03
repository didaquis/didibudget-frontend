import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MockedProvider } from '@apollo/client/testing'

import { AddExpenseForm } from './index'
import { REGISTER_EXPENSE } from '../../../gql/mutations/expenses'
import { formatIsoDate, startOfDay } from '../../../utils/utils'

const categories = [
	{
		_id: 'category-id-2',
		name: 'Taxes',
		emojis: ['🏛'],
		uuid: 'category-uuid-2',
		subcategories: []
	}
]

const frequentCategories = [
	{
		category: 'category-id-2',
		categoryName: 'Taxes',
		categoryEmojis: ['🏛'],
		subcategory: null,
		subcategoryName: null,
		subcategoryEmojis: []
	}
]

const startOfToday = () => startOfDay(new Date())

const successfulMutation = {
	request: {
		query: REGISTER_EXPENSE,
		variables: {
			category: 'category-id-2',
			subcategory: null,
			quantity: 12.4,
			date: formatIsoDate(new Date())
		}
	},
	result: {
		data: {
			registerExpense: {
				__typename: 'Expense', quantity: 12.4,
				date: String(startOfToday().getTime()),
				currencyISO: 'EUR',
				uuid: 'expense-uuid-1'
			}
		}
	}
}

const failingMutation = {
	...successfulMutation,
	result: undefined,
	error: new Error('Something went wrong')
}

const renderForm = (mocks = [successfulMutation]) => {
	render(
		<MockedProvider mocks={mocks} >
			<AddExpenseForm categories={categories} frequentCategories={frequentCategories} />
		</MockedProvider>
	)
}

describe('AddExpenseForm', () => {
	afterEach(() => {
		vi.useRealTimers()
	})

	it('keeps saving disabled until an amount and a category are given', async () => {
		const user = userEvent.setup()
		renderForm()

		expect(screen.getByRole('button', { name: 'Save spending' })).toBeDisabled()

		await user.type(screen.getByLabelText(/Amount/), '12.40')

		expect(screen.getByRole('button', { name: 'Save spending' })).toBeDisabled()

		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])

		expect(screen.getByRole('button', { name: 'Save spending' })).toBeEnabled()
	})

	it('names the empty fields under the button', async () => {
		const user = userEvent.setup()
		renderForm()

		expect(screen.getByText('Add an amount and a category to save.')).toBeVisible()

		await user.type(screen.getByLabelText(/Amount/), '12.40')

		expect(screen.getByText('Add a category to save.')).toBeVisible()
	})

	it('marks a zero amount as invalid', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByLabelText(/Amount/), '0')

		expect(screen.getByLabelText(/Amount/)).toHaveAccessibleDescription('Enter an amount above 0, with up to two decimals.')
	})

	it('asks to fix a zero amount under the button', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByLabelText(/Amount/), '0')
		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])

		expect(screen.getByText('Fix the amount to save.')).toBeVisible()
	})

	it('reports what was saved after a successful submission', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByLabelText(/Amount/), '12.40')
		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])
		await user.click(screen.getByRole('button', { name: 'Save spending' }))

		await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^✓ 12\.40 € · Taxes$/))
	})

	it('clears the amount and the category after saving', async () => {
		const user = userEvent.setup()
		renderForm()

		await user.type(screen.getByLabelText(/Amount/), '12.40')
		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])
		await user.click(screen.getByRole('button', { name: 'Save spending' }))

		await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('12.40 € · Taxes'))

		expect(screen.getByLabelText(/Amount/)).toHaveValue(null)
		expect(screen.getByLabelText('Search categories')).toBeVisible()
		expect(screen.getByRole('button', { name: 'Save spending' })).toBeDisabled()
		expect(screen.getByLabelText(/Amount/)).toHaveFocus()
	})

	it('keeps the values and shows the error when the mutation fails', async () => {
		const user = userEvent.setup()
		renderForm([failingMutation])

		await user.type(screen.getByLabelText(/Amount/), '12.40')
		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])
		await user.click(screen.getByRole('button', { name: 'Save spending' }))

		expect(await screen.findByRole('alert')).toBeVisible()
		expect(screen.getByLabelText(/Amount/)).toHaveValue(12.4)
		expect(screen.getByRole('button', { name: 'Change' })).toBeVisible()
		expect(screen.getByRole('button', { name: 'Save spending' })).toBeEnabled()
	})

	it('sends the picked day and resets the date to today after saving', async () => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(new Date(2026, 2, 2, 10, 0))
		const user = userEvent.setup()
		const yesterday = new Date(2026, 2, 1)

		const yesterdayMutation = {
			request: {
				query: REGISTER_EXPENSE,
				variables: {
					category: 'category-id-2',
					subcategory: null,
					quantity: 12.4,
					date: '2026-03-01'
				}
			},
			result: {
				data: {
					registerExpense: {
						quantity: 12.4,
						date: String(yesterday.getTime()),
						currencyISO: 'EUR',
						uuid: 'expense-uuid-1'
					}
				}
			}
		}

		renderForm([yesterdayMutation])

		await user.click(screen.getByRole('button', { name: 'Yesterday' }))
		await user.type(screen.getByLabelText(/Amount/), '12.40')
		await user.click(screen.getAllByRole('button', { name: /Taxes/ })[0])
		await user.click(screen.getByRole('button', { name: 'Save spending' }))

		await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('12.40 € · Taxes'))

		expect(screen.getByRole('button', { name: 'Today', pressed: true })).toBeVisible()
	})
})
