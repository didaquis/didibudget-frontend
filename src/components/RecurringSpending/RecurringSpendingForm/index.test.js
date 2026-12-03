import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import { MockedProvider } from '@apollo/client/testing'

import { RecurringSpendingForm } from './index'
import { REGISTER_RECURRING_EXPENSE_SUGGESTION, UPDATE_RECURRING_EXPENSE_SUGGESTION } from '../../../gql/mutations/recurringExpenseSuggestions'

const categories = [
	{
		_id: 'category-id-1',
		name: 'Home',
		emojis: ['🏠'],
		uuid: 'category-uuid-1',
		subcategories: [{ _id: 'subcategory-id-1', name: 'Electricity bill', uuid: 'subcategory-uuid-1' }]
	},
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

const suggestion = {
	uuid: 'suggestion-uuid-1',
	isActive: true,
	startDay: 1,
	endDay: 5,
	suggestedExpense: {
		category: 'category-id-1',
		categoryName: 'Home',
		categoryEmojis: ['🏠'],
		subcategory: 'subcategory-id-1',
		subcategoryName: 'Electricity bill',
		subcategoryEmojis: [],
		quantity: 50
	}
}

const savedSuggestion = (fields) => {
	return {
		__typename: 'RecurringExpenseSuggestion',
		uuid: 'suggestion-uuid-1',
		...fields,
		suggestedExpense: {
			__typename: 'SuggestedExpense',
			category: 'category-id-2',
			categoryName: 'Taxes',
			categoryEmojis: ['🏛'],
			subcategory: null,
			subcategoryName: null,
			subcategoryEmojis: [],
			quantity: 12.4
		}
	}
}

const registerMutation = {
	request: {
		query: REGISTER_RECURRING_EXPENSE_SUGGESTION,
		variables: {
			isActive: true,
			startDay: 5,
			endDay: 20,
			suggestedExpense: { category: 'category-id-2', subcategory: null, quantity: 12.4 }
		}
	},
	result: { data: { registerRecurringExpenseSuggestion: savedSuggestion({ isActive: true, startDay: 5, endDay: 20 }) } }
}

const updateMutation = {
	request: {
		query: UPDATE_RECURRING_EXPENSE_SUGGESTION,
		variables: {
			uuid: 'suggestion-uuid-1',
			isActive: false,
			startDay: 1,
			endDay: 5,
			suggestedExpense: { category: 'category-id-2', subcategory: null, quantity: 50 }
		}
	},
	result: { data: { updateRecurringExpenseSuggestion: savedSuggestion({ isActive: false, startDay: 1, endDay: 5 }) } }
}

const renderForm = ({ mocks = [], suggestionToEdit } = {}) => {
	render(
		<MockedProvider mocks={mocks}>
			<MemoryRouter initialEntries={['/form']}>
				<Routes>
					<Route path="/form" element={<RecurringSpendingForm categories={categories} frequentCategories={frequentCategories} suggestion={suggestionToEdit} />} />
					<Route path="/recurring-spending/list" element={<p>Recurring spending list</p>} />
				</Routes>
			</MemoryRouter>
		</MockedProvider>
	)
}

describe('RecurringSpendingForm', () => {
	describe('when adding', () => {
		it('keeps saving disabled until an amount and a category are given', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.type(screen.getByLabelText(/Amount/), '12.40')

			expect(screen.getByRole('button', { name: 'Save recurring spending' })).toBeDisabled()
		})

		it('explains the chosen range', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/From day/), '1')
			await user.selectOptions(screen.getByLabelText(/To day/), '5')

			expect(screen.getByText('Suggested on the dashboard from day 1 to day 5.')).toBeVisible()
		})

		it('moves To day along when From day passes it', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/To day/), '5')
			await user.selectOptions(screen.getByLabelText(/From day/), '28')

			expect(screen.getByLabelText(/To day/)).toHaveValue('28')
		})

		it('marks To day as invalid when it is before From day', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.selectOptions(screen.getByLabelText(/From day/), '28')
			await user.selectOptions(screen.getByLabelText(/To day/), '3')

			expect(screen.getByLabelText(/To day/)).toHaveAccessibleDescription('To day can\'t be before From day.')
		})

		it('keeps saving disabled when To day is before From day', async () => {
			const user = userEvent.setup()
			renderForm()

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.selectOptions(screen.getByLabelText(/From day/), '28')
			await user.selectOptions(screen.getByLabelText(/To day/), '3')

			expect(screen.getByRole('button', { name: 'Save recurring spending' })).toBeDisabled()
		})

		it('does not offer pausing', () => {
			renderForm()

			expect(screen.queryByRole('switch', { name: 'Suggest on the dashboard' })).not.toBeInTheDocument()
		})

		it('saves the recurring spending and goes back to the list', async () => {
			const user = userEvent.setup()
			renderForm({ mocks: [registerMutation] })

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.selectOptions(screen.getByLabelText(/From day/), '5')
			await user.selectOptions(screen.getByLabelText(/To day/), '20')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save recurring spending' }))

			expect(await screen.findByText('Recurring spending list')).toBeVisible()
		})

		it('stays on the form and shows the error when saving fails', async () => {
			const user = userEvent.setup()
			renderForm({ mocks: [{ ...registerMutation, result: undefined, error: new Error('Something went wrong') }] })

			await user.type(screen.getByLabelText(/Amount/), '12.40')
			await user.selectOptions(screen.getByLabelText(/From day/), '5')
			await user.selectOptions(screen.getByLabelText(/To day/), '20')
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save recurring spending' }))

			expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
		})
	})

	describe('when editing', () => {
		it('fills the fields with the recurring spending', () => {
			renderForm({ suggestionToEdit: suggestion })

			expect(screen.getByLabelText(/Amount/)).toHaveValue(50)
			expect(screen.getByLabelText(/From day/)).toHaveValue('1')
			expect(screen.getByLabelText(/To day/)).toHaveValue('5')
			expect(screen.getByText(/Home › Electricity bill/)).toBeVisible()
		})

		it('shows whether it is suggested on the dashboard', () => {
			renderForm({ suggestionToEdit: { ...suggestion, isActive: false } })

			expect(screen.getByRole('switch', { name: 'Suggest on the dashboard' })).not.toBeChecked()
		})

		it('says a paused recurring spending is not suggested', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion })

			await user.click(screen.getByRole('switch', { name: 'Suggest on the dashboard' }))

			expect(screen.getByText('Paused. It is not suggested on the dashboard.')).toBeVisible()
		})

		it('keeps saving disabled until a field changes', () => {
			renderForm({ suggestionToEdit: suggestion })

			expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
			expect(screen.getByText('Change a field to save.')).toBeVisible()
		})

		it('enables saving once a field changes', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion })

			await user.selectOptions(screen.getByLabelText(/To day/), '6')

			expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
		})

		it('saves a paused recurring spending without its old subcategory', async () => {
			const user = userEvent.setup()
			renderForm({ suggestionToEdit: suggestion, mocks: [updateMutation] })

			await user.click(screen.getByRole('switch', { name: 'Suggest on the dashboard' }))
			await user.click(screen.getByRole('button', { name: 'Change' }))
			await user.click(screen.getByRole('button', { name: /Taxes/ }))
			await user.click(screen.getByRole('button', { name: 'Save changes' }))

			expect(await screen.findByText('Recurring spending list')).toBeVisible()
		})
	})
})
